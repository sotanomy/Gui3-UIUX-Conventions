import {useEffect, useRef, useState} from "react";
import {Button, Input, Select, ToggleButton} from "@gui3/primitives";
import {Field, FieldRow, Readout, Workflow} from "./workflow-layout.js";
import type {WorkflowProps} from "./workflow-layout.js";

export function ParameterPanel({report}: WorkflowProps) {
  const [gain,setGain]=useState("3");
  const [attack,setAttack]=useState("12");
  const [advanced,setAdvanced]=useState(false);
  const [reverse,setReverse]=useState(false);
  const parameters=[
    {id:"gain",label:"Detailed gain (dB)",value:gain,change:setGain},
    {id:"attack",label:"Attack (ms)",value:attack,change:setAttack}
  ];
  const members=reverse?[...parameters].reverse():parameters;
  return <Workflow><FieldRow><Field label="Quick gain (dB)"><Input inputMode="decimal" value={gain} onCommand={c=>setGain(c.value)}/></Field>
    <ToggleButton pressed={advanced} onCommand={()=>{setAdvanced(!advanced);report(advanced?"Closed parameter inspector":"Opened parameter inspector");}}>Advanced parameters</ToggleButton></FieldRow>
    {advanced && <div className="wf-subsection"><FieldRow>{members.map(p=><Field key={p.id} label={p.label}>
      <Input inputMode="decimal" value={p.value} onCommand={c=>p.change(c.value)}/></Field>)}</FieldRow>
      <div><Button onCommand={()=>{setReverse(!reverse);report("Reordered inspector fields");}}>Reverse field order</Button></div></div>}
    <Readout label="Rack parameters">{gain || "—"} dB gain · {attack || "—"} ms attack</Readout>
  </Workflow>;
}

export function ViewSettings({report}: WorkflowProps) {
  const [theme,setTheme]=useState("");
  const [density,setDensity]=useState("compact");
  const anchor=useRef<HTMLDivElement>(null);
  const [inheritedTheme,setInheritedTheme]=useState<string>();
  useEffect(()=>{
    const host=anchor.current?.closest(".gui3-root");
    if(!host) return;
    const sync=()=>setInheritedTheme(host.getAttribute("data-gui3-theme") ?? undefined);
    sync();
    const observer=new MutationObserver(sync);
    observer.observe(host,{attributes:true,attributeFilter:["data-gui3-theme"]});
    return ()=>observer.disconnect();
  },[]);
  const [view,setView]=useState("Timeline");
  const [narrow,setNarrow]=useState(false);
  const [selected,setSelected]=useState("Capture");
  return <Workflow><FieldRow>
    <Field label="Pane palette"><Select value={theme} onCommand={c=>setTheme(c.value)}>
      <option value="">Inherit host</option><option value="light">Light</option><option value="dark">Dark</option>
      <option value="hc-light">HC light</option><option value="hc-dark">HC dark</option></Select></Field>
    <Field label="Pane density"><Select value={density} onCommand={c=>setDensity(c.value)}>
      <option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="touch">Touch</option></Select></Field>
    <Field label="View"><Select value={view} onCommand={c=>setView(c.value)}><option>Timeline</option><option>Storyboard</option></Select></Field>
    <ToggleButton pressed={narrow} onCommand={()=>{setNarrow(!narrow);report("Pane allocation changed");}}>Narrow pane</ToggleButton></FieldRow>
    <div className="wf-pane" ref={anchor} style={{width:narrow?"220px":"100%"}}>
      <div className="gui3-root" data-gui3-theme={theme || inheritedTheme} data-gui3-density={density}
        style={{color:"var(--gui3-editor-fg)",background:"var(--gui3-editor-bg)"}}>
          <div className="wf-panel-items"><strong>{view}</strong>
            <Field label="Preview track"><Select value={selected} onCommand={c=>setSelected(c.value)}><option>Capture</option><option>Recover</option></Select></Field>
          </div></div></div>
    <Readout label="Preview selection">{selected} · {view}</Readout>
  </Workflow>;
}

const observations=[
  {floor:"Floor 1",use:"Lab",units:3},{floor:"Floor 1",use:"Office",units:2},{floor:"Floor 2",use:"Lab",units:1}
];
export function LiveGroups({report}: WorkflowProps) {
  const [method,setMethod]=useState<"floor"|"use">("floor");
  const [extra,setExtra]=useState(0);
  const totals=new Map<string,number>();
  observations.forEach((row,i)=>totals.set(row[method],(totals.get(row[method])??0)+row.units+(i===0?extra:0)));
  return <Workflow><FieldRow><Field label="Group measurements by"><Select value={method}
    onCommand={c=>setMethod(c.value==="use"?"use":"floor")}>
    <option value="floor">Floor</option><option value="use">Usage</option></Select></Field>
    <Button onCommand={()=>{setExtra(n=>n+1);report("Added one unit to the Floor 1 lab");}}>Add lab unit</Button>
    </FieldRow><Readout label="Grouped units">{Array.from(totals,([group,units])=>group+" = "+units).join(" · ")}</Readout>
  </Workflow>;
}
