import {useState} from "react";
import {Badge, Button, ButtonGroup, DropdownButton, Popover, Select, ToggleButton} from "@gui3/primitives";
import {Field, FieldRow, Readout, Workflow} from "./workflow-layout.js";
import type {WorkflowProps} from "./workflow-layout.js";

const signals = ["Clock","Data","Ready"];
const actions = [{id:0,label:"Flag selection"}];

export function SelectionActions({report}: WorkflowProps) {
  const [selected,setSelected]=useState<number[]>([0]);
  const [latest,setLatest]=useState<number[]>([]);
  const [runs,setRuns]=useState(0);
  const flag=()=>{if(!selected.length)return;setLatest([...selected]);setRuns(n=>n+1);report("Flagged " + selected.map(i=>signals[i]).join(", "));};
  return <Workflow><ButtonGroup aria-label="Working selection">
    {signals.map((label,i)=><ToggleButton key={i} pressed={selected.includes(i)} entityId={i}
      onCommand={()=>setSelected(previous=>previous.includes(i)?previous.filter(id=>id!==i):[...previous,i])}>{label}</ToggleButton>)}
    </ButtonGroup><FieldRow><Button disabled={!selected.length} onCommand={flag}>Flag {selected.length} selected</Button>
      <DropdownButton label="Selection actions" items={actions} disabled={!selected.length} onCommand={c=>{if(c.itemId===0)flag();}}/></FieldRow>
    <Readout label="Last flagged">{latest.length?latest.map(i=>signals[i]).join(", "):"None"} · {runs} {runs===1?"operation":"operations"}</Readout>
  </Workflow>;
}

export function PinnedInspection({report}: WorkflowProps) {
  const [selected,setSelected]=useState(0);
  const [pinned,setPinned]=useState<number | null>(null);
  const [open,setOpen]=useState(false);
  return <Workflow><FieldRow><Field label="Selected signal"><Select value={selected}
    onCommand={c=>setSelected(Number(c.value))}>{signals.map((s,i)=><option key={i} value={i}>{s}</option>)}</Select></Field>
    <Popover triggerLabel="Preview selected signal" label="Temporary inspector" open={open} onOpenChange={setOpen}>
      <p>Previewing {signals[selected]}</p>
      <Button onCommand={()=>{setPinned(selected);setOpen(false);report("Pinned " + signals[selected]);}}>Pin this subject</Button>
    </Popover></FieldRow>
    <div className="wf-subsection"><FieldRow><Badge>{pinned===null?"Following selection":"Pinned"}</Badge>
      {pinned!==null && <Button onCommand={()=>{setPinned(null);report("Following selection");}}>Unpin subject</Button>}</FieldRow>
      <Readout label="Persistent inspector">{signals[pinned ?? selected]}</Readout></div>
  </Workflow>;
}

const objects=[
  {id:"scene",label:"Scene",operation:"Inspect project",detail:"Project overview"},
  {id:"face",label:"Face F2",operation:"Inspect thickness",detail:"Face thickness"},
  {id:"point",label:"Probe P1",operation:"Inspect sample",detail:"Probe reading"},
];

export function CanvasScope({report}: WorkflowProps) {
  const [selected,setSelected]=useState(0);
  const [result,setResult]=useState("");
  const context=objects[selected]!;
  const select=(i:number)=>{setSelected(i);setResult("");};
  return <Workflow><ButtonGroup aria-label="Canvas objects">
    <ToggleButton pressed={selected===1} onCommand={()=>select(1)}>Face F2</ToggleButton>
    <ToggleButton pressed={selected===2} onCommand={()=>select(2)}>Probe P1</ToggleButton>
    <Button onCommand={()=>select(0)}>Clear object selection</Button></ButtonGroup>
    <Readout label="Inspector scope">{context.label}</Readout>
    <FieldRow><Button onCommand={()=>{setResult(context.detail);report(context.operation + " · " + context.label);}}>{context.operation}</Button></FieldRow>
    {result && <Readout label="Inspection result">{result}</Readout>}
  </Workflow>;
}

const links = [
  {from:"Capture",to:"Recover",event:"Signal lost"},
  {from:"Recover",to:"Verify",event:"Link restored"},
  {from:"Verify",to:"Capture",event:"Checks passed"},
];
export function EdgeReturn({report}:WorkflowProps) {
  const [history,setHistory]=useState<number[]>([0]);
  const index=history[history.length-1]!;
  const edge=links[index]!;
  return <Workflow><div className="wf-map"><div className="wf-point">{edge.from}</div>
    <div aria-hidden="true">→</div><div className="wf-edge">{edge.event}</div><div aria-hidden="true">→</div>
    <div className="wf-point">{edge.to}</div></div>
    <FieldRow><Button onCommand={()=>{setHistory([...history,(index+1)%links.length]);report("Followed " + edge.event);}}>Follow to {edge.to}</Button>
      <Button disabled={history.length===1} onCommand={()=>{setHistory(history.slice(0,-1));report("Returned to " + links[history[history.length-2]!]!.from);}}>Return to origin</Button></FieldRow>
    <Readout label="Visited path">{history.map(i=>links[i]!.from).join(" → ")}</Readout>
  </Workflow>;
}
