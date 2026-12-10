import {useState} from "react";
import {Select, Tooltip} from "@gui3/primitives";
import {Readout} from "./shared.js";
import type {SceneProps} from "./shared.js";

export function FocusHint({report}: SceneProps) {
  const [fits, setFits] = useState(0);
  return <div className="ov-scene"><Tooltip triggerLabel="Fit markers"
    onCommand={() => {setFits(fits + 1); report("Fitted the view to both markers");}}>
    Fit both selection markers in the current trace view.
  </Tooltip><Readout label="Fit commands">{fits}</Readout></div>;
}
export function LiveHint({report}: SceneProps) {
  const [scope, setScope] = useState("selected");
  const [last, setLast] = useState("—");
  const label = scope === "selected" ? "the selected lane" : "all visible lanes";
  return <div className="ov-scene"><label className="ov-field">Export scope<Select aria-label="Export scope" value={scope}
    onCommand={c => setScope(c.value)}><option value="selected">Selected lane</option><option value="visible">Visible lanes</option></Select></label>
    <Tooltip triggerLabel="Export range" onCommand={() => {setLast(label); report("Exported " + label);}}>
      {"Export the marked time range for " + label + "."}</Tooltip>
    <Readout label="Last export scope">{last}</Readout></div>;
}
export function DelayedHint({report}: SceneProps) {
  const [delay, setDelay] = useState("400");
  const [token, setToken] = useState("—");
  return <div className="ov-scene"><label className="ov-field">Pointer dwell<Select aria-label="Pointer dwell"
    value={delay} onCommand={c => {setDelay(c.value); report("Pointer dwell set to " + c.value + " ms");}}>
    <option value="100">100 ms</option><option value="400">400 ms</option><option value="800">800 ms</option></Select></label>
    <Tooltip triggerLabel="Insert timestamp" openDelay={Number(delay)} closeDelay={100}
      onCommand={() => {setToken("sample.time"); report("Inserted sample.time");}}>Insert the selected sample’s timestamp.</Tooltip>
    <Readout label="Inserted field">{token}</Readout></div>;
}
