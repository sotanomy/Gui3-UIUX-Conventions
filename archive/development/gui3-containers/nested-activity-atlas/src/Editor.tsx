import {useState} from "react";
import {Icon} from "./Icons.js";
import {paths, signalCode, workspaceCode, signals, type FileName} from "./fixture.js";

type Props = {
  file:FileName; openFile:(name:FileName)=>void; draft:string; changeDraft:(value:string)=>void;
  activeSignal:string; selectSignal:(name:string)=>void; log:string[];
};
function CodeLine({text}:{text:string}) {
  if(text.startsWith("//"))return <span className="atlas-syn-comment">{text}</span>;
  const tokens=text.split(/("(?:[^"\\]|\\.)*"|\b(?:export|type|interface|const)\b|\b(?:string|number|SignalEntry|ClockDomain)\b|\b\d+\b)/g);
  return <>{tokens.map((s,i)=>{
    const cls=s.startsWith('"')?'string':/^(export|type|interface|const)$/.test(s)?'keyword':/^(string|number|ClockDomain|SignalEntry)$/.test(s)?'type':/^\d+$/.test(s)?'number':'';
    return cls?<span key={i} className={'atlas-syn-'+cls}>{s}</span>:s;
  })}</>;
}
export function Editor(p:Props) {
  const [lower,setLower]=useState<"registry"|"activity">("registry");
  const rows=p.file==="signals.ts"?signalCode:workspaceCode;
  const openTabs:FileName[]=p.file==="workspace.json"?["signals.ts","notes.md","workspace.json"]:["signals.ts","notes.md"];
  return <section className="atlas-editor" aria-label="Editor workspace">
    <nav className="atlas-editor-tabs" aria-label="Open editor files">{openTabs.map(file=><button type="button" key={file} aria-current={file===p.file?"page":undefined} onClick={()=>p.openFile(file)}>{file==="signals.ts"?<b className="atlas-ts">TS</b>:<Icon name={file==="notes.md"?"note":"json"} size={15}/>} {file}</button>)}</nav>
    <div className="atlas-breadcrumbs" aria-label="File path">{paths[p.file].split(" / ").map(dir=><span key={dir}>{dir}<Icon name="chevron-right" size={11}/></span>)}<strong>{p.file}</strong></div>
    {p.file==="notes.md"?<textarea className="atlas-draft" spellCheck={false} aria-label="Notes editor" value={p.draft} onChange={e=>p.changeDraft(e.target.value)}/>:<div className="atlas-code" tabIndex={0} role="region" aria-label={p.file+" source"}><pre>{rows.map((line,i)=><span key={i} className={'atlas-code-line'+(p.file==="signals.ts"&&line.includes('"'+p.activeSignal+'"')?' selected':'')}><span className="atlas-line-no" aria-hidden="true">{i+1}</span><span><CodeLine text={line}/></span>{'\n'}</span>)}</pre></div>}
    <section className="atlas-inspector" aria-label="Fixture inspector"><div className="atlas-inspector-tabs"><button type="button" aria-pressed={lower==="registry"} onClick={()=>setLower("registry")}>Signal registry <small>{signals.length}</small></button><button type="button" aria-pressed={lower==="activity"} onClick={()=>setLower("activity")}>Navigation log <small>{p.log.length}</small></button></div>
      {lower==="registry"?<div className="atlas-table-scroll"><table><thead><tr><th>Signal</th><th>Width</th><th>Clock domain</th><th>Role</th></tr></thead><tbody>{signals.map(s=><tr key={s.name} className={p.activeSignal===s.name?"current":undefined}><td><button type="button" aria-pressed={p.activeSignal===s.name} onClick={()=>p.selectSignal(s.name)}><Icon name="pulse" size={13}/>{s.name}</button></td><td>{s.width} bit{s.width===1?"":"s"}</td><td><code>{s.domain}</code></td><td>{s.role}</td></tr>)}</tbody></table></div>:<ol className="atlas-events atlas-editor-events">{p.log.map((e,i)=><li key={i}>{e}</li>)}</ol>}
    </section>
  </section>;
}
