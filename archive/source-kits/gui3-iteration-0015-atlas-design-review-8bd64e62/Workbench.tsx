import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AtlasFrame } from '@gui3/atlas-framework';
import { NestedActivityBar, type ActivityGroup, type ActivityView, type NestedActivityState } from '@gui3/containers';
import { ICON_ID, type IconId } from './icons/src/catalog/icon-ids';
import { Gui3Icon } from './icons/src/components/Gui3Icon';
import { RegisterCase } from './demo/RegisterCase';
import { FocusCase } from './demo/FocusCase';
import { TrackSettings } from './demo/track-settings/TrackSettings';
import registry from './fixtures/UIUX-Case-Registry.json';
import registerSource from './demo/RegisterCase.tsx?source';
import focusSource from './demo/FocusCase.tsx?source';
import trackSource from './demo/track-settings/TrackSettings.tsx?source';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/atlas-framework/styles.css';
import './demo/cases.css';
import './workbench.css';

type CatalogState = {id:string; title:string; setup:string; action:string; expected:string; focus:{before:string; after:string}; data:Record<string,unknown>};
type CatalogCase = {id:string; title:string; group:string; target:string; source:string; states:CatalogState[]};
const cases: CatalogCase[] = registry.cases;
const sources: Readonly<Record<string, string>> = { 'register-draft': registerSource, 'dialog-return': focusSource, 'track-settings': trackSource };
const records = cases.flatMap(item => item.states.map(state => ({item, state})));
type Entry = typeof records[number];
const ident = (entry: Entry) => entry.item.id + '/' + entry.state.id;
const address = (entry: Entry) => '#case=' + entry.item.id + '&state=' + entry.state.id;
function fromHash() {
  const params = new URLSearchParams(location.hash.slice(1));
  const item = cases.find(c => c.id === params.get('case')) ?? cases[0];
  return records.find(e => e.item === item && e.state.id === params.get('state')) ?? records.find(e => e.item === item)!;
}
const glyph = (id: IconId, slot: 'standard'|'activity'|'compact'|'status' = 'standard') => <Gui3Icon iconId={id} slot={slot}/>;
const groups = [
  { id: 'conventions', label: 'Conventions', icon: glyph(ICON_ID.FILES,'activity'), views: [
    { id:'all', label:'Find a state', icon:glyph(ICON_ID.SEARCH) },
    { id:'cases', label:'Browse cases', icon:glyph(ICON_ID.LIST_TREE) }] },
  { id: 'review', label: 'Review', icon: glyph(ICON_ID.INSPECT,'activity'), views: [
    { id:'pinned', label:'Pinned state', icon:glyph(ICON_ID.PINNED) },
    { id:'recent', label:'Visited states', icon:glyph(ICON_ID.HISTORY) }] }
];
function Specimen({entry}: {entry: Entry}) {
  const id=entry.state.id;
  if (entry.item.id === 'register-draft') return <RegisterCase fixtureState={id === 'pending' || id === 'applied' ? id : 'stored'}/>;
  if (entry.item.id === 'dialog-return') return <FocusCase fixtureState={id === 'confirm' || id === 'cleared' ? id : 'ready'}/>;
  return <TrackSettings initialState={id === 'open' || id === 'invalid' || id === 'committed' || id === 'cancelled' ? id : 'closed'}/>;
}

