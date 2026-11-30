import { referencesForContainer } from "../src/catalog/reference-atlas";
import type { ContainerNode, UIState } from "../src/catalog/types";
import { implementationEvidence, outgoingPaths } from "../src/pages/design-spec/reference-context";
import { referenceAnchor } from "./benchmarks";
import { benchmarkFile } from "./layout";

export function StateDesignSpec({ node, state }: { node: ContainerNode; state: UIState }) {
  const related = referencesForContainer(node.id);
  const transitions = outgoingPaths(node, state);
  const anchors = implementationEvidence(node, state);
  return <section id="design-spec" className="ox-section" aria-labelledby="state">
    <h2 id="state">Design spec</h2>
    <p>Specimen baseline for <strong>{node.title} / {state.label}</strong>.</p>
    <dl className="ox-facts">
      <div><dt>Trigger</dt><dd>{state.trigger ?? "Trigger to specify for this specimen."}</dd></div>
      <div><dt>Visible result</dt><dd>{state.description}</dd></div>
      <div><dt>Acceptance</dt><dd>{state.acceptance ?? "Acceptance check to specify for this specimen."}</dd></div>
      <div><dt>Owner</dt><dd>{node.details?.owner ?? node.title}</dd></div>
      <div><dt>Geometry</dt><dd>{node.contract.sizing}</dd></div>
      <div><dt>Keyboard</dt><dd>{node.contract.keyboard}</dd></div>
      {node.details && <div><dt>Focus restoration</dt><dd>{node.details.restoration}</dd></div>}
    </dl>
    {transitions.length > 0 && <>
      <h3>Transitions from this state</h3>
      <ul className="ox-transition-list">
        {transitions.map((t, i) => <li key={i}>
          <strong>{t.event}</strong> → <a href={t.to + ".html"}>{node.states.find(s => s.id === t.to)?.label ?? t.to}</a>
          <p>{t.effect} <small>({t.evidence})</small></p>
        </li>)}
      </ul>
    </>}
    {state.next && <p><a href={state.next + ".html"}>Next state · {node.states.find(s => s.id === state.next)?.label}</a></p>}
    {anchors.length > 0 && <div className="ox-reference-links">
      {anchors.map(a => <a href={a.url} key={a.id}>{a.symbol} · L{a.startLine}–{a.endLine}</a>)}
    </div>}
    <p><a href="#anatomy">Visible element contracts</a> · <a href="#contract">Container contract</a> · <a href="#specimen-reference">Evidence and sources</a></p>
    {related.length > 0 && <div className="ox-related-benchmarks">
      <h3>Related app benchmarks</h3>
      <p>Compare these patterns when writing a new design decision.</p>
      <ul>{related.map(r => <li key={r.id}>
        <a href={"../../" + benchmarkFile + "#" + referenceAnchor(r.id)}>{r.name}</a> · {r.pattern}
      </li>)}</ul>
    </div>}
  </section>;
}
