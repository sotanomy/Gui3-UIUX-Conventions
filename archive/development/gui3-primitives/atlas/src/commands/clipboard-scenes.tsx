import {useRef, useState} from "react";
import {Button, CopyButton, ToggleButton} from "@gui3/primitives";
import {Fixture, useReceipt} from "./fixture.js";
import type {DemoProps} from "./fixture.js";

export function CopyExactValue({report}: DemoProps) {
  const [empty,setEmpty] = useState(false);
  const written = useRef("");
  const {result,record} = useReceipt("Test clipboard is empty.",report);
  return <Fixture result={result}>
    <ToggleButton pressed={empty} onCommand={()=>{setEmpty(!empty);record(empty ? "Source value · 0" : "Source value · empty string");}}>Use empty string</ToggleButton>
    <CopyButton aria-label="Copy register value" text={empty ? "" : "0"} entityId={0}
      writeText={async value=>{written.current=value;}} onCommand={c=>{
        if(c.type==="copied") record(`Register ${c.entityId} · test clipboard ${JSON.stringify(written.current)}`);
      }}>Copy register value</CopyButton>
  </Fixture>;
}

export function RetryCopy({report}: DemoProps) {
  const [permitted,setPermitted]=useState(false);
  const {result,record}=useReceipt("Test clipboard access is denied.",report);
  return <Fixture result={result}>
    <CopyButton aria-label="Copy trace name" text="capture-A" writeText={async()=>{
      if(!permitted) throw Error("Access denied");
    }} onCommand={c=>record(c.type==="copyError" ? "Copy failed. Allow the test clipboard, then retry." : "Copied capture-A.")}>
      Copy trace name
    </CopyButton>
    <ToggleButton pressed={permitted} onCommand={()=>{setPermitted(!permitted);record(permitted?"Test clipboard access is denied.":"Test clipboard access granted.");}}>
      Allow test clipboard
    </ToggleButton>
  </Fixture>;
}

export function SingleFlightCopy({report}: DemoProps) {
  const resolver=useRef<(()=>void)|null>(null);
  const [waiting,setWaiting]=useState(false);
  const started=useRef(0);
  const completed=useRef(0);
  const {result,record}=useReceipt("Writes started 0 · completed 0",report);
  function write() {
    started.current++;setWaiting(true);
    record(`Writes started ${started.current} · completed ${completed.current}`);
    return new Promise<void>(resolve=>{resolver.current=resolve;});
  }
  return <Fixture result={result}>
    <CopyButton aria-label="Copy payload" text="trace.payload" writeText={write} onCommand={c=>{
      if(c.type==="copied") {completed.current++;setWaiting(false);record(`Writes started ${started.current} · completed ${completed.current}`);}
    }}>Copy payload</CopyButton>
    <Button disabled={!waiting} onCommand={()=>{resolver.current?.();resolver.current=null;}}>Complete clipboard write</Button>
  </Fixture>;
}
