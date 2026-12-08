// The Workbench Reviewer 0.4.3 as a mountable EditorPane: geometry contract, 256-pair contrast matrix, the
// --gui3-* <-> --vscode-* token map and the reference guides, all from the reviewer's shipped data.
import { useMemo, useState } from "react";
import { Badge, Input, SegmentedButton, type ChangeCommand, type SegmentCommand } from "@gui3/primitives";
import { MODES, TOKENS, evaluateContrast, tokenValue, type Mode } from "./contrast.js";
import { GEOMETRY_CONTRACT } from "./geometry.js";
import guides from "./data/guides-data.json" with { type: "json" };

const VIEWS = ["Geometry", "Contrast", "Tokens", "Guides"] as const;
const CHOICES = VIEWS.map((label, id) => ({ id, label }));
const MODE_LABEL: Record<Mode, string> = { light: "GitHub Light Default", dark: "One Dark Pro", hcLight: "HC Light", hcDark: "HC Dark" };

export interface WorkbenchReviewerPaneProps { readonly initialView?: (typeof VIEWS)[number]; readonly mode?: Mode }

export function WorkbenchReviewerPane({ initialView = "Geometry", mode = "light" }: WorkbenchReviewerPaneProps) {
  const [view, setView] = useState<number>(VIEWS.indexOf(initialView));
  const [query, setQuery] = useState("");
  const results = useMemo(() => evaluateContrast(), []);
  const failing = results.filter(r => !r.pass).length;
  const tokens = useMemo(() => TOKENS.filter(t => !query || t.css.includes(query) || t.host.some(h => h.includes(query))), [query]);
  const docs = (guides as { documents: { id: string; title: string; group: string; sections: { id: string; label: string }[] }[] }).documents;
  return (
    <section className="gui3-reviewer" data-gui3-reviewer="0.4.3" aria-label="Workbench Reviewer">
      <div role="toolbar" aria-label="Reviewer" className="gui3-reviewer__toolbar">
        <SegmentedButton aria-label="Reviewer view" value={view} options={CHOICES} onCommand={(c: SegmentCommand) => setView(c.itemId)} />
        <Badge>{results.length} contrast pairs · {failing} below minimum</Badge>
      </div>
      {VIEWS[view] === "Geometry" ? (
        <table className="gui3-reviewer__table" aria-label="Geometry contract">
          <thead><tr><th scope="col">Region</th><th scope="col">Contract (px)</th></tr></thead>
          <tbody>{Object.entries(GEOMETRY_CONTRACT).map(([id, px]) => <tr key={id} data-metric={id}><td>{id}</td><td>{Array.isArray(px) ? px.join(" / ") : String(px)}</td></tr>)}</tbody>
        </table>
      ) : VIEWS[view] === "Contrast" ? (
        <table className="gui3-reviewer__table" aria-label="Contrast matrix">
          <thead><tr><th scope="col">Mode</th><th scope="col">Foreground</th><th scope="col">Background</th><th scope="col">Ratio</th><th scope="col">Minimum</th><th scope="col">Result</th></tr></thead>
          <tbody>{results.filter(r => r.mode === mode || mode === undefined).map((r, at) => (
            <tr key={at} data-pass={r.pass}><td>{MODE_LABEL[r.mode]}</td><td><code>{r.foreground}</code></td><td><code>{r.background}</code></td>
              <td>{r.ratio?.toFixed(2) ?? "n/a"}</td><td>{r.minimum}</td><td>{r.pass ? "Pass" : "Below minimum"}</td></tr>
          ))}</tbody>
        </table>
      ) : VIEWS[view] === "Tokens" ? (
        <>
          <Input type="search" aria-label="Filter tokens" value={query} onCommand={(c: ChangeCommand) => setQuery(c.value)} />
          <table className="gui3-reviewer__table" aria-label="Token map">
            <thead><tr><th scope="col">GUI3 token</th><th scope="col">Code-OSS host token</th>{MODES.map(m => <th key={m} scope="col">{MODE_LABEL[m]}</th>)}</tr></thead>
            <tbody>{tokens.map(t => (
              <tr key={t.name}><td><code>{t.css}</code></td><td><code>{t.host.join(", ") || "—"}</code></td>
                {MODES.map(m => <td key={m}><code>{tokenValue(t.name, m)}</code></td>)}</tr>
            ))}</tbody>
          </table>
        </>
      ) : (
        <ul className="gui3-reviewer__guides">{docs.map(d => <li key={d.id}><strong>{d.title}</strong> · {d.group} · {d.sections.length} sections</li>)}</ul>
      )}
    </section>
  );
}