function Workbench() {
  const [entry, setEntry] = useState(fromHash);
  const [recent, setRecent] = useState<Entry[]>(() => [fromHash()]);
  const [pinned, setPinned] = useState<Entry|null>(null);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'live'|'source'>('live');
  const [notice, setNotice] = useState('');
  const [theme, setTheme] = useState('light');
  const [drawer, setDrawer] = useState(false);
  const find = useRef<HTMLInputElement>(null);
  const browserButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const sourcePane = useRef<HTMLTextAreaElement>(null);
  const [activities, setActivities] = useState<NestedActivityState>({activeGroupId:'conventions',activeViewByGroup:{conventions:'all',review:'pinned'},pinnedViewIdsByGroup:{conventions:['all','cases'],review:['pinned','recent']}});
  useEffect(() => {
    function route() {
      const next = fromHash();
      setEntry(next); setMode('live'); setNotice('');
      setRecent(old => [next, ...old.filter(x => ident(x) !== ident(next))].slice(0, 11));
    }
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = records.filter(({item,state}) => {
    const searchable = [item.id,item.title,item.group,item.source,state.id,state.title].join(' ').toLowerCase();
    return words.every(word => searchable.includes(word));
  });
  function select(next: Entry) {
    setEntry(next); setMode('live'); setDrawer(false); setNotice('');
    if (location.hash !== address(next)) location.hash = address(next);
    setRecent(old => [next,...old.filter(x => ident(x) !== ident(next))].slice(0,11));
    requestAnimationFrame(() => { if (!document.querySelector('dialog[open]') && next.state.id !== 'open' && next.state.id !== 'invalid') heading.current?.focus(); });
  }
  function showFind() {
    setDrawer(true);
    setActivities(old => ({...old, activeGroupId:'conventions', activeViewByGroup:{...old?.activeViewByGroup, conventions:'all'}}));
    requestAnimationFrame(() => { find.current?.focus(); find.current?.select(); });
  }
  function closeDrawer() { setDrawer(false); browserButton.current?.focus(); }
  async function copySource() {
    const code = sources[entry.item.id];
    try {
      await navigator.clipboard.writeText(code); setNotice('TSX copied');
    } catch {
      if (sourcePane.current) {
        sourcePane.current.focus(); sourcePane.current.select();
        setNotice('TSX selected. Use your system copy command.');
      }
    }
  }
  function row(rowEntry: Entry) {
    return <button className="result" key={ident(rowEntry)} aria-current={ident(entry) === ident(rowEntry) ? 'true' : undefined}
      onClick={() => select(rowEntry)}><span>{rowEntry.state.title}</span><small>{rowEntry.item.title}</small></button>;
  }
  function panel(_group: ActivityGroup, view: ActivityView | undefined) {
    if (view?.id === 'pinned') return <div className="catalog-tree"><h2>Pinned state</h2>{pinned ? row(pinned) : <p>Pin a state in the editor to keep its expected result here.</p>}</div>;
    if (view?.id === 'recent') return <div className="catalog-tree"><h2>Visited states</h2>{recent.map(row)}</div>;
    if (view?.id === 'cases') return <div className="catalog-tree"><h2>Cases</h2>{cases.map(c => <details key={c.id} open={c.id === entry.item.id}><summary>{c.title}</summary>{records.filter(x=>x.item.id===c.id).map(row)}</details>)}</div>;
    return <div className="catalog-tree"><h2>State explorer</h2><div className="filter">{glyph(ICON_ID.SEARCH)}<input type="search" ref={find} aria-label="Filter cases and states" value={query}
      onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter' && !e.nativeEvent.isComposing && results.length){e.preventDefault();select(results[0]);}}}
      placeholder="Find a case, state or file"/></div><p className="result-count" aria-live="polite">{results.length} {results.length===1?'state':'states'}</p>
      {results.map(row)}{results.length===0 && <p>No matching states. <button onClick={()=>{setQuery('');find.current?.focus();}}>Clear filter</button></p>}</div>;
  }
  const editor = <div className="specimen-editor">
    <div className="editor-top"><span>{glyph(ICON_ID.BOOK)} {entry.item.title}</span><button aria-pressed={!!pinned && ident(pinned)===ident(entry)}
      onClick={()=>{const same=pinned && ident(pinned)===ident(entry);setPinned(same?null:entry);setNotice(same?'Pin removed':'Pinned '+entry.state.title);}}>
      {glyph(pinned && ident(pinned)===ident(entry)?ICON_ID.PINNED:ICON_ID.PIN)} {pinned && ident(pinned)===ident(entry)?'Unpin state':'Pin state'}</button></div>
    <article className="workarea"><div className="state-heading"><small>{entry.item.group}</small><h1 ref={heading} tabIndex={-1}>{entry.state.title}</h1><p>{entry.item.target}</p></div>
    <div className="editor-views" role="group" aria-label="Specimen view">
      <button aria-pressed={mode==='live'} onClick={()=>setMode('live')}>{glyph(ICON_ID.EYE)} Live specimen</button>
      <button aria-pressed={mode==='source'} onClick={()=>setMode('source')}>{glyph(ICON_ID.CODE)} TSX source</button></div>
    <div hidden={mode!=='live'}><Specimen key={ident(entry)} entry={entry}/></div>
    <div className="source-pane" hidden={mode!=='source'}><header><code>{entry.item.source}</code><button onClick={copySource}>{glyph(ICON_ID.COPY)} Copy TSX</button></header><textarea ref={sourcePane} aria-label="Specimen TSX source" value={sources[entry.item.id]} readOnly wrap="off" spellCheck={false}/></div>
    <section className="instructions"><h2>Review this state</h2><dl><dt>Start</dt><dd>{entry.state.setup}</dd><dt>Action</dt><dd>{entry.state.action}</dd><dt>Expected</dt><dd>{entry.state.expected}</dd></dl></section></article>
    </div>;
  const inspected = pinned ?? entry;
  const inspector = <aside className="inspection" aria-label="State inspector"><div className="inspector-head">{glyph(pinned?ICON_ID.PINNED:ICON_ID.INSPECT)} <h2>{pinned?'Pinned inspector':'State inspector'}</h2></div>
    <p className="inspector-case">{inspected.item.title}</p><h3 data-testid="inspected">{inspected.state.title}</h3>
    {pinned && <button className="release-pin" onClick={()=>setPinned(null)}>{glyph(ICON_ID.PIN)} Release pin</button>}
    <h4>Expected result</h4><p>{inspected.state.expected}</p><h4>Focus</h4><p>{inspected.state.focus.before} → {inspected.state.focus.after}</p>
    <h4>Fixture data</h4><dl>{Object.entries(inspected.state.data).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>
    <h4>Implementation</h4><code>{inspected.item.source}</code></aside>;
  return <AtlasFrame className={'study'+(drawer?' drawer-open':'')} bodyClassName="study-layout" theme={theme}
    titlebar={<header><strong>Atlas Framework</strong><span className="title-divider">/</span><span className="workspace-name">Convention workbench</span>
      <div className="top-actions"><button ref={browserButton} onClick={showFind}>{glyph(ICON_ID.SEARCH)} Find state</button>
      <select aria-label="Color theme" value={theme} onChange={e=>setTheme(e.target.value)}><option value="light">GitHub Light</option><option value="dark">One Dark Pro</option></select></div></header>}
    activitybar={null} editor={<div onKeyDown={e=>{if(e.key==='Escape' && drawer && e.currentTarget.querySelector('.gui3-nested-sidebar')?.contains(e.target as Node) && !(e.target as HTMLElement).closest('[role=dialog]'))closeDrawer();}}>
      <button className="close-explorer" hidden={!drawer} onClick={closeDrawer}>Close explorer</button>
      <NestedActivityBar groups={groups} state={activities} onStateChange={setActivities} renderPanel={panel} editor={<div className="workspace-content">{editor}{inspector}</div>}/>
    </div>}
    statusbar={<footer><span>{glyph(ICON_ID.BOOK,'status')} 3 cases · 11 states</span><span role="status">{notice || (pinned?'Pinned · '+pinned.state.title:'Catalog v1 · design review')}</span></footer>}/>;
}
createRoot(document.getElementById('root')!).render(<Workbench/>);
