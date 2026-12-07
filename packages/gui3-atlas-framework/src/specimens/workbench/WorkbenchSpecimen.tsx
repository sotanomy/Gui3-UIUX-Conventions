// Copyable live frame for one Workbench specimen. It renders the specimen's source tab and its live slot with the
// compact Code-OSS geometry and `--vscode-*` tokens from the specimen record. The live component itself is supplied
// by the host (the public export named in `exportName`), so this file depends on React only.
import { useRef, useState, type ReactNode } from "react";

export interface WorkbenchSpecimenRecord {
  id: string;
  title: string;
  package: string;
  exportName: string;
  version: string;
  region: string;
  tsx: string;
  codicons: readonly string[];
  geometry: Readonly<Record<string, number>>;
  tokens: readonly string[];
  states: ReadonlyArray<{ id: string; action: string; expected: string }>;
}

export interface WorkbenchSpecimenProps {
  specimen: WorkbenchSpecimenRecord;
  state: string;
  children: ReactNode;
  onStateChange?: (state: string) => void;
}

export function WorkbenchSpecimen({ specimen, state, children, onStateChange }: WorkbenchSpecimenProps) {
  const [tab, setTab] = useState<"live" | "source">("live");
  const sourceTab = useRef<HTMLButtonElement>(null);
  const current = specimen.states.find(item => item.id === state) ?? specimen.states[0];
  return (
    <section className="g3-specimen" data-specimen={specimen.id} data-state={current.id} data-region={specimen.region}
      aria-label={`${specimen.title} specimen`}
      style={{ fontSize: 13, lineHeight: "22px", color: "var(--vscode-foreground)", background: "var(--vscode-editor-background)" }}>
      <header className="g3-specimen-header">
        <span className={`codicon codicon-${specimen.codicons[0]}`} aria-hidden="true" />
        <h2>{specimen.title}</h2>
        <code>{specimen.package}@{specimen.version} · {specimen.exportName}</code>
      </header>
      <div role="tablist" aria-label="Specimen view">
        <button role="tab" aria-selected={tab === "live"} onClick={() => setTab("live")}>Live</button>
        <button role="tab" aria-selected={tab === "source"} ref={sourceTab} onClick={() => setTab("source")}>Source</button>
      </div>
      {/* The live slot stays mounted while the source tab is shown, so interaction state survives a tab switch. */}
      <div role="tabpanel" hidden={tab !== "live"} data-part="specimen-live">{children}</div>
      <pre role="tabpanel" hidden={tab !== "source"} data-part="specimen-source" tabIndex={0}><code>{specimen.tsx}</code></pre>
      <ol aria-label="States">
        {specimen.states.map(item => (
          <li key={item.id}>
            <button aria-current={item.id === current.id ? "step" : undefined} onClick={() => onStateChange?.(item.id)}>{item.id}</button>
            <span>{item.action}: {item.expected}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
