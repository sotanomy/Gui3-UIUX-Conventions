import {useState} from "react";
import {Button, SegmentedButton} from "@gui3/primitives";
import type {CommandChoice} from "@gui3/primitives";
import {Fixture, useReceipt} from "./fixture.js";
import type {DemoProps} from "./fixture.js";

const views: readonly CommandChoice[]=[{id:0,label:"Trace"},{id:1,label:"Spectrum",disabled:true},{id:2,label:"Events"}];
const formats: readonly CommandChoice[]=[{id:0,label:"Hex"},{id:1,label:"Binary"},{id:2,label:"Decimal"}];

export function SegmentNavigation({report}: DemoProps) {
  const [view,setView]=useState<number>(0);
  const {result,record}=useReceipt("Showing Trace · ID 0",report);
  return <Fixture result={result}>
    <SegmentedButton aria-label="Analysis view" options={views} value={view} onCommand={c=>{
      setView(c.itemId);record(`Showing ${views.find(v=>v.id===c.itemId)?.label} · ID ${c.itemId}`);
    }}/>
  </Fixture>;
}

export function RtlSegments({report}: DemoProps) {
  const [format,setFormat]=useState(0);
  const {result,record}=useReceipt("Display format · Hex",report);
  return <Fixture result={result}>
    <div dir="rtl"><SegmentedButton aria-label="Value format" options={formats} value={format} onCommand={c=>{
      setFormat(c.itemId);record(`Display format · ${formats.find(f=>f.id===c.itemId)?.label}`);
    }}/></div>
  </Fixture>;
}

const channels: readonly CommandChoice[] = [{id:0,label:"Channel A"},{id:1,label:"Channel B"}];
export function RemoveActiveChoice({report}: DemoProps) {
  const [online,setOnline]=useState(true);
  const [selected,select]=useState<number|null>(1);
  const {result,record}=useReceipt("Channel B selected.",report);
  return <Fixture result={result}>
    <SegmentedButton aria-label="Capture channel" value={selected} options={online ? channels : channels.slice(0,1)}
      onCommand={c=>{select(c.itemId);record(`${channels[c.itemId].label} selected.`);}}/>
    <Button onCommand={()=>{
      if(online && selected===1) {select(null);record("Channel B disconnected. Select another channel.");}
      else {record(online?"Channel B disconnected.":"Channel B reconnected.");}
      setOnline(!online);
    }}>{online?"Disconnect channel B":"Reconnect channel B"}</Button>
  </Fixture>;
}
