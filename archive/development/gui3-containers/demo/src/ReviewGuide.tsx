import { useEffect, useState } from "react";
import { Button, Select } from "@gui3/primitives";
import { scenarios, scenarioFromHash } from "./scenarios.js";

export function ReviewGuide({ onAux }: { onAux: () => void }) {
  const [scenario, setScenario] = useState(scenarioFromHash);
  useEffect(() => {
    const onHash = () => setScenario(scenarioFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return <section className="review-guide" aria-label="Scenario guide">
    <div className="guide-picker">
      <label htmlFor="guide-choices">Review scenario</label>
      <Select id="guide-choices" value={scenario.id} onCommand={e => { window.location.hash = e.value; }}>
        {scenarios.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}
      </Select>
    </div>
    <div className="guide-copy"><div><b>Try</b><p>{scenario.action}</p></div><div><b>Expect</b><p>{scenario.expected}</p></div></div>
    {scenario.id === "windows" && <Button onCommand={onAux}>Open companion window</Button>}
  </section>;
}
