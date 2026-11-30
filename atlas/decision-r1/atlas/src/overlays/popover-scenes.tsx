import {useState} from "react";
import {Button, Input, Popover} from "@gui3/primitives";
import {Readout} from "./shared.js";
import type {SceneProps} from "./shared.js";

export function DraftScene({report}: SceneProps) {
  const [applied, setApplied] = useState("clock");
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  return <div className="ov-scene"><Popover triggerLabel="Edit channel alias" label="Channel alias" open={open}
    onOpenChange={next => {if (next) setDraft(applied); setOpen(next);}}>
    <div className="ov-pane"><label className="ov-field">Draft alias<Input aria-label="Draft alias" value={draft}
      onCommand={c => setDraft(c.value)}/></label><Button disabled={!draft.trim()} onCommand={() => {
        setApplied(draft.trim()); setOpen(false); report("Applied alias " + draft.trim());
      }}>Apply alias</Button></div></Popover>
    <Readout label="Applied alias">{applied}</Readout></div>;
}

export function NestedScene({report}: SceneProps) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState("32–96");
  return <div className="ov-scene"><Popover triggerLabel="Display settings" label="Display settings" open={open} onOpenChange={setOpen}>
    <div className="ov-pane"><strong>Time range</strong><span>Current range: {range} samples</span>
      <Popover triggerLabel="Restore range" label="Confirm range reset"><div className="ov-pane">
        <strong>Reset to the full capture?</strong><Button onCommand={() => {
          setRange("0–256"); setOpen(false); report("Restored full capture range");
        }}>Restore full range</Button></div></Popover></div></Popover>
    <Readout label="Visible samples">{range}</Readout></div>;
}

export function ReflowScene({report}: SceneProps) {
  const [details, setDetails] = useState(false);
  const [narrow, setNarrow] = useState(false);
  return <div className="ov-scene"><div className="ov-resize-column" data-narrow={narrow}>
    <header className="ov-channel-head"><strong>Channel A</strong>{details && <div data-ov-details>
      <div>Input · Differential</div><div>Data source · Local capture</div></div>}</header>
    <div className="ov-anchor-end"><Popover triggerLabel="Channel display" label="Channel display options"><div className="ov-pane">
      <Button onCommand={() => {setDetails(!details); report(details ? "Collapsed channel metadata" : "Expanded channel metadata");}}>
        {details ? "Hide metadata" : "Show metadata"}</Button>
      <Button onCommand={() => {setNarrow(!narrow); report(narrow ? "Widened the channel column" : "Narrowed the channel column");}}>
        {narrow ? "Widen column" : "Narrow column"}</Button></div></Popover></div>
    </div><Readout label="Channel column">{narrow ? "Narrow" : "Wide"} · {details ? "Metadata visible" : "Summary"}</Readout></div>;
}
