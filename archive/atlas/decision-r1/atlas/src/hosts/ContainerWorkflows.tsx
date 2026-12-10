import {useState} from "react";
import {SplitPane, Toolbar} from "@gui3/containers";
import {Button, Input, ToggleButton} from "@gui3/primitives";
import type {DemoProps} from "../scenario-types.js";
import "./host-fixtures.css";

const tools = [
  {id:0, label:"Inspect current capture", shortLabel:"Inspect", icon:"inspect"},
  {id:1, label:"Clear current filter", shortLabel:"Clear", icon:"filter"}
] as const;

export function ResponsiveToolbar({report}: DemoProps) {
  const [narrow,setNarrow] = useState(false);
  const [current,setCurrent] = useState("Ready");
  return <div className="host-fixture">
    <ToggleButton pressed={narrow} onCommand={()=>setNarrow(value=>!value)}>Constrain toolbar to 280 px</ToggleButton>
    <div className="host-toolbar-allocation" style={{maxInlineSize:narrow?"280px":"100%"}}>
      <Toolbar label="Capture commands" actions={tools} onCommand={c=>{
        const message=c.id===0?"Inspected capture 0":"Cleared capture filter";
        setCurrent(message);report(message);
      }}/>
    </div>
    <output aria-label="Toolbar result">{current}</output>
  </div>;
}

export function ResizableInspector({report}: DemoProps) {
  const [subject,select] = useState(0);
  const [values,setValues] = useState(["",""]);
  return <div className="host-fixture">
    <SplitPane primaryLabel="Catalog width" defaultSize={130} minSize={70} minSecondarySize={110}
      primary={<div className="host-split-body">
        {[0,1].map(id=><ToggleButton key={id} pressed={id===subject} onCommand={()=>select(id)}>Lane {id}</ToggleButton>)}
      </div>}>
      <div className="host-split-body"><label>Lane alias<Input aria-label="Lane alias" value={values[subject]}
        onCommand={c=>setValues(prev=>prev.map((old,i)=>i===subject?c.value:old))}/></label>
        <Button onCommand={()=>report("Inspected lane "+subject+" · "+(values[subject]||"unnamed"))}>Inspect lane</Button>
      </div>
    </SplitPane>
    <output aria-label="Current draft">Lane {subject} · {values[subject] || "Unnamed"}</output>
  </div>;
}
