import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@gui3/primitives';
import fixtures from './fixtures.json';

const tarball = 'gui3-lint-0.1.0.tgz';
const digest = 'ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51';
type CaseState = 'before' | 'after';
const stateLabel = {before:'Original', after:'Repaired'};
const themes = {'light':'Light','dark':'Dark','hc-light':'High contrast light','hc-dark':'High contrast dark'};
function fileData(text: string) { return 'data:text/plain;charset=utf-8,' + encodeURIComponent(text); }
function LintAtlas() {
  const [caseId, chooseCase] = useState('scope');
  const [state, chooseState] = useState<CaseState>('before');
  const [theme, setTheme] = useState('light');
  const [line, setLine] = useState<number | null>(null);
  const fixture = fixtures.find(item=>item.id===caseId)!;
  const capture = fixture[state==='before'?'beforeRun':'afterRun'];
  const result = capture.output;
  const command = 'npx --no-install gui3-lint --format json --max-warnings 0 ' + fixture.filename;
  function showLine(target: number) {
    setLine(target);
    const el = document.getElementById('line-'+target);
    el?.focus();
  }
  function changeCase(id: string) {
    chooseCase(id); chooseState('before'); setLine(null);
  }
  return <div className="gui3-root" data-gui3-theme={theme}>
    <a className="skip" href="#source">Skip to fixture source</a>
    <header className="mast"><div className="package"><strong>GUI3</strong><span> / </span><code>@gui3/lint</code></div><label>Theme <select value={theme} onChange={e=>setTheme(e.currentTarget.value)}>{Object.entries(themes).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label></header>
    <main><div className="intro"><div className="eyebrow">N04 · DEVELOPMENT TOOLS</div><h1>Lint rule atlas</h1><p>Inspect a workbench rule violation, trace it to its source line, and replay the repair with the shipped CLI.</p><div className="versions"><code>@gui3/lint 0.1.0</code><span>Atlas 1.0.0</span></div></div>
    <div className="scope"><label htmlFor="fixture">Fixture</label><select id="fixture" value={caseId} onChange={e=>changeCase(e.currentTarget.value)}>{fixtures.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></div>
    <section className="case" aria-labelledby="case-title"><h2 id="case-title">{fixture.title}</h2><p>{fixture.note}</p>
    <fieldset><legend>Source revision</legend>{(['before','after'] as const).map(s=><label key={s}><input type="radio" name="revision" value={s} checked={s===state} onChange={()=>{chooseState(s);setLine(null)}}/>{stateLabel[s]}</label>)}</fieldset>
    <div className="panes"><section aria-labelledby="source"><div className="panelhead"><h3 id="source" tabIndex={-1}>Source</h3><code>{fixture.filename}</code></div><div className="lines" role="region" tabIndex={0} aria-label="Numbered source lines">{fixture[state].trimEnd().split('\n').map((s,i)=><div key={i} role="group" id={'line-'+(i+1)} tabIndex={-1} data-selected={line===i+1} aria-label={'Line '+(i+1)+', '+(s||'blank')}><span aria-hidden="true">{i+1}</span><code>{s||' '}</code></div>)}</div><a className="download" download={fixture.filename} href={fileData(fixture[state])}>Download fixture</a></section>
    <section className="diags" aria-labelledby="diagnostics"><div className="panelhead"><h3 id="diagnostics">CLI diagnostics</h3><code>Exit {capture.exit}</code></div><p className="count" aria-live="polite">{result.errors} {result.errors===1?'error':'errors'} · {result.warnings} warnings</p>{result.diagnostics.length?<ol>{result.diagnostics.map(d=><li key={d.line+':'+d.column+d.rule}><Button className="line-link" onCommand={()=>showLine(d.line)} aria-label={'Go to line '+d.line+', column '+d.column+' for '+d.rule}>{d.line}:{d.column}</Button> <code>{d.rule}</code><p>{d.message}</p></li>)}</ol>:<p className="pass">The released CLI accepted this fixture.</p>}</section></div></section>
    <section className="replay"><h2>Replay this fixture</h2><p>In a local npm project, place the release tarball and downloaded source file in the same directory. Install the package, then run its CLI.</p><pre><code>{'npm install --save-dev ./'+tarball+'\n'+command}</code></pre><details><summary>Captured JSON and package provenance</summary><p>The six results in this Atlas were recorded with the packaged Node CLI. Source revision switches show the matching recorded output. The CLI command above runs against your local file.</p><pre role="region" aria-label="Captured diagnostic JSON">{JSON.stringify(result,null,2)}</pre><a className="download" download={fixture.filename+'.'+state+'.json'} href={fileData(JSON.stringify(result,null,2)+'\n')}>Download captured JSON</a><dl><dt>Tool archive SHA-256</dt><dd><code>{digest}</code></dd><dt>Verification environment</dt><dd>Node.js 24.22.3 · Linux x64 · @gui3/tokens 0.4.0 · @gui3/standards 0.4.1</dd></dl></details></section></main>
  </div>;
}
createRoot(document.getElementById('root')!).render(<LintAtlas/>);
