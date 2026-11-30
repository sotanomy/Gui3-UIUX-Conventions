import type { ContainerNode } from "../../catalog/types";
import { Icon } from "../../components/Icon";
import { StateTransitionMap } from "./StateTransitionMap";
import "../../styles/source-details.css";

export function InteractionContractPage({
  node,
  state,
  onState,
  onPreview,
}: {
  node: ContainerNode;
  state: string;
  onState: (id: string) => void;
  onPreview: () => void;
}) {
  const detail = node.details;
  if (!detail) return null;
  const rules = [
    ["Owner", detail.owner],
    ["Activation", detail.activation],
    ["Anchor", detail.anchor],
    ["Position & collision", `${detail.positioning} ${detail.collision}`],
    ["Pointer travel", detail.pointerTravel],
    ["Dismissal", detail.dismissal],
    ["Focus", detail.focus],
    ["Focus return", detail.restoration],
    ["Layering", detail.layering],
    ["Scroll", detail.scroll],
    ["Timing", detail.timing],
  ];
  return (
    <section className="interaction-contract-page">
      <div className="section-heading">
        <div>
          <h2>Interaction contract</h2>
          <p>
            Behavior traced through the implementation and separated from this
            atlas fixture.
          </p>
        </div>
        <span className="trace-level">
          <Icon name="code" />
          {detail.sourceStatus === "source-traced"
            ? "Source traced"
            : detail.sourceStatus === "documentation-only"
              ? "Documentation"
              : "Curated fixture"}
        </span>
      </div>
      <div className="source-owner-chain">
        <span>OWNERSHIP PATH</span>
        <div>
          {detail.callChain.map((part, i) => (
            <span key={part + i}>
              {i > 0 && <Icon name="chevron-right" />}
              <code>{part}</code>
            </span>
          ))}
        </div>
      </div>
      <StateTransitionMap node={node} state={state} onState={onState} />
      <div className="state-ui-review">
        <span>
          <strong>
            {node.states.find((item) => item.id === state)?.label}
          </strong>{" "}
          selected for review
        </span>
        <button className="subtle-button" onClick={onPreview}>
          <Icon name="preview" />
          Review state UI
        </button>
      </div>
      <div className="interaction-rule-table">
        {rules.map(([label, value]) => (
          <div key={label}>
            <h3>{label}</h3>
            <p>{value}</p>
          </div>
        ))}
      </div>
      {detail.limitations.length > 0 && (
        <div className="source-scope-note">
          <Icon name="info" />
          <div>
            <h3>Implementation boundaries</h3>
            <ul>
              {detail.limitations.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
