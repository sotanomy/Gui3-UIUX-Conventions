import {useEffect, useRef, useState} from "react";
import type {CSSProperties, RefObject} from "react";
import {IconButton, Popover, Select, ToggleButton} from "@gui3/primitives";
import type {DemoProps} from "../scenario-types.js";
import "./host-fixtures.css";


function useProfile(ref: RefObject<HTMLDivElement | null>) {
  const [profile,setProfile]=useState({"data-gui3-theme":"light","data-gui3-density":"compact"});
  useEffect(()=>{
    const root=ref.current?.closest(".gui3-root");
    if(!root)return;
    const read=()=>setProfile({"data-gui3-theme":root.getAttribute("data-gui3-theme") || "light",
      "data-gui3-density":root.getAttribute("data-gui3-density") || "compact"});
    read();
    const observer=new MutationObserver(read);
    observer.observe(root,{attributes:true,attributeFilter:["data-gui3-theme","data-gui3-density"]});
    return ()=>observer.disconnect();
  },[ref]);
  return profile;
}

export function Targets({report}: DemoProps) {
  const [density,setDensity] = useState("compact");
  const [count,setCount] = useState(0);
  const [size,setSize] = useState("");
  const button=useRef<HTMLButtonElement>(null);
  const owner=useRef<HTMLDivElement>(null);
  const profile=useProfile(owner);
  useEffect(()=>{
    const target=button.current;
    if (!target) return;
    function measure() {
      const hit=target!.getBoundingClientRect();
      const ink=target!.querySelector("svg")?.getBoundingClientRect();
      setSize(Math.round(hit.width)+" × "+Math.round(hit.height)+" px target"+(ink?" · "+Math.round(ink.width)+" px glyph":""));
    }
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(target);return ()=>observer.disconnect();
  },[density]);
  return <div ref={owner} className="host-fixture">
    <label>Target density <Select value={density} onCommand={c=>setDensity(c.value)}>
      <option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="touch">Touch</option>
    </Select></label>
    <div {...profile} className="gui3-root host-target-line" data-gui3-density={density}>
      <IconButton ref={button} icon="inspect" aria-label="Inspect hit target" onCommand={()=>{
        setCount(n=>n+1);report("Inspected once");
      }}/><output aria-label="Measured hit target">{size}</output>
    </div>
    <output aria-label="Activations">Activations · {count}</output>
  </div>;
}

function FocusRole({label}:{label:string}) {
  const sample=useRef<HTMLSpanElement>(null);
  const [value,setValue]=useState("");
  useEffect(()=>{
    const node=sample.current!;
    const read=()=>setValue(getComputedStyle(node).getPropertyValue("--gui3-focus-ring").trim());
    read();
    const owner=node.closest(".gui3-root");
    const observer=new MutationObserver(read);
    if(owner)observer.observe(owner,{attributes:true});
    return ()=>observer.disconnect();
  },[]);
  return <span ref={sample}>{label} <output aria-label={label+" focus color"}>{value}</output></span>;
}

export function ScopedPortal({report}: DemoProps) {
  const owner=useRef<HTMLDivElement>(null);
  const profile=useProfile(owner);
  const [override,setOverride] = useState(false);
  const style=override?{"--vscode-focusBorder":"#ac3f85"} as CSSProperties:undefined;
  return <div ref={owner} className="host-fixture">
    <ToggleButton pressed={override} onCommand={()=>{setOverride(v=>!v);report(override?"Restored inherited focus role":"Applied local focus role");}}>Override left focus color</ToggleButton>
    <div className="host-surface-pair">
      <div {...profile} className="gui3-root host-token-surface" style={style}>
        <FocusRole label="Left"/>
        <Popover triggerLabel="Inspect left role" label="Left surface tokens"><FocusRole label="Popup"/></Popover>
      </div>
      <div {...profile} className="gui3-root host-token-surface"><FocusRole label="Right"/></div>
    </div>
  </div>;
}
