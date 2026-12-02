import React, { useState, useRef } from "react";
import { Icon, Readout } from "../parts";
const sections = {
  Capture: ["Signals", "Markers", "Events"],
  Design: ["Layers", "Frames", "Assets"],
};
const items: Record<string, string[]> = {
  Signals: ["CLK · 125 MHz", "READY · high"],
  Markers: ["T0 · trigger edge", "T1 · capture complete"],
  Events: ["Capture started", "Clock locked"],
  Layers: ["Silicon die", "Probe contacts"],
  Frames: ["Overview", "Detail"],
  Assets: ["Carrier plate", "Contact array"],
};
export function NestedActivity() {
  const [activity, setAct] = useState<keyof typeof sections>("Capture"),
    [indices, setIndices] = useState({ Capture: 0, Design: 0 });
  const targets = useRef<(HTMLButtonElement | null)[]>([]);
  const names = sections[activity],
    idx = indices[activity];
  function setTab(next: number, focus = false) {
    setIndices((last) => ({ ...last, [activity]: next }));
    if (focus) targets.current[next]?.focus();
  }
  return (
    <div className="cw-nested">
      <nav aria-label="Primary activities">
        {(Object.keys(sections) as (keyof typeof sections)[]).map((a) => (
          <button
            key={a}
            aria-pressed={activity === a}
            onClick={() => setAct(a)}
          >
            <Icon name={a === "Capture" ? "pulse" : "layers"} />
            {a}
          </button>
        ))}
      </nav>
      <section>
        <div role="tablist" aria-label={activity + " views"}>
          {names.map((name, i) => (
            <button
              key={name}
              id={"nested-tab-" + i}
              role="tab"
              aria-controls="nested-panel"
              aria-selected={i === idx}
              tabIndex={i === idx ? 0 : -1}
              ref={(el) => {
                targets.current[i] = el;
              }}
              onClick={() => setTab(i)}
              onKeyDown={(e) => {
                if (
                  ["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)
                ) {
                  e.preventDefault();
                  setTab(
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? names.length - 1
                        : (i +
                            (e.key === "ArrowRight" ? 1 : -1) +
                            names.length) %
                          names.length,
                    true,
                  );
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div
          id="nested-panel"
          role="tabpanel"
          aria-labelledby={"nested-tab-" + idx}
        >
          <Readout label="Active workspace">
            {activity} / {names[idx]}
          </Readout>
          <ul>
            {items[names[idx]].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
const diagnostics = [
  {
    tag: "Error",
    name: "Clock period is missing",
    file: "clock.ts",
    line: 3,
    source: "return index * period;",
  },
  {
    tag: "Warning",
    name: "Capture buffer is nearly full",
    file: "capture.ts",
    line: 8,
    source: "queue.append(block);",
  },
  {
    tag: "Info",
    name: "Trace export is ready",
    file: "export.ts",
    line: 12,
    source: "return trace.path;",
  },
];
export function Problems() {
  const [filter, setFilter] = useState("All"),
    [chosen, choose] = useState<string | null>(null);
  const visible = diagnostics.filter(
      (d) => filter === "All" || d.tag === filter,
    ),
    active = visible.find((d) => d.name === chosen);
  return (
    <div className="cw-bench-inner">
      <label>
        Severity{" "}
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            choose(null);
          }}
        >
          {["All", "Error", "Warning", "Info"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <div className="cw-diagnostics">
        {visible.map((d) => (
          <button
            key={d.file}
            aria-pressed={d === active}
            onClick={() => choose(d.name)}
          >
            <Icon
              name={
                d.tag === "Error"
                  ? "error"
                  : d.tag === "Warning"
                    ? "warning"
                    : "info"
              }
            />
            <span>{d.name}</span>
            <code>
              {d.file}:{d.line}
            </code>
          </button>
        ))}
      </div>
      <p>
        {visible.length} {visible.length === 1 ? "diagnostic" : "diagnostics"}
      </p>
      {active && (
        <Readout label={"Source · " + active.file + ":" + active.line}>
          <code>{active.source}</code>
        </Readout>
      )}
    </div>
  );
}
