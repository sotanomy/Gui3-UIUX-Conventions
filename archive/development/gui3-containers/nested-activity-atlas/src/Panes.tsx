import {useState} from "react";
import {Icon, type IconName} from "./Icons.js";
import {files, paths, signals, type FileName} from "./fixture.js";

type Props = {
  viewId: string; title: string; selected: FileName; openFile: (file:FileName)=>void;
  activeSignal: string; selectSignal: (name:string)=>void; log: string[];
  query: string; setQuery:(value:string)=>void; dirty:boolean;
};
function TreeFolder({label, children}: {label:string; children:React.ReactNode}) {
  return <details open className="atlas-folder"><summary><Icon name="chevron-right" size={12}/><Icon name="folder" size={15}/>{label}</summary><div>{children}</div></details>;
}
function FileLink({name,selected,openFile}: Pick<Props,"selected"|"openFile">&{name:FileName}) {
  return <button type="button" className={'atlas-file'+(selected===name?' current':'')} aria-current={selected===name?"page":undefined}
    onClick={()=>openFile(name)}>{name==="signals.ts"?<b className="atlas-ts">TS</b>:<Icon name={name==="notes.md"?"note":"json"}/>}<span>{name}</span></button>;
}
function Row({name, detail, icon, action}: {name:string;detail?:string;icon:IconName;action?:()=>void}) {
  const inside=<><Icon name={icon} size={15}/><span>{name}</span>{detail&&<small>{detail}</small>}</>;
  return action?<button type="button" className="atlas-pane-row" onClick={action}>{inside}</button>:<div className="atlas-pane-row">{inside}</div>;
}
export function Pane(props:Props) {
  const p=props;
  const [scope,setScope]=useState<"all"|"rx_clk"|"sys_clk">("all");
  let body:React.ReactNode;
  switch(p.viewId) {
    case "explorer":
      body=<><div className="atlas-project-name"><Icon name="chevron-down" size={12}/>TRACE-WORKBENCH</div><div className="atlas-filetree"><TreeFolder label="src"><TreeFolder label="model"><FileLink name="signals.ts" {...p}/></TreeFolder></TreeFolder><TreeFolder label="docs"><FileLink name="notes.md" {...p}/></TreeFolder><TreeFolder label="config"><FileLink name="workspace.json" {...p}/></TreeFolder></div></>; break;
    case "search": {
      const matches=files.filter(name=>(paths[name]+"/"+name).toLowerCase().includes(p.query.toLowerCase()));
      body=<div className="atlas-pane-padding"><label className="atlas-field">Find file<input type="search" value={p.query} onChange={e=>p.setQuery(e.target.value)} placeholder="File name or path"/></label>
      <h3>{matches.length} {matches.length===1?"result":"results"}</h3>{matches.map(name=><Row key={name} icon="file-code" name={name} action={()=>p.openFile(name)}/>)}{!matches.length&&<p className="atlas-empty">No matching files.</p>}</div>; break;
    }
    case "source-control": body=<><Row icon="git-branch" name="main"/><h3>Working tree</h3>{p.dirty?<Row icon="note" name="notes.md" detail="M" action={()=>p.openFile("notes.md")}/>:<p className="atlas-empty">No changes in the fixture workspace.</p>}</>; break;
    case "extensions": body=<><h3>Loaded in this Atlas</h3><Row icon="layout-sidebar-left" name="GUI3 Containers"/><Row icon="pulse" name="Trace fixture"/></>;break;
    case "debug": body=<><h3>Launch configuration</h3><Row icon="debug-alt" name="Local trace fixture"/><p className="atlas-empty">The offline fixture has no attached debug target.</p></>;break;
    case "signals": body=<><div className="atlas-pane-padding"><label className="atlas-field">Clock domain<select value={scope} onChange={e=>setScope(e.target.value as typeof scope)}><option value="all">All domains</option><option>rx_clk</option><option>sys_clk</option></select></label></div>{signals.filter(s=>scope==="all"||s.domain===scope).map(s=><button key={s.name} type="button" aria-pressed={s.name===p.activeSignal} className="atlas-pane-row" onClick={()=>p.selectSignal(s.name)}><Icon name="pulse" size={14}/><code>{s.name}</code><small>{s.width}b</small></button>)}</>;break;
    case "events": body=<><h3>Navigation events</h3><ol className="atlas-events">{p.log.map((s,i)=><li key={i}>{s}</li>)}</ol></>;break;
    case "bookmarks": body=<><h3>Fixture bookmarks</h3><Row icon="bookmark" name="Receive data" action={()=>p.selectSignal("rx_data")}/><Row icon="bookmark" name="Interrupt flags" action={()=>p.selectSignal("irq_pending")}/></>;break;
    case "sessions": body=<><h3>Local sessions</h3><Row icon="circuit-board" name="Receive path" detail="Open"/></>;break;
    default: body=<p className="atlas-empty">No child views are registered.</p>;
  }
  return <section className="atlas-pane" aria-label={p.title+" content"}><header className="atlas-pane-heading"><h2>{p.title}</h2></header>{body}</section>;
}
