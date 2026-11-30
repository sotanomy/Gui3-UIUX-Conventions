import { ResearchEvidence } from "../workspace-collection/ResearchEvidence";
import type { ContainerNode } from "../../catalog/types";
import { Icon } from "../../components/Icon";

interface Props {
  node: ContainerNode;
  state: string;
  onState: (id: string) => void;
  onPreview: () => void;
}

export function DocumentedBehaviorPage({ node, state, onState, onPreview }: Props) {
  const current = node.states.find((item) => item.id === state) ?? node.states[0];
  return (
    <section className="documented-behavior">
      <div className="section-heading">
        <div>
          <h2>What changes with context?</h2>
          <p>{node.purpose}</p>
        </div>
      </div>
      <div className="doc-state-buttons" role="group" aria-label="Review a documented condition">
        {node.states.map((item) => (
          <button key={item.id} aria-pressed={item.id === current.id} onClick={() => onState(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <dl className="doc-state-review">
        <div><dt><Icon name="debug-step-into" />Trigger</dt><dd>{current.trigger}</dd></div>
        <div><dt><Icon name="preview" />Visible response</dt><dd>{current.description}</dd></div>
        <div><dt><Icon name="checklist" />Specimen check</dt><dd>{current.acceptance}</dd></div>
      </dl>
      <button className="subtle-button" onClick={onPreview}><Icon name="inspect" /> Inspect this state</button>
      <ResearchEvidence app={node.app}/>
      <div className="contract-panel">
        <h3>Evidence for this container</h3>
        <div className="doc-guide-links">
          {node.sources.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
              <Icon name="link-external" />{source.title}
            </a>
          ))}
        </div>
        <p className="doc-review-note">The references describe the product workflow. The atlas supplies the state names, sample content and acceptance checks.</p>
      </div>
    </section>
  );
}
