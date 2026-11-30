import {useRef, useState} from "react";
import {Button, DropdownButton, SplitButton, ToggleButton} from "@gui3/primitives";
import type {CommandChoice} from "@gui3/primitives";
import {Fixture, useReceipt} from "./fixture.js";
import type {DemoProps} from "./fixture.js";

const exports: readonly CommandChoice[] = [{id:0,label:"CSV"},{id:1,label:"Parquet",disabled:true},{id:2,label:"JSON"}];
export function ExportMenu({report}: DemoProps) {
  const {result,record}=useReceipt("No export selected.",report);
  return <Fixture result={result}>
    <DropdownButton label="Export trace" entityId={0} items={exports}
      onCommand={c=>record(`Trace ${c.entityId} · format ${exports[c.itemId].label} · item ${c.itemId}`)}/>
    <Button onCommand={()=>record("Advanced to the next trace.")}>Next trace</Button>
  </Fixture>;
}

const signals=Array.from({length:48},(_,id)=>({id,label:`Signal ${String(id+1).padStart(2,"0")}`}));
export function LongMenu({report}: DemoProps) {
  const {result,record}=useReceipt("No signal bookmarked.",report);
  return <Fixture result={result}>
    <DropdownButton label="Bookmark signal" items={signals} onCommand={c=>record(`Bookmarked ${signals[c.itemId].label}.`)}/>
  </Fixture>;
}

const profiles=[{id:0,label:"Lab profile"},{id:1,label:"Field profile"}];
export function AvailableMenu({report}: DemoProps) {
  const [online,setOnline] = useState(false);
  const {result,record}=useReceipt("No profiles available.",report);
  return <Fixture result={result}>
    <DropdownButton label="Choose profile" items={online?profiles:[]} onCommand={c=>record(`Active profile · ${profiles[c.itemId].label}`)}/>
    <ToggleButton pressed={online} onCommand={()=>{setOnline(!online);record(online?"No profiles available.":"Two profiles available.");}}>
      Connect profile source
    </ToggleButton>
  </Fixture>;
}

const runs=[{id:0,label:"Run selection"},{id:1,label:"Run all channels"}];
export function AlternateSplit({report}: DemoProps) {
  const count=useRef(0);
  const {result,record}=useReceipt("No analysis submitted.",report);
  return <Fixture result={result}>
    <SplitButton label="Run active channel" menuLabel="More run options" entityId={0} items={runs}
      onCommand={c=>record(`${++count.current} · ${c.type==="press"?"Run active channel":runs[c.itemId].label} · trace ${c.entityId}`)}/>
  </Fixture>;
}

export function EmptySplit({report}: DemoProps) {
  const [available,setAvailable]=useState(false);
  const {result,record}=useReceipt("Default export available. No presets loaded.",report);
  return <Fixture result={result}>
    <SplitButton label="Export CSV" menuLabel="More export presets" items={available?exports:[]}
      onCommand={c=>record(c.type==="press"?"Exported default CSV.":`Exported preset ${exports[c.itemId].label}.`)}/>
    <Button onCommand={()=>{setAvailable(!available);record(available?"Presets removed.":"Presets loaded.");}}>{available?"Unload presets":"Load presets"}</Button>
  </Fixture>;
}
