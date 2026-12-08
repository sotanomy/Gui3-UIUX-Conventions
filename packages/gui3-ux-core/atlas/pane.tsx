// @gui3/ux-core EditorPane specimen: BasePressable command semantics and the workbench icon name table (ID 0 included).
import { useState } from "react";
import { BasePressable, Icon, iconNameById } from "@gui3/ux-core";
import { workbenchPaths } from "../src/icon-data/workbench-paths.js";

export default function UxCorePane() {
  const [log, setLog] = useState<string[]>([]);
  const names = Object.keys(workbenchPaths).slice(0, 48).map((n, i) => [i, n] as const);
  const zero = iconNameById(0);
  return (
    <section className="g3wb-pane" aria-label="UX core">
      <p className="g3wb-lede">Headless host adapters below N06: a native-button pressable that emits typed commands, the icon bridge and DOM helpers.</p>
      <div className="g3wb-row">
        {[0, 1, 2].map(entityId => (
          <BasePressable key={entityId} className="gui3-button" entityId={entityId} onCommand={c => setLog(l => [JSON.stringify(c), ...l].slice(0, 5))}>Press entity {entityId}</BasePressable>
        ))}
      </div>
      <ol className="g3wb-log" aria-label="Commands" aria-live="polite">{log.map((l, i) => <li key={i}><code>{l}</code></li>)}</ol>
      <p>Atlas icon ID 0 resolves to <code>{String(zero)}</code>; IDs are numbers and 0 is valid. Workbench vectors:</p>
      <ul className="g3wb-names">{names.map(([i, n]) => <li key={n}><Icon name={n as never} /> {n}</li>)}</ul>
    </section>
  );
}
