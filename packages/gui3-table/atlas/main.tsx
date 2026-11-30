import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Tabs} from '@gui3/containers';
import {Button} from '@gui3/primitives/Button';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import {DecisionSidebar} from './DecisionSidebar';
import {Capabilities,CodePanel,Workflow} from './RecipePanels';
import {describe,readRoute,recipeKey} from './decisions';
import {Icon} from './Icon';
import {RegisterExample,type PreviewState,type RecipeChoice} from './RegisterExample';
import {createRecipe} from './recipes.mjs';
import './atlas.css';

const themes = [['light','GitHub Light Default'],['dark','One Dark Pro'],['hc-light','High Contrast Light'],['hc-dark','High Contrast Dark']];
const densities = [['compact','Compact'],['comfortable','Comfortable'],['touch','Touch']];
function preference(key:string, options:string[][]) {
  try {const previous=localStorage.getItem('n10-atlas-'+key);if(options.some(([id])=>id===previous))return previous!;} catch {}
  return options[0][0];
}
function remember(key:string,value:string) {try { localStorage.setItem('n10-atlas-'+key,value); } catch {}}

function Atlas() {
  const [choice,setChoice] = useState(readRoute), [draft,setDraft]=useState(choice);
  const [theme,setTheme] = useState(()=>preference('theme',themes)), [density,setDensity]=useState(()=>preference('density',densities));
  const [panel,setPanel]=useState('live'),[phase,setPhase]=useState<PreviewState>('ready');
  const [size,setSize]=useState('fit'), [mobileOpen,setMobileOpen]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const route=recipeKey(choice), details=describe(choice);
  const code=useMemo(()=>createRecipe({...choice,theme,density}),[choice,theme,density]);
  const recover=useCallback(()=>setPhase('ready'),[]);
  function open(route:RecipeChoice) {
    setChoice(route);setDraft(route);setPanel('live');setPhase('ready');setMobileOpen(false);
  }
  useEffect(()=>{
    const read=()=>open(readRoute());
    window.addEventListener('hashchange',read);
    return ()=>window.removeEventListener('hashchange',read);
  },[]);
  function openDraft() {
    if(window.location.hash.slice(1)!==recipeKey(draft)) window.location.hash=recipeKey(draft);
    open(draft);requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
  }
  const live=<div className="atlas-live" data-testid="recipe-live">
    <div className="atlas-preview-head"><div className="atlas-file"><Icon name="circuit-board"/><b>register-map</b></div>
      <label>State <select aria-label="Preview state" value={phase} onChange={e=>setPhase(e.target.value as PreviewState)}>
        <option value="ready">Ready</option><option value="loading">Loading</option><option value="empty">Empty</option><option value="error">Error</option></select></label>
      <label>Width <select aria-label="Preview width" value={size} onChange={e=>setSize(e.target.value)}>
        <option value="fit">Fit pane</option><option value="320">320 px</option><option value="530">530 px</option><option value="735">735 px</option></select></label>
    </div>
    <div className="atlas-stage"><div className="atlas-viewport" style={size==='fit'?undefined:{maxWidth:Number(size)}}>
      <RegisterExample key={route+'/'+phase} choice={choice} phase={phase} recover={recover}/>
    </div></div>
    <Workflow choice={choice}/>
  </div>;
  const items=[{id:'live',label:'Live example',content:live},{id:'source',label:'React source',content:<CodePanel code={code}/>},
    {id:'scope',label:'Capabilities',content:<Capabilities/>}];
  return <div className="gui3-root n10-atlas" data-gui3-theme={theme} data-gui3-density={density}>
    <header className="atlas-titlebar"><div className="atlas-brand"><span className="atlas-mark"><Icon name="table" size={22}/></span><strong>Table Atlas</strong><span className="atlas-product">GUI3 Workbench</span></div>
      <div className="atlas-appearance"><label><span>Theme</span><select aria-label="Workbench theme" value={theme} onChange={e=>{setTheme(e.target.value);remember('theme',e.target.value);}}>
        {themes.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <label><span>Density</span><select aria-label="Workbench density" value={density} onChange={e=>{setDensity(e.target.value);remember('density',e.target.value);}}>
        {densities.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label></div>
    </header>
    <div className="atlas-shell">
      <Button className="atlas-mobile-toggle" type="button" aria-expanded={mobileOpen} aria-controls="recipe-builder" onCommand={()=>setMobileOpen(!mobileOpen)}>
        <Icon name="list-tree"/> Recipe builder <Icon name="chevron-down"/></Button>
      <div id="recipe-builder" className="atlas-sidebar-host" data-open={mobileOpen}><DecisionSidebar value={draft} setValue={setDraft} open={openDraft}/></div>
      <main className="atlas-editor">
        <nav aria-label="Recipe path" className="atlas-crumb"><Icon name="folder-opened"/>Recipes<Icon name="chevron-right"/>{details.mode}<Icon name="chevron-right"/>{details.intent}<Icon name="chevron-right"/>{details.action}</nav>
        <div className="atlas-hero"><h1 ref={heading} tabIndex={-1}>{details.title}</h1>
          <p>{details.summary}</p><div className="atlas-metadata"><span><Icon name={choice.mode==='server'?'server':'database'}/>{choice.mode==='server'?'Offline server fixture':'Client query'}</span>
          <span><Icon name={choice.action==='bulk'?'checklist':'inspect'}/>{choice.action==='bulk'?'Cross-page actions':'Single-row actions'}</span></div></div>
        <Tabs className="atlas-tabs" label="Example views" value={panel} onValueChange={setPanel} items={items}/>
      </main>
    </div>
    <footer className="atlas-statusbar"><span><Icon name="table" size={13}/>@gui3/table</span><span>TanStack Table v9</span><span>N10 · Tier 1</span></footer>
  </div>;
}
createRoot(document.getElementById('root')!).render(<Atlas/>);
