import {useState} from "react";
import {Button, ButtonGroup, Input, Select, ToggleButton} from "@gui3/primitives";
import {Field, FieldRow, Readout, Workflow} from "./workflow-layout.js";
import type {WorkflowProps} from "./workflow-layout.js";

import {TraceFigure, PlotPair} from "./workflow-figures.js";

const samples = [
  {time: 10, label: "Idle", value: 2},
  {time: 20, label: "Acquire", value: 5},
  {time: 30, label: "Ready", value: 3},
];

export function TraceSeek({report}: WorkflowProps) {
  const [committed, setCommitted] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const observed = samples[preview ?? committed]!;
  return <Workflow>
    <TraceFigure samples={samples} committed={committed} preview={preview}/>
    <ButtonGroup aria-label="Trace samples">{samples.map((item,i) =>
      <ToggleButton key={item.time} pressed={committed===i} onFocus={() => setPreview(i)}
        onBlur={() => setPreview(null)} onPointerEnter={() => setPreview(i)} onPointerLeave={() => setPreview(null)}
        onKeyDown={event => { if (event.key==="Escape") {setPreview(null); report("Preview cancelled");} }}
        onCommand={() => {setCommitted(i);setPreview(null);report("Seek committed at " + item.time + " ms");}}>
        {item.time} ms
      </ToggleButton>)}</ButtonGroup>
    <FieldRow><Readout label="Preview time">{observed.time} ms · {observed.label}</Readout>
      <Readout label="Message value">{observed.value}</Readout>
      <Readout label="Playback time">{samples[committed]!.time} ms</Readout></FieldRow>
  </Workflow>;
}

export function ChartSync({report}: WorkflowProps) {
  const [syncTime, setSyncTime] = useState(true);
  const [syncRange, setSyncRange] = useState(false);
  const [a, setA] = useState({time:10,span:40});
  const [b, setB] = useState({time:10,span:40});
  return <Workflow><PlotPair a={a} b={b}/><ButtonGroup aria-label="Plot synchronization">
    <ToggleButton pressed={syncTime} onCommand={()=>{setSyncTime(!syncTime);if(!syncTime)setB({...b,time:a.time});}}>Link cursor</ToggleButton>
    <ToggleButton pressed={syncRange} onCommand={()=>{setSyncRange(!syncRange);if(!syncRange)setB({...b,span:a.span});}}>Link span</ToggleButton>
    </ButtonGroup><FieldRow>
      <Button onCommand={()=>{const time=a.time+5;setA({...a,time});if(syncTime)setB({...b,time});report("Plot A cursor " + time + " ms");}}>Step A cursor</Button>
      <Field label="Plot A span"><Select value={a.span} onCommand={e=>{const span=Number(e.value);setA({...a,span});if(syncRange)setB({...b,span});}}>
        <option value="20">20 ms</option><option value="40">40 ms</option><option value="80">80 ms</option>
      </Select></Field></FieldRow>
    <FieldRow><Readout label="Plot A">{a.time} ms cursor · {a.span} ms span</Readout><Readout label="Plot B">{b.time} ms cursor · {b.span} ms span</Readout></FieldRow>
  </Workflow>;
}

export function SampleRange({report}: WorkflowProps) {
  const [draft,setDraft]=useState("40");
  const [applied,setApplied]=useState(40);
  const [readback,setReadback]=useState(39);
  const parsed=Number(draft);
  const valid=draft.trim()!=="" && Number.isInteger(parsed) && parsed >= 0 && parsed <= 100;
  return <Workflow><FieldRow>
    <Field label="Requested level (%)"><Input value={draft} inputMode="numeric" aria-invalid={!valid}
      onCommand={c=>setDraft(c.value)} /></Field>
    <Field label="Adjust level"><input type="range" min="0" max="100" step="1" value={valid?parsed:applied}
      onChange={e=>setDraft(e.currentTarget.value)}/></Field></FieldRow>
    {valid ? <Field label="Draft preview"><meter min="0" max="100" value={parsed}>{parsed}%</meter></Field>
      : <span role="status">Enter a whole number from 0 to 100.</span>}
    <FieldRow><Button disabled={!valid || parsed===applied} onCommand={()=>{setApplied(parsed);report("Applied level " + parsed + "%");}}>Apply level</Button>
      <Button onCommand={()=>{setReadback(v=>v===39?42:39);report("Readback updated");}}>Next readback</Button></FieldRow>
    <FieldRow><Readout label="Applied level">{applied}%</Readout><Readout label="Live readback">{readback}%</Readout></FieldRow>
  </Workflow>;
}
