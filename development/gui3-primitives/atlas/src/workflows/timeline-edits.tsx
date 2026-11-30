import {useState} from "react";
import {Button, ButtonGroup, Input, Select, ToggleButton} from "@gui3/primitives";
import {Field, FieldRow, Readout, Workflow} from "./workflow-layout.js";
import {KeyframeFigure} from "./workflow-figures.js";
import type {WorkflowProps} from "./workflow-layout.js";

export function TrackState({report}: WorkflowProps) {
  const [visible,setVisible]=useState(true);
  const [locked,setLocked]=useState(false);
  const [member,setMember]=useState(true);
  const [events,setEvents]=useState(0);
  return <Workflow><ButtonGroup aria-label="Capture track states">
    <ToggleButton pressed={visible} onCommand={()=>setVisible(!visible)}>Show track</ToggleButton>
    <ToggleButton pressed={locked} onCommand={()=>setLocked(!locked)}>Lock edits</ToggleButton>
    <ToggleButton pressed={member} onCommand={()=>setMember(!member)}>Include in range</ToggleButton>
    </ButtonGroup><Readout label="Capture track">{visible?"Visible":"Hidden"} · {locked?"Locked":"Editable"} · {member?"In range":"Outside range"}</Readout>
    <FieldRow><Button disabled={locked} onCommand={()=>{setEvents(n=>n+1);report("Marker added to Capture");}}>Add marker</Button></FieldRow>
    <Readout label="Markers">{events}</Readout>
  </Workflow>;
}

export function Keyframes({report}: WorkflowProps) {
  const [clip,setClip]=useState("Overlay");
  const [time,setTime]=useState("10");
  const [drafts,setDrafts]=useState<Record<string,string>>({});
  const [keys,setKeys]=useState<Record<string,string>>({});
  const key=clip+"-"+time;
  const opacity=drafts[key] ?? keys[key] ?? "80";
  const valid=opacity.trim()!=="" && Number.isFinite(Number(opacity)) && Number(opacity)>=0 && Number(opacity)<=100;
  const list=Object.entries(keys).filter(([k])=>k.startsWith(clip+"-")).sort(([a],[b])=>a.localeCompare(b));
  return <Workflow><FieldRow><Field label="Layer"><Select value={clip} onCommand={e=>setClip(e.value)}>
    <option>Overlay</option><option>Title</option><option>Audio</option></Select></Field>
    <Field label="Playhead"><Select value={time} onCommand={e=>setTime(e.value)}>
      <option value="10">10 ms</option><option value="20">20 ms</option></Select></Field></FieldRow>
    {clip!=="Audio"?<FieldRow><Field label="Opacity (%)"><Input value={opacity} inputMode="decimal"
      aria-invalid={!valid} onCommand={c=>setDrafts({...drafts,[key]:c.value})}/></Field>
      <Button disabled={!valid} onCommand={()=>{setKeys({...keys,[key]:opacity});report("Saved " + clip + " opacity at " + time + " ms");}}>
        {Object.hasOwn(keys,key)?"Update opacity keyframe":"Add opacity keyframe"}</Button></FieldRow>
      :<p>The Audio layer has no opacity parameter.</p>}
    {clip!=="Audio" && <KeyframeFigure frames={list.map(([id,value])=>({time:Number(id.split("-")[1]),value}))} playhead={Number(time)}/>}
    <Readout label="Layer keyframes">{list.length?list.map(([k,v])=>k.split("-")[1]+" ms = "+v+"%").join(", "):"None"}</Readout>
  </Workflow>;
}

type Clip = Readonly<{id:number;start:number;end:number}>;
export function GroupedUndo({report}: WorkflowProps) {
  const [history,setHistory]=useState<Clip[][]>([[]]);
  const [active,setActive]=useState<number|null>(null);
  const [start,setStart]=useState("4");
  const clips=history[history.length-1]!;
  const selected=clips.find(c=>c.id===active);
  const valid=Number.isInteger(Number(start)) && start.trim()!=="" && Number(start)>=0 && Number(start)<(selected?.end??0);
  const update=(next:Clip[])=>setHistory([...history,next]);
  function add(){
    const id=clips.reduce((n,c)=>Math.max(n,c.id+1),0);
    update([...clips,{id,start:0,end:20}]);setActive(id);setStart("4");report("Created track and clip in one operation");
  }
  function undo(){
    if(history.length===1)return;
    const next=history[history.length-2]!;
    setHistory(history.slice(0,-1));
    const subject=next.find(c=>c.id===active)??next[next.length-1];
    setActive(subject?.id??null);setStart(String(subject?.start??4));report("Undid one timeline operation");
  }
  return <Workflow><FieldRow><Button onCommand={add}>Add clip on new track</Button><Button disabled={history.length===1} onCommand={undo}>Undo edit</Button></FieldRow>
    {selected && <FieldRow><Field label="Clip start (ms)"><Input value={start} inputMode="numeric" onCommand={c=>setStart(c.value)} aria-invalid={!valid}/></Field>
      <Button disabled={!valid || Number(start)===selected.start} onCommand={()=>{update(clips.map(c=>c.id===active?{...c,start:Number(start)}:c));report("Trim committed");}}>Commit trim</Button></FieldRow>}
    <Readout label="Timeline state">{clips.length} {clips.length===1?"track":"tracks"} · {clips.length} {clips.length===1?"clip":"clips"} · {selected?"Clip "+selected.id+" selected ("+selected.start+"–"+selected.end+" ms)":"No selection"}</Readout>
  </Workflow>;
}
