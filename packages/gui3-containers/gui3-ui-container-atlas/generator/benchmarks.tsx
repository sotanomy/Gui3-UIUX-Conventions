import { containers } from "../src/catalog";
import {
  atlasCategories, atlasGuideUrl, atlasMatrixUrl, atlasReferences, type AtlasReference,
} from "../src/catalog/reference-atlas";

const nodes = new Map(containers.map(node => [node.id, node]));
export const referenceAnchor = (id: string) => "reference-" + id;

function ExampleLink({ reference }: { reference: AtlasReference }) {
  if (!reference.example) return null;
  const { containerId, stateId } = reference.example;
  const node = nodes.get(containerId);
  const state = node?.states.find(s => s.id === stateId);
  if (!node || !state) throw new Error("Unknown benchmark specimen: " + containerId + "/" + stateId);
  return <a href={"pages/" + containerId + "/" + stateId + ".html#design-spec"}>
    Atlas specimen · {node.title} / {state.label}
  </a>;
}

export function BenchmarkIndex() {
  return <>
    <header className="ox-intro">
      <nav className="ox-crumb" aria-label="Breadcrumb"><a href="index.html">Catalog index</a></nav>
      <h1>App benchmarks</h1>
      <p>{atlasReferences.length} applications in {atlasCategories.length} categories. Each entry pairs an observed interaction with a proposed design decision and an acceptance check.</p>
      <p>License and status follow the supplied matrix. <a href={atlasMatrixUrl}>Comparison matrix</a> · <a href={atlasGuideUrl}>Reference guide</a></p>
      <nav className="ox-jumps" aria-label="Benchmark categories">
        {atlasCategories.map((category, i) => <a href={"#category-" + (i + 1)} key={category}>{category}</a>)}
      </nav>
    </header>
    {atlasCategories.map((category, i) => <section key={category} className="ox-section" id={"category-" + (i + 1)}>
      <h2>{category}</h2>
      {atlasReferences.filter(r => r.category === category).map(r =>
        <article key={r.id} id={referenceAnchor(r.id)} className="ox-reference-entry">
          <header><h3>{r.name}</h3><span>{r.license} · {r.status}</span></header>
          <p>{r.pattern}</p>
          <dl className="ox-facts">
            <div><dt>Observed behavior</dt><dd>{r.observation}</dd></div>
            <div><dt>Proposed decision</dt><dd>{r.decision}</dd></div>
            <div><dt>Acceptance check</dt><dd>{r.acceptance}</dd></div>
          </dl>
          <div className="ox-reference-links">
            <a href={r.officialUrl}>Official reference<span className="ox-visually-hidden"> for {r.name}</span></a>
            <a href={r.matrixUrl}>Matrix row {r.sourceRow}</a>
            <ExampleLink reference={r} />
          </div>
        </article>
      )}
    </section>)}
  </>;
}
