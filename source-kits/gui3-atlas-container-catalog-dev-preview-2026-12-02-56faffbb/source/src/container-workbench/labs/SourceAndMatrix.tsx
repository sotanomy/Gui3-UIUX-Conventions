import React, { useState } from "react";
import { Icon, Readout, LabToolbar } from "../parts";
const routes = [
  ["capture.begin", "Client", "Gateway", "Request"],
  ["capture.ready", "Capture", "Gateway", "Event"],
  ["trace.samples", "Capture", "Trace store", "Stream"],
  ["trace.index", "Trace store", "Inspector", "Request"],
  ["clock.status", "Monitor", "Gateway", "Event"],
];
export function Matrix() {
  const [filter, setFilter] = useState(""),
    [descending, sort] = useState(false),
    [chosen, choose] = useState("capture.begin");
  const visible = routes
    .filter((row) => row.join(" ").toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => (descending ? -1 : 1) * a[0].localeCompare(b[0]));
  const current = visible.find((r) => r[0] === chosen) ?? visible[0];
  return (
    <div className="cw-bench-inner">
      <LabToolbar>
        <label>
          Filter routes{" "}
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            type="search"
            placeholder="Endpoint or participant"
          />
        </label>
      </LabToolbar>
      <div className="cw-table-scroll">
        <table className="cw-table">
          <thead>
            <tr>
              <th aria-sort={descending ? "descending" : "ascending"}>
                <button onClick={() => sort(!descending)}>
                  Endpoint {descending ? "↓" : "↑"}
                </button>
              </th>
              <th>Producer</th>
              <th>Consumer</th>
              <th>Mode</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r[0]} data-active={r === current}>
                <td>
                  <button onClick={() => choose(r[0])}>{r[0]}</button>
                </td>
                {r.slice(1).map((x) => (
                  <td key={x}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {current ? (
        <Readout label={"Selected endpoint · " + visible.length + " routes"}>
          {current[0]} · {current[1]} → {current[2]} · {current[3]}
        </Readout>
      ) : (
        <p role="status">No matching routes.</p>
      )}
    </div>
  );
}
const files: Record<string, string[]> = {
  "workspace.ts": [
    "export const workspace = {",
    "  capture: 'Capture',",
    "  design: 'Design',",
    "};",
  ],
  "decode.ts": [
    "type Sample = { tick: number };",
    "export function decode(ticks: number[]) {",
    "  return ticks.map(tick => ({ tick }));",
    "}",
  ],
  "clock.ts": [
    "export const period = 8;",
    "export function timestamp(index: number) {",
    "  return index * period;",
    "}",
  ],
};
export function SourceBrowser() {
  const [open, toggle] = useState(false),
    [file, setFile] = useState("workspace.ts"),
    [line, setLine] = useState(1);
  function select(name: string) {
    setFile(name);
    setLine(1);
  }
  const fileButton = (name: string) => (
    <button
      key={name}
      aria-pressed={file === name}
      onClick={() => select(name)}
    >
      <Icon name="file-code" />
      {name}
    </button>
  );
  return (
    <>
      <div className="cw-source">
        <nav aria-label="Source files">
          {fileButton("workspace.ts")}
          <button aria-expanded={open} onClick={() => toggle(!open)}>
            <Icon name={open ? "chevron-down" : "chevron-right"} /> Capture
          </button>
          {open && (
            <div>
              {fileButton("decode.ts")}
              {fileButton("clock.ts")}
            </div>
          )}
        </nav>
        <section aria-label="Code viewer">
          <strong>{file}</strong>
          {files[file].map((text, i) => (
            <button
              key={i}
              aria-pressed={i + 1 === line}
              onClick={() => setLine(i + 1)}
              aria-label={"Line " + (i + 1) + ", " + text}
            >
              <small>{i + 1}</small>
              <code>{text}</code>
            </button>
          ))}
        </section>
      </div>
      <Readout label="Location">
        {file} · line {line}
      </Readout>
    </>
  );
}
