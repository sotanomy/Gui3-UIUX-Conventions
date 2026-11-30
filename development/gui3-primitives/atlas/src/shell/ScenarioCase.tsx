import { useCallback, useRef, useState } from "react";
import { Button, Select } from "@gui3/primitives";
import type { Scenario, AppReference } from "../scenario-types.js";
import type { Reviews } from "./review-store.js";
import { ReviewPanel } from "./ReviewPanel.js";

export interface Appearance {
  theme: string; density: string; width: string; direction: "ltr" | "rtl";
}
interface Props {
  scenario: Scenario; ordinal: number; total: number;
  previous?: Scenario; next?: Scenario; choose: (id: string) => void;
  origin?: AppReference; back: () => void;
  settings: Appearance; update: (change: Partial<Appearance>) => void;
  review: Reviews;
}

export function ScenarioCase({scenario,ordinal,total,previous,next,choose,origin,back,settings,update,review}: Props) {
  const [revision, setRevision] = useState(0);
  const [log, setLog] = useState<{id: number; text: string}[]>([]);
  const report = useCallback((text: string) => {
    setLog(existing => [{id:(existing[0]?.id ?? 0)+1,text},...existing].slice(0,20));
  }, []);
  const reset = () => {setRevision(value=>value+1);setLog([]);};
  const fixture = useRef<HTMLDivElement>(null);
  function environment() {
    return {
      theme: settings.theme, density: settings.density, requestedFixtureWidth: settings.width, direction: settings.direction,
      viewport: {width: window.innerWidth, height: window.innerHeight},
      actualFixtureWidth: Math.round(fixture.current?.getBoundingClientRect().width ?? 0)
    };
  }
  const Demo = scenario.Demo;
  return <section className="scenario-case" aria-label="Scenario workspace">
    {origin && <div className="origin-context"><div><strong>{origin.name}</strong> <span>{origin.family}</span></div>
      <p>{origin.transfer}</p><Button onCommand={back}>Back to Application Atlas</Button></div>}
    <header className="case-heading">
      <div><div className="case-position"><span>{scenario.group}</span><span>{ordinal} of {total}</span></div><h2>{scenario.title}</h2></div>
      <div className="step-controls">
        <Button aria-label="Previous scenario" title="Previous scenario" disabled={!previous} onCommand={()=>previous && choose(previous.id)}>←</Button>
        <Button aria-label="Next scenario" title="Next scenario" disabled={!next} onCommand={()=>next && choose(next.id)}>→</Button>
      </div>
    </header>
    <div className="case-contract"><div><h3>Try it</h3><p>{scenario.task}</p></div>
      <div><h3>Expected result</h3><p>{scenario.expected}</p></div></div>
    <section className="live-fixture" aria-label="Live scenario">
      <div className="fixture-caption"><div><h3>Live scenario</h3><span className="control-inventory">{scenario.controls.join(" · ")}</span></div>
        <Button onCommand={reset} aria-label="Reset scenario">Reset scenario</Button></div>
      <div className="fixture-settings">
        <label>Theme<Select aria-label="Theme" value={settings.theme} onCommand={c=>update({theme:c.value})}>
          <option value="light">GitHub Light</option><option value="dark">One Dark Pro</option><option value="hc-light">HC Light</option><option value="hc-dark">HC Dark</option>
        </Select></label>
        <label>Density<Select aria-label="Density" value={settings.density} onCommand={c=>update({density:c.value})}>
          <option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="touch">Touch</option>
        </Select></label>
        <label>Fixture width<Select aria-label="Fixture width" value={settings.width} onCommand={c=>update({width:c.value})}>
          <option value="auto">Fit pane</option><option value="320">320 px</option><option value="520">520 px</option>
        </Select></label>
        <label>Direction<Select aria-label="Direction" value={settings.direction} onCommand={c=>update({direction:c.value as Appearance["direction"]})}>
          <option value="ltr">Left to right</option><option value="rtl">Right to left</option>
        </Select></label>
      </div>
      <div className="fixture-stage">
        <div ref={fixture} data-testid="scenario-fixture" className="atlas-fixture" dir={settings.direction} style={{maxInlineSize:settings.width==="auto"?undefined:settings.width+"px"}}>
          <Demo key={revision} report={report}/>
        </div>
      </div>
    </section>
    <div className="case-below">
      <section className="event-log" aria-label="Event log">
        <div className="subsection-title"><h3>Event log</h3><span>{log.length} recorded</span></div>
        <div className="log-entries" role="log" aria-label="Scenario events" aria-relevant="additions">
          {!log.length&&<p className="log-empty">Awaiting an interaction.</p>}
          {log.map(entry=><div key={entry.id}><span>{String(entry.id).padStart(2,"0")}</span><p>{entry.text}</p></div>)}
        </div>
      </section>
      <ReviewPanel id={scenario.id} review={review} environment={environment}/>
    </div>
  </section>;
}
