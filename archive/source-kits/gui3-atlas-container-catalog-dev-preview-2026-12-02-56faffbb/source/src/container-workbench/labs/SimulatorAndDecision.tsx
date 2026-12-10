import React, { useState } from "react";
import { LabToolbar, Readout } from "../parts";
type Sim = { used: number; deferred: number; log: string[] };
const empty: Sim = { used: 0, deferred: 0, log: [] };
export function Simulator() {
  const [capacity, setCapacity] = useState(3);
  const [batch, setBatch] = useState(4);
  const [sim, setSim] = useState<Sim>(empty);
  function run() {
    setSim((last) => {
      const accepted = Math.min(batch, capacity - last.used),
        deferred = batch - accepted;
      return {
        used: last.used + accepted,
        deferred: last.deferred + deferred,
        log: [
          ...last.log,
          "Run " +
            batch +
            " requests · " +
            accepted +
            " accepted, " +
            deferred +
            " deferred",
        ].slice(-8),
      };
    });
  }
  function drain() {
    setSim((last) => ({
      ...last,
      used: 0,
      log: [...last.log, "Drained " + last.used + " slots"].slice(-8),
    }));
  }
  return (
    <>
      <LabToolbar>
        <label>
          Queue capacity{" "}
          <select
            value={capacity}
            onChange={(e) => {
              setCapacity(Number(e.target.value));
              setSim(empty);
            }}
          >
            {[1, 2, 3, 4, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Batch size{" "}
          <select
            value={batch}
            onChange={(e) => setBatch(Number(e.target.value))}
          >
            {[1, 2, 4, 6, 8].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </LabToolbar>
      <div className="cw-bench-inner">
        <div className="cw-slots" aria-label="Occupied queue slots">
          {Array.from({ length: capacity }, (_, i) => (
            <span key={i} data-used={i < sim.used}>
              {String(i + 1).padStart(2, "0")}
            </span>
          ))}
        </div>
        <div aria-live="polite">
          <Readout label="Queue">
            {sim.used} of {capacity} occupied · {sim.deferred} deferred
          </Readout>
        </div>
        <LabToolbar>
          <button className="cw-primary" onClick={run}>
            Run batch
          </button>
          <button onClick={drain} disabled={!sim.used}>
            Drain queue
          </button>
          <button onClick={() => setSim(empty)}>Reset run</button>
        </LabToolbar>
        <h4>Event log</h4>
        {sim.log.length ? (
          <ol className="cw-log">
            {sim.log.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        ) : (
          <p>Ready for the first batch.</p>
        )}
      </div>
    </>
  );
}
export function Decision() {
  const [life, setLife] = useState("Interactive"),
    [volume, setVolume] = useState("Small");
  const long = life === "Long-running",
    stream = volume === "Streaming";
  const result = long
    ? stream
      ? "Streaming worker"
      : "Background job"
    : stream
      ? "Live subscription"
      : "Inline request";
  return (
    <div className="cw-bench-inner">
      <div className="cw-form">
        <label>
          Task lifetime
          <select value={life} onChange={(e) => setLife(e.target.value)}>
            <option>Interactive</option>
            <option>Long-running</option>
          </select>
        </label>
        <label>
          Data volume
          <select value={volume} onChange={(e) => setVolume(e.target.value)}>
            <option>Small</option>
            <option>Streaming</option>
          </select>
        </label>
      </div>
      <div aria-live="polite">
        <Readout label="Recommended placement">{result}</Readout>
        <p>
          {long
            ? "The task can continue after the requesting UI yields."
            : "The view needs feedback during the current interaction."}{" "}
          {stream
            ? "Deliver successive records to the consumer."
            : "Return a bounded result."}
        </p>
      </div>
      <div className="cw-rule-grid" aria-label="Decision table">
        {[
          "Inline request",
          "Live subscription",
          "Background job",
          "Streaming worker",
        ].map((item) => (
          <span data-active={item === result} key={item}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
