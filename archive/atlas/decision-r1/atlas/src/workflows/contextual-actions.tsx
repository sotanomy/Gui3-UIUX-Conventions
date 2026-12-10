import {useRef, useState} from "react";
import {Badge, Button, ButtonGroup, Input, Kbd, Popover, SegmentedButton, Select, ToggleButton} from "@gui3/primitives";
import {Field, FieldRow, Readout, Workflow} from "./workflow-layout.js";
import type {WorkflowProps} from "./workflow-layout.js";

const modes=[{id:0,label:"Inspect"},{id:1,label:"Annotate"}];
export function ModeBindings({report}: WorkflowProps) {
  const [mode,setMode]=useState(0);
  const [status,setStatus]=useState("Ready");
  function switchMode(id:number) {setMode(id);report("Mode " + modes[id]?.label);}
  return <Workflow><div className="wf-subsection" onKeyDown={event=>{
    if(event.altKey && event.key.toLowerCase()==="m" && !event.repeat && !event.nativeEvent.isComposing) {
      event.preventDefault();switchMode(mode===0?1:0);
    }
  }}><SegmentedButton aria-label="Action mode" options={modes} value={mode} onCommand={c=>switchMode(c.itemId)}/>
    <div>Switch mode in this group with <Kbd>Alt</Kbd> + <Kbd>M</Kbd>.</div>
    <div><Button onCommand={()=>{const value=mode===0?"Inspected sample":"Annotated sample";setStatus(value);report(value);}}>
      {mode===0?"Inspect sample":"Annotate sample"}</Button></div></div>
    <Readout label="Mode action">{status}</Readout>
  </Workflow>;
}

const initialNames=[{id:0,name:"Clock"},{id:1,name:"Clock divider"},{id:2,name:"Reset"}];
export function FilteredEdit({report}: WorkflowProps) {
  const [query,setQuery]=useState("clock");
  const [records,setRecords]=useState(initialNames);
  const [edit,setEdit]=useState<{id:number;name:string}|null>(null);
  const filterRef=useRef<HTMLInputElement>(null);
  const shown=records.filter(r=>edit?.id===r.id || r.name.toLowerCase().includes(query.toLowerCase()));
  function save(){
    if(!edit || !edit.name.trim())return;
    setRecords(records.map(r=>r.id===edit.id?{id:r.id,name:edit.name}:r));
    setEdit(null);filterRef.current?.focus();report("Saved " + edit.name);
  }
  return <Workflow><Field label="Filter names"><Input ref={filterRef} value={query} onCommand={c=>setQuery(c.value)}/></Field>
    <div className="wf-subsection">{shown.map(r=><div key={r.id} className="wf-keyrow">
      {r.id===edit?.id?<><Field label="Editing name"><Input autoFocus value={edit.name}
        onCommand={c=>setEdit({...edit,name:c.value})} onKeyDown={e=>{if(e.nativeEvent.isComposing)return;if(e.key==="Enter")save();}}/></Field>
        <Button disabled={!edit.name.trim()} onCommand={save}>Save name</Button>
        <Button onCommand={()=>{setEdit(null);filterRef.current?.focus();report("Edit discarded");}}>Cancel edit</Button></>:
        <><strong>{r.name}</strong><Button disabled={edit!==null} aria-label={"Edit "+r.name} onCommand={()=>setEdit({...r})}>Edit</Button></>}
    </div>)}
    {!shown.length && <span>No matching names.</span>}</div><Readout label="Visible records">{shown.length}</Readout>
  </Workflow>;
}

export function EmbeddedControl({report}: WorkflowProps) {
  const [active,setActive]=useState(false);
  const [enabled,setEnabled]=useState(false);
  const [mode,setMode]=useState("Mean");
  const [runs,setRuns]=useState(0);
  return <Workflow><FieldRow><Badge>Selected node · Filter A</Badge>
    <ToggleButton pressed={active} onCommand={()=>{setActive(!active);report(active?"Viewer controls locked":"Viewer controls active");}}>Activate viewer</ToggleButton></FieldRow>
    <div className="wf-subsection" aria-label="Filter node controls"><FieldRow>
      <ToggleButton disabled={!active} pressed={enabled} onCommand={()=>setEnabled(!enabled)}>Enable smoothing</ToggleButton>
      <Field label="Reduction"><Select disabled={!active} value={mode} onCommand={c=>setMode(c.value)}><option>Mean</option><option>Peak</option></Select></Field>
      <Button disabled={!active} onCommand={()=>{setRuns(n=>n+1);report("Evaluated Filter A");}}>Evaluate once</Button>
    </FieldRow></div>
    <Readout label="Filter A state">{enabled?"Smoothing on":"Smoothing off"} · {mode} · {runs} evaluations</Readout>
  </Workflow>;
}

export function ContextMenu({report}: WorkflowProps) {
  const [open,setOpen]=useState(false);
  const [connected,setConnected]=useState(true);
  const [attempt,setAttempt]=useState(0);
  function show(){setOpen(true);}
  return <Workflow><div className="wf-subsection" onContextMenu={e=>{e.preventDefault();show();}}
    onKeyDown={e=>{if(e.key==="ContextMenu" || (e.shiftKey && e.key==="F10")){e.preventDefault();show();}}}>
    <strong>Capture connection</strong>
    <FieldRow><Popover triggerLabel="Connection actions" label="Capture connection actions" open={open} onOpenChange={setOpen}>
      <ButtonGroup aria-label="Connection commands">
        <Button onCommand={()=>{setConnected(true);setAttempt(n=>n+1);setOpen(false);report("Reconnected Capture");}}>Reconnect Capture</Button>
        <Button disabled={!connected} onCommand={()=>{setConnected(false);setOpen(false);report("Disconnected Capture");}}>Disconnect Capture</Button>
      </ButtonGroup></Popover><Kbd>Shift+F10</Kbd></FieldRow></div>
    <Readout label="Connection state">{connected?"Connected":"Disconnected"} · {attempt} {attempt===1?"reconnect":"reconnects"}</Readout>
  </Workflow>;
}
