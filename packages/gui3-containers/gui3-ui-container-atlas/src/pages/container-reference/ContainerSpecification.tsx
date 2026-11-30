import { Icon } from "../../components/Icon";
import { SpecimenBaseline } from "../design-spec/SpecimenBaseline";
import { StateDesignEditor } from "../design-spec/StateDesignEditor";
import "../design-spec/state-design-spec.css";
import type { ContainerPageProps } from "./types";

type Props = Pick<
  ContainerPageProps,
  | "node"
  | "state"
  | "onState"
  | "onCopy"
  | "note"
  | "onNote"
  | "onAdd"
  | "requestedReferenceId"
> & { openState: () => void };

export function ContainerSpecification(p: Props) {
  const { node } = p;
  const state = node.states.find((s) => s.id === p.state) ?? node.states[0];
  return (
    <div className="state-design-spec">
      <header className="ds-page-heading">
        <div>
          <h2>State design specification</h2>
          <p>Define and review a change to {node.title}.</p>
        </div>
        <label className="ds-state">
          Specimen state
          <select
            aria-label="Specification state"
            value={state.id}
            onChange={(e) => p.onState(e.target.value)}
          >
            {node.states.map((s) => (
              <option value={s.id} key={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </header>
      <SpecimenBaseline node={node} state={state} openState={p.openState} />
      <StateDesignEditor
        key={JSON.stringify([node.id, state.id])}
        node={node}
        state={state}
        note={p.note}
        requestedReferenceId={p.requestedReferenceId}
      />
      <details className="ds-shared">
        <summary>Container-wide request and inspected element</summary>
        <div>
          <label className="ds-field" htmlFor="requested-change">
            <strong>Your requested change</strong>
            <span className="ds-muted">
              Shared across all states of {node.title}.
            </span>
            <textarea
              id="requested-change"
              rows={3}
              placeholder={`For ${node.title}, I want to…`}
              value={p.note}
              onChange={(e) => p.onNote(e.target.value)}
            />
          </label>
          <div className="ds-actions">
            <button type="button" className="subtle-button" onClick={p.onCopy}>
              <Icon name="copy" />
              Copy element design text
            </button>
            <button type="button" className="subtle-button" onClick={p.onAdd}>
              <Icon name="add" />
              Add element to brief
            </button>
          </div>
        </div>
      </details>
    </div>
  );
}
