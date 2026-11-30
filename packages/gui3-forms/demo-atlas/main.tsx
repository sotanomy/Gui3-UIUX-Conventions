import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {SchemaForm,ArrayField,type Gui3JsonSchema,type ArrayFieldCommand} from '@gui3/forms';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/forms/styles.css';
import './specimen.css';
import focusDocument from './focus.html';

const schema:Gui3JsonSchema={type:'object',title:'Receiver channel',required:['alias','threshold'],properties:{
 alias:{type:'string',title:'Channel alias',minLength:3,description:'Use at least three characters.'},
 threshold:{type:'integer',title:'Trigger threshold',minimum:16,maximum:4096,multipleOf:16,unit:'mV',description:'Enter 16–4096 mV in steps of 16.'},
 coupling:{type:'string',title:'Coupling',enum:['AC','DC']}, enabled:{type:'boolean',title:'Channel enabled'},
 registers:{type:'object',title:'Register map',properties:{base:{type:'string',title:'Base address',format:'hex-address',bitWidth:32,alignBytes:4,description:'32-bit address aligned to four bytes.'}}}
}};
const routes=[['inspector','Schema inspector'],['array','Ordered fields'],['focus','Validation focus']] as const;
type Route=typeof routes[number][0];
function current():Route{return routes.find(x=>x[0]===location.hash.slice(1))?.[0]??'inspector';}
const initial={alias:'RX_MAIN',threshold:128,coupling:'AC',enabled:true,registers:{base:'0x0000_1000'}};
function App(){
 const [route,setRoute]=useState<Route>(current),[theme,setTheme]=useState('light'),[density,setDensity]=useState('compact'),[record,setRecord]=useState<Readonly<Record<string,unknown>>>(initial);
 const [items,setItems]=useState([{id:'a',value:'Acquire'},{id:'b',value:'Measure'}]),[next,setNext]=useState(1);
 useEffect(()=>{const read=()=>setRoute(current());window.addEventListener('hashchange',read);return ()=>window.removeEventListener('hashchange',read)},[]);
 function change(cmd:ArrayFieldCommand<string>){
  if(cmd.type==='addItem'){setItems([...items,{id:'new'+next,value:'Step '+next}]);setNext(next+1);}
  if(cmd.type==='changeItem')setItems(items.map(v=>v.id===cmd.itemId?{...v,value:cmd.value}:v));
  if(cmd.type==='removeItem')setItems(items.filter(v=>v.id!==cmd.itemId));
  if(cmd.type==='moveItem'){const result=[...items],[item]=result.splice(cmd.fromIndex,1);result.splice(cmd.toIndex,0,item);setItems(result);}
 }
 return <main className="gui3-root atlas" data-gui3-theme={theme} data-gui3-density={density}>
 <header><p className="meta">@gui3/forms · 0.1.0-alpha.2</p><h1>Forms Atlas</h1><p>Edit a receiver profile, reorder a capture sequence, or follow a validation error back to a collapsed field.</p></header>
 <nav aria-label="Form scenarios">{routes.map(([key,title])=><a key={key} href={'#'+key} aria-current={route===key?'page':undefined}>{title}</a>)}</nav>
 <div className="settings" hidden={route==='focus'}><label>Palette<select value={theme} onChange={e=>setTheme(e.target.value)}><option value="light">GitHub Light Default</option><option value="dark">One Dark Pro</option><option value="hc-light">High Contrast Light</option><option value="hc-dark">High Contrast Dark</option></select></label><label>Density<select value={density} onChange={e=>setDensity(e.target.value)}>{['compact','comfortable','touch'].map(k=><option key={k}>{k}</option>)}</select></label></div>
 <section hidden={route!=='inspector'} aria-label="Schema inspector"><h2>Schema inspector</h2><p>Try a threshold of 17 mV, then 160 mV. Only valid edits reach the committed profile. The register address must be divisible by four.</p>
 <div className="columns"><div className="inspector"><SchemaForm title="Receiver settings" subjectId={0} entityId={0} subjectBadge="RX 0" schema={schema} value={record} onCommand={c=>{if(c.type==='changeValue')setRecord(c.value)}}/></div><div className="readout"><h3>Committed profile</h3><pre data-testid="record">{JSON.stringify(record,null,2)}</pre></div></div></section>
 <section hidden={route!=='array'} aria-label="Ordered fields"><h2>Ordered fields</h2><p>Add up to six capture steps. Change their names and order, then compare the result with the stored sequence.</p><div className="columns"><div><ArrayField fieldId="steps" entityId={0} label="Capture sequence" itemLabel="Step" minItems={1} maxItems={6} addLabel="Add step" items={items} onCommand={change}/></div><div className="readout"><h3>Stored sequence</h3><ol data-testid="steps">{items.map(x=><li key={x.id}>{x.value}</li>)}</ol></div></div></section>
 <section hidden={route!=='focus'} aria-label="Validation focus"><h2>Validation focus</h2><p>The original alpha.2 repair fixture uses the Tree and Forms packages together. Enter an out-of-range divider and use the summary to reveal the same input.</p>{route==='focus'&&<iframe title="Packed Tree and Forms validation fixture" srcDoc={focusDocument}/>}</section>
 </main>;
}
createRoot(document.getElementById('app')!).render(<App/>);
