import {useState} from "react";
import {Button, HoverCard, Input} from "@gui3/primitives";
import {Readout} from "./shared.js";
import type {SceneProps} from "./shared.js";

export function BridgeScene({report}: SceneProps) {
  const [marker, setMarker] = useState("—");
  return <div className="ov-scene"><HoverCard triggerLabel="Marker M3" label="Marker preview" openDelay={160} closeDelay={150}>
    <div className="ov-pane"><strong>M3 · Capture clock</strong><span>Rising edge at sample 128</span>
      <Button onCommand={() => {setMarker("M3"); report("Pinned marker M3");}}>Pin marker</Button></div></HoverCard>
    <Readout label="Pinned marker">{marker}</Readout></div>;
}

export function InspectScene({report}: SceneProps) {
  const [selection, setSelection] = useState("—");
  return <div className="ov-scene"><HoverCard triggerLabel="Review endpoints" label="Endpoint preview"><div className="ov-pane">
    <strong>Receive path</strong>{["RX source", "RX sink"].map(endpoint => <Button key={endpoint}
      onCommand={() => {setSelection(endpoint); report("Inspected " + endpoint);}}>{endpoint}</Button>)}</div></HoverCard>
    <Readout label="Inspected endpoint">{selection}</Readout></div>;
}

export function PreserveFocus({report}: SceneProps) {
  const [note, setNote] = useState("capture");
  return <div className="ov-scene"><label className="ov-field">Marker note<Input aria-label="Marker note" value={note}
    onCommand={c => setNote(c.value)}/></label><HoverCard triggerLabel="Format reference" label="Note format" openDelay={100} closeDelay={120}>
    <div className="ov-pane"><strong>Marker note format</strong><span>Use a short label, then a sample number.</span></div></HoverCard>
    <Button onCommand={() => report("Saved marker note: " + note)}>Save note</Button>
    <Readout label="Draft note">{note}</Readout></div>;
}
