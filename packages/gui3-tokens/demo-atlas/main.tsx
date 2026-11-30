import React,{useLayoutEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {tokenNames,tokenVariable, type TokenName} from '@gui3/tokens';
import registry from '@gui3/tokens/registry';
import '@gui3/tokens/tokens.css';
import './specimen.css';

const profileKeys=['light','dark','hc-light','hc-dark'] as const;
const tokens=[...registry.tokens].sort((a,b)=>a.css.localeCompare(b.css));
const palette=tokens.filter(t=>t.type==='color'&&t.name!=='shadow-color');
const pairs=[...registry.textPairs.slice(0,3),...registry.textPairs.filter(p=>['button-fg','link-fg'].includes(p.foreground)).slice(0,2),{foreground:'disabled-fg',background:'editor-bg',usage:'Disabled label on editor'}];
function ratio(fg:string,bg:string){
 function luminance(s:string){if(!/^#[0-9a-f]{6}$/i.test(s))return NaN; const rgb=[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
 const a=luminance(fg),b=luminance(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
function App(){
 const [profile,setProfile]=useState<typeof profileKeys[number]>('light'),[density,setDensity]=useState('compact');
 const [query,setQuery]=useState(''),[group,setGroup]=useState('all'),[role,setRole]=useState('disabled-fg'),[overrides,setOverrides]=useState<Record<string,string>>({}),[values,setValues]=useState<Record<string,string>>({});
 const root=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{if(!root.current)return;const c=getComputedStyle(root.current);setValues(Object.fromEntries(tokenNames.map(n=>[n,c.getPropertyValue('--gui3-'+n).trim()])));},[profile,density,overrides]);
 const hits=tokens.filter(t=>(group==='all'||group===t.group)&&[t.css,t.description,...t.host].some(v=>v.toLowerCase().includes(query.trim().toLowerCase())));
 const editValue=values[role]||'#000000';
 return <main ref={root} className="gui3-root atlas" data-gui3-theme={profile} data-gui3-density={density} style={Object.fromEntries(Object.entries(overrides).map(([k,v])=>['--gui3-'+k,v])) as React.CSSProperties}>
  <header><p className="meta">@gui3/tokens · 0.4.0</p><h1>Tokens Atlas</h1><p>Compare the four shipped palettes, inspect resolved CSS values and try a local color override.</p></header>
  <section aria-label="Display settings" className="settings"><label>Palette<select value={profile} onChange={e=>setProfile(e.target.value as typeof profile)}>{profileKeys.map(k=><option key={k} value={k}>{registry.themeProfiles[k].label}</option>)}</select></label>
  <label>Density<select value={density} onChange={e=>setDensity(e.target.value)}>{['compact','comfortable','touch'].map(k=><option key={k}>{k}</option>)}</select></label></section>
  <section><h2>Color override</h2><div className="settings"><label>Semantic color<select value={role} onChange={e=>setRole(e.target.value)}>{palette.map(t=><option key={t.name} value={t.name}>{t.css}</option>)}</select></label><label>Preview color<input type="color" value={/^#[a-f0-9]{6}$/i.test(editValue)?editValue:'#000000'} onChange={e=>setOverrides(s=>({...s,[role]:e.target.value}))}/></label><button disabled={!Object.keys(overrides).length} onClick={()=>setOverrides({})}>Reset overrides</button></div><p className="meta" role="status">{Object.keys(overrides).length} active overrides</p></section>
  <section><h2>Text contrast</h2><p>Ratios use the active foreground and background. The 4.5:1 reference is for normal text. The disabled label is shown for comparison.</p><div className="pairs">{pairs.map(p=>{const fg=values[p.foreground],bg=values[p.background],contrast=ratio(fg||'',bg||'');return <article key={p.usage} data-pair={p.foreground+'/'+p.background}><div aria-hidden="true" className="swatch" style={{background:tokenVariable(p.background as TokenName),color:tokenVariable(p.foreground as TokenName)}}>{p.foreground==='disabled-fg'?<button className="disabled-example" disabled>Aa</button>:'Aa'}</div><div><h3>{p.usage}</h3><code>{p.foreground} / {p.background}</code><strong>{Number.isFinite(contrast)?contrast.toFixed(2)+':1':'—'} <span>{Number.isFinite(contrast)?contrast>=4.5?'meets 4.5:1':'below 4.5:1':''}</span></strong></div></article>})}</div></section>
  <section><h2>Token registry</h2><div className="settings"><label>Find a token<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, description or host variable"/></label><label>Group<select value={group} onChange={e=>setGroup(e.target.value)}><option value="all">All groups</option>{[...new Set(tokens.map(t=>t.group))].sort().map(g=><option key={g}>{g}</option>)}</select></label></div>
  <p className="meta" role="status">{hits.length} of {tokenNames.length} tokens</p><dl className="catalog">{hits.map(t=><div key={t.name}><dt><code>{t.css}</code></dt><dd><code>{values[t.name]}</code></dd><dd>{t.description}</dd>{t.host.length>0&&<dd className="meta">Host variables: {t.host.join(', ')}</dd>}</div>)}</dl>{!hits.length&&<p>No tokens match this filter.</p>}</section>
 </main>;
}
createRoot(document.getElementById('app')!).render(<App/>);
