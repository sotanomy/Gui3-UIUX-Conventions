import {useEffect, useRef, useState} from "react";
import {Button, ButtonGroup, CloseButton, IconButton, ToggleButton} from "@gui3/primitives";
import {Fixture, useReceipt} from "./fixture.js";
import type {DemoProps} from "./fixture.js";

export function CaptureById({report}: DemoProps) {
  const {result, record} = useReceipt("Register 0 · no reads", report);
  const count = useRef(0);
  return <Fixture result={result}>
    <Button variant="primary" entityId={0} onCommand={c => record(`Register ${c.entityId} · reads ${++count.current}`)}>Read register</Button>
  </Fixture>;
}

export function AcknowledgeCapture({report}: DemoProps) {
  const [valid,setValid] = useState(false);
  const [pending,setPending] = useState(false);
  const [applied,setApplied] = useState(0);
  const requested = useRef(0);
  const {result,record} = useReceipt("A source must be selected.",report);
  return <Fixture result={result}>
    <ToggleButton pressed={valid} disabled={pending} onCommand={() => {
      setValid(!valid); record(valid ? "A source must be selected." : "Source selected. Capture is available.");
    }}>Use trace source</ToggleButton>
    <Button variant="primary" disabled={!valid} pending={pending} onCommand={() => {
      setPending(true); record(`Request ${++requested.current} · awaiting acknowledgement`);
    }}>Capture source</Button>
    <Button disabled={!pending} onCommand={() => {
      setPending(false); setApplied(applied+1); record(`Requests ${requested.current} · completed ${applied+1}`);
    }}>Acknowledge capture</Button>
  </Fixture>;
}

export function InspectGlyph({report}: DemoProps) {
  const {result,record} = useReceipt("Selected signal · PLL lock, ID 0", report);
  return <Fixture result={result}>
    <span>PLL lock</span>
    <IconButton icon="inspect" aria-label="Inspect PLL lock" entityId={0}
      onCommand={c=>record(`Inspector target · PLL lock, ID ${c.entityId}`)}/>
  </Fixture>;
}

export function MirroredCommands({report}: DemoProps) {
  const count = useRef(0);
  const {result,record} = useReceipt("Capture A · no inspections",report);
  function inspect() { record(`Capture A · inspections ${++count.current}`); }
  return <Fixture result={result}>
    <div className="command-subject"><span>Toolbar</span><IconButton icon="inspect" aria-label="Inspect toolbar subject" onCommand={inspect}/></div>
    <div className="command-subject"><span>Inspector</span><Button onCommand={inspect}>Inspect selected capture</Button></div>
  </Fixture>;
}

export function DismissPreview({report}: DemoProps) {
  const [open,setOpen] = useState(true);
  const opener = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const touched = useRef(false);
  const {result,record} = useReceipt("Clock preview is open.", report);
  useEffect(()=>{
    if(touched.current) (open ? close : opener).current?.focus();
  },[open]);
  return <Fixture result={result}>
    <Button ref={opener} disabled={open} onCommand={()=>{
      touched.current=true; setOpen(true); record("Clock preview is open.");
    }}>Open clock preview</Button>
    {open && <section className="command-subject" aria-label="Clock preview">
      <span>Clock preview</span>
      <CloseButton ref={close} aria-label="Close clock preview" onCommand={()=>{
        touched.current=true; setOpen(false); record("Clock preview closed.");
      }}/>
    </section>}
  </Fixture>;
}

export function CloseDuringWrite({report}: DemoProps) {
  const [writing,setWriting]=useState(true);
  const [open,setOpen]=useState(true);
  const save = useRef<HTMLButtonElement>(null);
  const {result,record}=useReceipt("Saving calibration. Close is unavailable until the write finishes.",report);
  useEffect(()=>{if(!open) save.current?.focus()},[open]);
  return <Fixture result={result}>
    <Button ref={save} disabled={open&&!writing} onCommand={()=>{
      if(!open) {setOpen(true);setWriting(true);record("Saving calibration. Close is unavailable until the write finishes.");}
      else {setWriting(false);record("Calibration saved. The draft can close.");}
    }}>{open?"Finish write":"Reopen calibration"}</Button>
    {open && <CloseButton aria-label="Close calibration draft" disabled={writing} onCommand={()=>{setOpen(false);record("Calibration draft closed.");}}/>}
  </Fixture>;
}

export function VisibilityToggle({report}: DemoProps) {
  const [shown,setShown] = useState(false);
  const {result,record} = useReceipt("Cursor overlay hidden",report);
  return <Fixture result={result}><ToggleButton pressed={shown} onCommand={()=>{
    setShown(!shown); record(shown ? "Cursor overlay hidden" : "Cursor overlay visible");
  }}>Show cursors</ToggleButton></Fixture>;
}

export function PinSelection({report}: DemoProps) {
  const [selected,setSelected] = useState(0);
  const [pinned,setPinned] = useState<number | null>(null);
  const displayed = pinned ?? selected;
  const {result,record} = useReceipt("Selected 0 · inspecting 0",report);
  return <Fixture result={result}>
    <ToggleButton pressed={pinned!==null} onCommand={()=>{
      const next = pinned===null ? selected : null; setPinned(next);
      record(`Selected ${selected} · inspecting ${next??selected}`);
    }}>Pin inspector</ToggleButton>
    <Button onCommand={()=>{const next=selected===0?1:0;setSelected(next);record(`Selected ${next} · inspecting ${pinned??next}`);}}>Next signal</Button>
    <span>Inspector subject {displayed}</span>
  </Fixture>;
}

export function NativeGroupTab({report}: DemoProps) {
  const {result,record} = useReceipt("No range selected.",report);
  return <Fixture result={result}>
    <ButtonGroup aria-label="Range navigation">
      <Button onCommand={()=>record("At previous event.")}>Previous event</Button>
      <Button disabled onCommand={()=>record("Marked event.")}>Mark event</Button>
      <Button onCommand={()=>record("At next event.")}>Next event</Button>
    </ButtonGroup>
  </Fixture>;
}

export function WrappingGroup({report}: DemoProps) {
  const [narrow,setNarrow] = useState(true);
  const {result,record}=useReceipt("Trace annotations are unchanged.",report);
  return <Fixture result={result}>
    <div className="command-subject">
      <ToggleButton pressed={narrow} onCommand={()=>{setNarrow(!narrow);record(narrow?"Expanded allocation":"Constrained allocation");}}>
        Constrain group width
      </ToggleButton>
    </div>
    <div className={narrow?"command-width-fixture":""}>
      <ButtonGroup aria-label="Annotation actions">
        <Button onCommand={()=>record("Selected interval annotated.")}>Annotate selected interval</Button>
        <Button onCommand={()=>record("Annotation table exported.")}>Export annotation table</Button>
      </ButtonGroup>
    </div>
  </Fixture>;
}
