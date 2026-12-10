import { useState, type CSSProperties } from "react";
import { Badge, Button, Skeleton } from "@gui3/primitives";
import {
  INITIAL_ASYNC_STATE,
  transitionAsyncMode,
  type AsyncViewMode,
} from "./states.js";

const THEMES = [
  ["light", "GitHub Light Default"],
  ["dark", "One Dark Pro"],
  ["hc-light", "High Contrast Light"],
  ["hc-dark", "High Contrast Dark"],
] as const;

const WIDTHS = [520, 320, 240] as const;
const MODES: readonly { id: AsyncViewMode; label: string }[] = [
  { id: "loading", label: "Loading" },
  { id: "empty", label: "Empty" },
  { id: "error", label: "Error" },
  { id: "stale", label: "Stale" },
  { id: "populated", label: "Populated" },
];

export function AsyncCaptureView() {
  const [state, setState] = useState(INITIAL_ASYNC_STATE);
  const [theme, setTheme] = useState<string>("light");
  const [paneWidth, setPaneWidth] = useState<number>(320);

  const isBusy = state.mode === "loading" || state.mode === "stale";
  const showRows = state.mode === "populated" || state.mode === "stale";
  const selectedRow =
    state.selectedEntityId !== null
      ? state.rows.find((row) => row.captureId === state.selectedEntityId) ?? null
      : null;

  function setMode(mode: AsyncViewMode) {
    setState((prev) => transitionAsyncMode(prev, mode));
  }

  function handleSelectEntity(entityId: number | undefined) {
    if (entityId === undefined) return;
    setState((prev) => ({
      ...prev,
      selectedEntityId: entityId,
      lastCommandTargetId: entityId,
    }));
  }

  return (
    <main
      className="gui3-root async-fixture-shell"
      data-gui3-theme={theme}
      data-gui3-density="compact"
      style={{ "--async-pane-width": `${paneWidth}px` } as CSSProperties}
    >
      <header className="async-fixture-header">
        <div className="async-fixture-title">
          <strong>GUI3</strong>
          <span>Trace Capture Async View ([MECH-01])</span>
        </div>
        <div className="async-fixture-controls">
          <label>
            <span>Pane width</span>
            <select
              aria-label="Allocated pane width"
              value={paneWidth}
              onChange={(e) => setPaneWidth(Number(e.target.value))}
            >
              {WIDTHS.map((w) => (
                <option key={w} value={w}>
                  {w} px
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Theme</span>
            <select
              aria-label="Async fixture theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              {THEMES.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="async-fixture-main">
        <section
          className="async-capture-pane"
          aria-label="Trace captures"
          aria-busy={isBusy}
          data-async-state={state.mode}
        >
          <div
            className="async-pane-toolbar"
            role="toolbar"
            aria-label="Async outcome controls"
          >
            {MODES.map((item) => (
              <Button
                key={item.id}
                variant={state.mode === item.id ? "primary" : "standard"}
                data-state-trigger={item.id}
                aria-pressed={state.mode === item.id}
                onCommand={() => setMode(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          {state.mode === "loading" && (
            <div
              className="async-state-banner"
              role="status"
              data-testid="async-loading-state"
            >
              <strong>Loading trace captures…</strong>
              <span>Requesting active hardware ring buffers from host adapter.</span>
              <div className="async-skeleton-list" aria-hidden="true">
                <Skeleton className="async-skeleton-item" />
                <Skeleton className="async-skeleton-item" />
                <Skeleton className="async-skeleton-item" />
              </div>
            </div>
          )}

          {state.mode === "empty" && (
            <div
              className="async-state-banner"
              role="status"
              data-testid="async-empty-state"
            >
              <strong>No trace captures recorded</strong>
              <span>Arm a trigger or load sample captures to inspect signals.</span>
              <div>
                <Button
                  variant="primary"
                  data-testid="load-sample-btn"
                  onCommand={() => setMode("populated")}
                >
                  Load sample captures
                </Button>
              </div>
            </div>
          )}

          {state.mode === "error" && (
            <div
              className="async-state-banner"
              role="alert"
              data-testid="async-error-state"
            >
              <strong>Capture load failed</strong>
              <span>{state.errorMessage}</span>
              <div>
                <Button
                  variant="primary"
                  data-testid="retry-capture-btn"
                  onCommand={() => setMode("populated")}
                >
                  Retry capture load
                </Button>
              </div>
            </div>
          )}

          {state.mode === "stale" && (
            <div
              className="async-state-banner"
              role="status"
              data-testid="async-stale-banner"
            >
              <div>
                <Badge>Revalidating</Badge>{" "}
                <strong>Refreshing capture window…</strong>
              </div>
              <span>
                Showing last usable snapshot ({state.rows.length} captures preserved) while
                revalidation completes.
              </span>
            </div>
          )}

          {showRows && (
            <ul className="async-capture-list" aria-label="Captured signal buffers">
              {state.rows.map((row) => {
                const isSelected = state.selectedEntityId === row.captureId;
                return (
                  <li
                    key={row.captureId}
                    className="async-capture-item"
                    data-entity-id={String(row.captureId)}
                    data-selected={isSelected ? "true" : "false"}
                  >
                    <div className="async-capture-meta">
                      <code>
                        #{row.captureId} · {row.signal}
                      </code>
                      <small>
                        {row.clockDomain} · {row.samples} samples · {row.status}
                      </small>
                    </div>
                    <Button
                      entityId={row.captureId}
                      pending={state.mode === "stale" && isSelected}
                      aria-label={`Inspect capture ${row.captureId} ${row.signal}`}
                      aria-pressed={isSelected}
                      onCommand={(cmd) => handleSelectEntity(cmd.entityId)}
                    >
                      Inspect
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section
          className="async-inspector-panel"
          aria-label="Selected capture details"
          data-selected-entity-id={
            state.selectedEntityId !== null ? String(state.selectedEntityId) : "none"
          }
          data-command-target-id={
            state.lastCommandTargetId !== null ? String(state.lastCommandTargetId) : "none"
          }
        >
          <h2>Capture target inspector ([MECH-03])</h2>
          <div className="async-inspector-card">
            <div>
              <strong>Outcome state:</strong>{" "}
              <Badge data-testid="outcome-badge">{state.mode}</Badge>
            </div>
            <div>
              <strong>Selected entity ID:</strong>{" "}
              <code data-testid="selected-entity-readout">
                {state.selectedEntityId !== null ? String(state.selectedEntityId) : "none"}
              </code>
            </div>
            <div>
              <strong>Last command target ID:</strong>{" "}
              <code data-testid="command-target-readout">
                {state.lastCommandTargetId !== null
                  ? String(state.lastCommandTargetId)
                  : "none"}
              </code>
            </div>
            {selectedRow ? (
              <div>
                <strong>Active buffer:</strong>{" "}
                <code>
                  {selectedRow.signal} ({selectedRow.clockDomain}, {selectedRow.samples} samples)
                </code>
              </div>
            ) : (
              <div>
                <span>No active capture selected in {state.mode} state.</span>
              </div>
            )}
          </div>
        </section>
      </div>

      <footer className="async-status-bar">
        <span>Fixture: five-state async view · @gui3/primitives + @gui3/tokens</span>
        <span>
          State: {state.mode} · Revision {state.revision}
        </span>
      </footer>
    </main>
  );
}
