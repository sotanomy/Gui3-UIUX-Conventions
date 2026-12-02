import React, { useState } from "react";
import { Icon, LabToolbar, Readout } from "../parts";

const nodes = [
  {
    name: "Remote clients",
    icon: "remote",
    type: "Request producer",
    links: [1],
    track: "Client → Gateway",
  },
  {
    name: "Gateway",
    icon: "server",
    type: "Request router",
    links: [0, 2, 3],
    track: "Gateway → Capture / Storage",
  },
  {
    name: "Capture",
    icon: "pulse",
    type: "Acquisition worker",
    links: [1, 3],
    track: "Capture → Storage",
  },
  {
    name: "Storage",
    icon: "database",
    type: "Capture archive",
    links: [1, 2],
    track: "Storage ← Capture",
  },
];
export function Topology() {
  const [current, select] = useState(1);
  const [pin, setPin] = useState<number | null>(null);
  const node = nodes[current];
  return (
    <>
      <div className="cw-map" aria-label="Topology canvas">
        <div className="cw-wires" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        {nodes.map((n, i) => (
          <button
            key={n.name}
            aria-pressed={i === current}
            className={"cw-node node-" + i}
            onClick={() => select(i)}
          >
            <Icon name={n.icon} />
            {n.name}
          </button>
        ))}
      </div>
      <section className="cw-lab-detail">
        <Readout label="Selected node">
          {node.name} · {node.type}
        </Readout>
        <div className="cw-inline">
          Connected to{" "}
          {node.links.map((i) => (
            <button className="cw-outline" key={i} onClick={() => select(i)}>
              {nodes[i].name}
            </button>
          ))}
        </div>
        <LabToolbar>
          <button onClick={() => setPin(current)}>
            <Icon name="pin" /> Pin node
          </button>
          {pin !== null && (
            <button onClick={() => setPin(null)}>Clear pin</button>
          )}
        </LabToolbar>
        {pin !== null && (
          <Readout label="Pinned comparison">
            {nodes[pin].name} · {nodes[pin].track}
          </Readout>
        )}
      </section>
    </>
  );
}
const parties = ["Client", "Gateway", "Capture", "Store"];
const messages = [
  [0, 1, "Request capture", "Capture request accepted"],
  [1, 2, "Dispatch job", "Worker receives capture ID"],
  [2, 3, "Write samples", "Sample block written"],
  [3, 2, "Acknowledge block", "Write acknowledgment received"],
  [2, 1, "Report ready", "Capture metadata available"],
  [1, 0, "Return result", "Client receives capture handle"],
] as const;
export function Sequence() {
  const [step, set] = useState(0);
  const advance = (n: number) =>
    set(Math.max(0, Math.min(messages.length - 1, n)));
  return (
    <div
      className="cw-sequence"
      tabIndex={0}
      aria-label="Message sequence"
      onKeyDown={(e) => {
        if (["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) {
          e.preventDefault();
          advance(
            e.key === "Home" ? 0 : step + (e.key === "ArrowRight" ? 1 : -1),
          );
        }
      }}
    >
      <LabToolbar>
        <button onClick={() => advance(step - 1)} disabled={!step}>
          <Icon name="chevron-left" /> Previous
        </button>
        <button
          onClick={() => advance(step + 1)}
          disabled={step === messages.length - 1}
        >
          Next step <Icon name="chevron-right" />
        </button>
        <button onClick={() => set(0)}>Reset trace</button>
      </LabToolbar>
      <div className="cw-lanes">
        <div className="cw-lane-names">
          {parties.map((p) => (
            <span key={p}>{p}</span>
          ))}
        </div>
        {messages.map(([a, b, label], i) => (
          <button
            key={label}
            className="cw-message"
            aria-pressed={i === step}
            onClick={() => set(i)}
          >
            <span className="cw-message-name">
              {i + 1}. {label}
            </span>
            <span
              aria-hidden="true"
              className={"cw-arrow " + (a > b ? "cw-reverse" : "")}
              style={{
                left: 12.5 + Math.min(a, b) * 25 + "%",
                width: Math.abs(a - b) * 25 + "%",
              }}
            />
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <Readout label={"Step " + (step + 1) + " / " + messages.length}>
          {parties[messages[step][0]]} → {parties[messages[step][1]]} ·{" "}
          {messages[step][3]}
        </Readout>
      </div>
    </div>
  );
}
