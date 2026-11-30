import { ResearchEvidence } from "../ResearchEvidence";
import { findContainer } from "../../../catalog";
import { Icon } from "../../../components/Icon";
import type { OpenSpecimen } from "../../adobe-collection/collection-model";
import { ChooseTargetState, type OpenReferenceSpec } from "./ChooseTargetState";
import type { ReferenceEntry } from "./reference-route";

interface Props {
  reference: ReferenceEntry;
  onOpen: OpenSpecimen;
  onDesignSpec?: OpenReferenceSpec;
}

export function ReferenceDecision({ reference, onOpen, onDesignSpec }: Props) {
  const example = reference.example;
  const node = example ? findContainer(example.containerId) : undefined;
  const state = node?.states.find((s) => s.id === example?.stateId);
  return (
    <section className="ref-decision" aria-labelledby="reference-name">
      <header>
        <p className="ref-category">{reference.category}</p>
        <h3 id="reference-name">{reference.name}</h3>
        <div className="ref-metadata">
          <span>{reference.license}</span>
          <span>{reference.status}</span>
          <a href={reference.officialUrl} target="_blank" rel="noreferrer">
            Official source <Icon name="link-external" />
          </a>
          <a href={reference.matrixUrl} target="_blank" rel="noreferrer">
            Matrix row {reference.sourceRow} <Icon name="link-external" />
          </a>
        </div>
      </header>
      <dl className="ref-contract">
        <div>
          <dt>Observed pattern</dt>
          <dd>
            <strong>{reference.pattern}</strong>
            <p>{reference.observation}</p>
          </dd>
        </div>
        <div>
          <dt>Proposed decision</dt>
          <dd>{reference.decision}</dd>
        </div>
        <div>
          <dt>Acceptance check</dt>
          <dd>{reference.acceptance}</dd>
        </div>
      </dl>
      <details><summary>Product interaction research</summary><ResearchEvidence app={reference.id}/></details>
      {node && state ? (
        <section className="ref-example">
          <h4>Atlas specimen</h4>
          <p>
            {node.title} <span aria-hidden="true">/</span> {state.label}
          </p>
          <div className="ref-actions">
            <button
              type="button"
              className="subtle-button"
              onClick={() => onOpen(node.id, state.id)}
            >
              <Icon name="inspect" />
              Inspect state
            </button>
            {onDesignSpec && (
              <button
                type="button"
                className="primary-button"
                onClick={() => onDesignSpec(node.id, state.id, reference.id)}
              >
                <Icon name="edit" />
                Open example spec
              </button>
            )}
          </div>
          {onDesignSpec && (
            <details className="ref-other-target">
              <summary>Use in another state’s spec</summary>
              <ChooseTargetState
                referenceId={reference.id}
                onDesignSpec={onDesignSpec}
              />
            </details>
          )}
        </section>
      ) : (
        <>
          <p className="ref-coverage-note">
            Reference only. Choose a target state to use this pattern in its
            design spec.
          </p>
          {onDesignSpec && (
            <ChooseTargetState
              referenceId={reference.id}
              onDesignSpec={onDesignSpec}
            />
          )}
        </>
      )}
    </section>
  );
}
