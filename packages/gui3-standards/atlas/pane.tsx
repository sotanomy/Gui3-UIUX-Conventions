// @gui3/standards EditorPane specimen: the N01 workbench geometry contract and the pro-desktop review checklist.
import workbench from "../contracts/workbench.json";
import checklist from "../contracts/pro-desktop-checklist.json";

export default function StandardsPane() {
  const metrics = Object.entries(workbench.metrics as Record<string, { default: number; chromeCompact?: number; source?: string }>);
  return (
    <section className="g3wb-pane" aria-label="Standards">
      <p className="g3wb-lede">N01 workbench contract {workbench.version} · baseline {workbench.baseline} · units {workbench.units}</p>
      <table className="g3wb-table">
        <thead><tr><th scope="col">Metric</th><th scope="col">Default</th><th scope="col">Compact chrome</th><th scope="col">Source</th></tr></thead>
        <tbody>{metrics.map(([k, v]) => <tr key={k}><td><code>{k}</code></td><td>{v.default}</td><td>{v.chromeCompact ?? "—"}</td><td>{v.source ?? ""}</td></tr>)}</tbody>
      </table>
      <h2 className="g3wb-h2">{checklist.title}</h2>
      {(checklist.groups as { id: string; title: string; items: { id: string; title: string; prefer: string }[] }[]).map(g => (
        <details key={g.id} className="g3wb-details"><summary>{g.title} ({g.items.length})</summary>
          <ul>{g.items.map(i => <li key={i.id}><strong>{i.title}.</strong> {i.prefer}</li>)}</ul>
        </details>
      ))}
    </section>
  );
}
