// @gui3/design-governance EditorPane specimen: run the governance source rules on a snippet; presets are the
// verify:negative deliberate faults (built by concatenation so this file itself stays clean).
import { useMemo, useState } from "react";
import { Badge, Button } from "@gui3/primitives";
import { SOURCE_RULES } from "../src/rules.js";

const lt = "<";
const PRESETS: Record<string, [string, string]> = {
  "raw hex": ["Bad.css", ".x { color: #" + "ff0000; }"],
  "raw button": ["Bad.tsx", "export const X = () => " + lt + "button>Go" + lt + "/button>;"],
  "ID 0 drop": ["Bad.tsx", "if (!" + "itemId) return null;"],
  "clean": ["Good.tsx", "export const X = () => " + lt + "Button onCommand={run}>Go" + lt + "/Button>;"],
};
export default function GovernancePane() {
  const [preset, setPreset] = useState("raw hex");
  const [text, setText] = useState(PRESETS["raw hex"][1]);
  const path = `packages/gui3-demo/atlas/${PRESETS[preset][0]}`;
  const findings = useMemo(() => Object.values(SOURCE_RULES).flatMap(rule => rule(path, text)), [path, text]);
  return (
    <section className="g3wb-pane" aria-label="Design governance">
      <p className="g3wb-lede">Six layers: tokens, styles, architecture, routing, browser, debt. <code>npx gui3-govern run</code> applies them to the workspace.</p>
      <div role="toolbar" aria-label="Fault presets" className="g3wb-chips">
        {Object.keys(PRESETS).map(k => <Button key={k} className="g3wb-chip" aria-pressed={k === preset} onCommand={() => { setPreset(k); setText(PRESETS[k][1]); }}>{k}</Button>)}
      </div>
      <textarea className="gui3-field g3wb-snippet" aria-label="Source snippet" value={text} onChange={e => setText(e.currentTarget.value)} rows={3} />
      <p><Badge>{findings.length} finding(s)</Badge></p>
      <ul data-governance-findings={findings.length}>{findings.map((f, i) => <li key={i}><code>{f.rule}</code> {f.message}</li>)}</ul>
    </section>
  );
}
