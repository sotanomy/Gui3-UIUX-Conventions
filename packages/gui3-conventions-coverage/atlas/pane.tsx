// @gui3/conventions-coverage EditorPane specimen: GOV-COV-001 rule-to-case coverage and an incremental check of a change set.
import { useMemo, useState } from "react";
import { Badge, Input } from "@gui3/primitives";
import { RULES, checkCoverage, incrementalCheck } from "../src/index.js";

export default function CoveragePane() {
  const [paths, setPaths] = useState("packages/gui3-gallery/workbench/App.tsx, packages/gui3-forms/src/NewField.tsx");
  const problems = checkCoverage();
  const result = useMemo(() => incrementalCheck(paths.split(",").map(p => p.trim()).filter(Boolean)), [paths]);
  return (
    <section className="g3wb-pane" aria-label="Convention coverage">
      <p className="g3wb-lede">{RULES.rules.length} rules · {problems.length === 0 ? "every rule has a positive and a deliberate-fault case" : problems.join("; ")}</p>
      <table className="g3wb-table">
        <thead><tr><th scope="col">Rule</th><th scope="col">Owner</th><th scope="col">Cases</th></tr></thead>
        <tbody>{RULES.rules.map(r => <tr key={r.id}><td><code>{r.id}</code> {r.title}</td><td><code>{r.owner}</code></td><td>{r.cases.map(c => <Badge key={c.id}>{c.kind}</Badge>)}</td></tr>)}</tbody>
      </table>
      <h2 className="g3wb-h2">Incremental check</h2>
      <Input aria-label="Changed paths, comma separated" value={paths} onCommand={c => setPaths(c.value)} />
      <p data-coverage-status={result.status}><Badge>{result.status}</Badge> affected: {result.affected.join(", ") || "none"}</p>
      <ul>{result.hold.map(h => <li key={h}>{h}</li>)}</ul>
    </section>
  );
}
