import { Icon } from "../../components/Icon";
import type { ContainerNode } from "../../catalog/types";
import "../../styles/source-details.css";

export function SourceTracePanel({ node }: { node: ContainerNode }) {
  const details = node.details;
  if (!details) return null;
  const anchors = details.sourceAnchors;
  const repos = [
    ...new Set(anchors.map((a) => `${a.repository}@${a.revision}`)),
  ];
  return (
    <section className="source-trace-panel">
      <div className="source-trace-banner">
        <Icon name="source-control" />
        <div>
          <h3>Read from implementation</h3>
          <p>
            {anchors.length} source locations ·{" "}
            {details.facts.filter((f) => f.evidence === "source").length}{" "}
            source-verified facts · reviewed {details.reviewedAt}
          </p>
        </div>
      </div>
      <div className="source-revision-list">
        {repos.map((item) => {
          const split = item.lastIndexOf("@");
          return (
            <div key={item}>
              <span>{item.slice(0, split)}</span>
              <code>{item.slice(split + 1)}</code>
            </div>
          );
        })}
      </div>
      <h3 className="trace-section-title">Behavior → source evidence</h3>
      <div className="source-fact-list">
        {details.facts.map((f) => (
          <div key={f.id} className="source-fact">
            <div>
              <span className={`source-fact-label ${f.evidence}`}>
                {f.evidence === "source"
                  ? "Source verified"
                  : f.evidence === "specimen"
                    ? "Atlas fixture"
                    : f.evidence}
              </span>
              <p>{f.claim}</p>
            </div>
            <div className="fact-anchor-links">
              {f.sourceIds.map((id) => {
                const a = anchors.find((a) => a.id === id);
                return a ? (
                  <a
                    key={id}
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    title={a.path}
                  >
                    <Icon name="code" />
                    {a.symbol}
                    <small>
                      L{a.startLine}–{a.endLine}
                    </small>
                    <Icon name="link-external" />
                  </a>
                ) : null;
              })}
            </div>
          </div>
        ))}
      </div>
      <h3 className="trace-section-title">Source locations</h3>
      <div className="source-anchor-list">
        {anchors.map((a) => (
          <a key={a.id} href={a.url} target="_blank" rel="noreferrer">
            <div>
              <Icon name="file-code" />
              <strong>{a.symbol}</strong>
              <span>
                L{a.startLine}–{a.endLine}
              </span>
              <Icon name="link-external" />
            </div>
            <code>{a.path}</code>
            <small>
              {a.revisionKind === "commit" ? "Pinned commit" : "Mutable branch"}{" "}
              · {a.revision.slice(0, 12)}
            </small>
          </a>
        ))}
      </div>
    </section>
  );
}
