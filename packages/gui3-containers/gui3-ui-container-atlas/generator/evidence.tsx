import type { ContainerNode } from "../src/catalog/types";
export function Contracts({ node }: { node: ContainerNode }) {
  return (
    <section className="ox-section" id="contract">
      <h2>Container contract</h2>
      <p>{node.purpose}</p>
      <dl className="ox-facts">
        {Object.entries(node.contract).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {node.code && (
        <details className="ox-disclosure">
          <summary>Implementation example</summary>
          <pre>{node.code}</pre>
        </details>
      )}
    </section>
  );
}
export function Sources({ node }: { node: ContainerNode }) {
  const deep = node.details;
  return (
    <section className="ox-section" id="specimen-reference">
      <h2>Evidence &amp; sources</h2>
      <p>
        {node.evidence === "curated"
          ? "Curated container pattern"
          : "Documented container pattern"}{" "}
        · Geometry and example content are authored for the atlas.
      </p>
      <ul className="ox-evidence">
        {node.sources.map((source, i) => (
          <li key={i}>
            <a href={source.url}>{source.title}</a>
            {source.note && <p>{source.note}</p>}
          </li>
        ))}
      </ul>
      {deep && (
        <details className="ox-disclosure">
          <summary>Implementation trace &amp; interaction rules</summary>
          <dl className="ox-facts">
            {Object.entries(deep)
              .filter(
                ([key, value]) =>
                  typeof value === "string" &&
                  !["kind", "sourceStatus"].includes(key),
              )
              .map(([key, value]) => (
                <div key={key}>
                  <dt>{key.replace(/([A-Z])/g, " $1")}</dt>
                  <dd>{String(value)}</dd>
                </div>
              ))}
          </dl>
          {deep.sourceAnchors.map((anchor) => (
            <p id={"source-" + anchor.id} key={anchor.id}>
              <a href={anchor.url}>{anchor.symbol}</a>{" "}
              <code>
                {anchor.path} · L{anchor.startLine}–{anchor.endLine}
              </code>
            </p>
          ))}
          {deep.facts.length > 0 && (
            <ul>
              {deep.facts.map((f) => (
                <li key={f.id}>
                  {f.claim} <small>({f.evidence})</small>
                </li>
              ))}
            </ul>
          )}
          {deep.callChain.length > 0 && (
            <ol>
              {deep.callChain.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          )}
          {deep.limitations.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </details>
      )}
    </section>
  );
}
