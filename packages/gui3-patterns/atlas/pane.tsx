// @gui3/patterns EditorPane specimen: the eight canonical N12 patterns, each live.
import { useState, type ReactNode } from "react";
import { Button } from "@gui3/primitives";
import { CANONICAL_PATTERNS, DiffViewerShell, EmptyState, ErrorBoundary, FilterBarLayout, LogStreamViewer, MasterDetail, SettingsShell, ToastCenter, useToasts, type LogEntry } from "@gui3/patterns";

const LOG: LogEntry[] = Array.from({ length: 40 }, (_, i) => ({ id: i, time: 1733650000000 + i * 1500, level: (["trace", "info", "warning", "error"] as const)[i % 4], source: `core-${i % 3}`, text: `register 0x${(0x4000 + i * 4).toString(16)} ${i % 4 === 3 ? "timeout" : "read ok"}` }));
const SECTIONS = [{ id: 0, title: "Workbench" }, { id: 1, title: "Editor" }];
const SETTINGS = [
  { id: 0, section: 0, key: "gui3.theme", label: "Color theme", description: "GitHub Light Default, One Dark Pro or a high-contrast theme.", defaultValue: "dark" },
  { id: 1, section: 0, key: "gui3.density", label: "Density", description: "Compact or comfortable rows.", defaultValue: "compact" },
  { id: 2, section: 1, key: "gui3.tabs", label: "Editor tabs", description: "Regular 35px, compact 22px or wrapped.", defaultValue: "regular" },
];
function Boom(): ReactNode { throw new Error("Specimen failure: register read timed out"); }

export default function PatternsPane() {
  const [at, setAt] = useState(1);
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<Record<number, string>>({});
  const toasts = useToasts();
  const name = CANONICAL_PATTERNS[at];
  let body: ReactNode = null;
  if (name === "FilterBarLayout") body = <FilterBarLayout title="Registers" query={query} onQuery={setQuery} onCommand={() => {}} commands={[{ id: "refresh", label: "Refresh", glyph: "refresh" }, { id: "collapse", label: "Collapse all", glyph: "collapse-all" }]}><p>Filter: {query || "none"}</p></FilterBarLayout>;
  if (name === "MasterDetail") body = <MasterDetail />;
  if (name === "DiffViewerShell") body = <DiffViewerShell title="tokens.css" before={"--gui3-row-height: 22px;\n--gui3-tab-height: 35px;\n--gui3-control-height: 28px;"} after={"--gui3-row-height: 22px;\n--gui3-tab-height: 22px;\n--gui3-control-height: 28px;\n--gui3-toolbar-height: 40px;"} />;
  if (name === "LogStreamViewer") body = <LogStreamViewer title="Register bus" entries={LOG} />;
  if (name === "SettingsShell") body = <SettingsShell sections={SECTIONS} settings={SETTINGS} values={values} onChange={(id, value) => setValues(v => { const next = { ...v }; if (value === undefined) delete next[id]; else next[id] = value; return next; })} />;
  if (name === "EmptyState") body = <EmptyState title="No registers match" kind="no-results" actionLabel="Clear filter" onAction={() => setQuery("")}>Try another address or name.</EmptyState>;
  if (name === "ErrorBoundary") body = <ErrorBoundary region="Register inspector"><Boom /></ErrorBoundary>;
  if (name === "ToastCenter") body = <><Button onCommand={() => toasts.push("info", "Register map refreshed", "@gui3/patterns")}>Show toast</Button><Button onCommand={() => toasts.push("error", "Bus timeout at 0x4000", "core-0")}>Show error</Button><ToastCenter toasts={toasts.toasts} onDismiss={toasts.dismiss} /></>;
  return (
    <section className="g3wb-pane" aria-label="Patterns">
      <div role="toolbar" aria-label="Patterns" className="g3wb-chips">
        {CANONICAL_PATTERNS.map((p, i) => <Button key={p} className="g3wb-chip" aria-pressed={i === at} data-pattern={p} onCommand={() => setAt(i)}>{p}</Button>)}
      </div>
      <div className="g3wb-stage" data-pattern-live={name}>{body}</div>
    </section>
  );
}
