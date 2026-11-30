import { useState } from "react";
import { atlasReferences } from "../../catalog/reference-atlas";
import type { ContainerNode, UIState } from "../../catalog/types";
import { Icon } from "../../components/Icon";
import { copyText, downloadText } from "../../lib/design-spec";
import { ReferencePicker } from "./ReferencePicker";
import { specificationMarkdown } from "./specification-markdown";
import { reviewStatuses, type ReviewStatus } from "./state-draft";
import { useStateDraft } from "./use-state-draft";

interface Props {
  node: ContainerNode;
  state: UIState;
  note: string;
  requestedReferenceId?: string;
}
const fields = [
  ["intent", "Design intent", "What should the user be able to accomplish?"],
  [
    "decision",
    "Interaction decision",
    "Describe the trigger, visible change, and where keyboard focus goes.",
  ],
  [
    "acceptance",
    "Acceptance criteria",
    "Given the starting state, when the user acts, what observable result passes review?",
  ],
] as const;

export function StateDesignEditor({
  node,
  state,
  note,
  requestedReferenceId,
}: Props) {
  const { draft, durable, update } = useStateDraft(node.id, state.id);
  const [feedback, setFeedback] = useState("");
  const markdown = specificationMarkdown(
    node,
    state,
    draft,
    atlasReferences,
    note,
  );
  async function copy() {
    const success = await copyText(markdown);
    setFeedback(
      success
        ? "Specification copied."
        : "Clipboard unavailable. Download the Markdown file below.",
    );
  }
  return (
    <section className="ds-author" aria-labelledby="ds-author-title">
      <header className="ds-field-heading">
        <div>
          <h3 id="ds-author-title">Proposed design</h3>
          <p className="ds-muted">Applies to the {state.label} state.</p>
        </div>
        <label className="ds-status">
          Review status
          <select
            value={draft.status}
            onChange={(e) => {
              setFeedback("");
              update({ type: "status", value: e.target.value as ReviewStatus });
            }}
          >
            {reviewStatuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </header>
      <div className="ds-fields">
        {fields.map(([key, label, prompt]) => (
          <label className={"ds-field ds-field-" + key} key={key}>
            <strong>{label}</strong>
            <textarea
              rows={key === "intent" ? 2 : 3}
              value={draft[key]}
              placeholder={prompt}
              onChange={(e) => {
                setFeedback("");
                update({ type: "text", field: key, value: e.target.value });
              }}
            />
          </label>
        ))}
      </div>
      <ReferencePicker
        nodeId={node.id}
        selected={draft.referenceIds}
        requestedReferenceId={requestedReferenceId}
        canUseExample={!draft.decision.trim() || !draft.acceptance.trim()}
        useExample={(reference) => {
          update({
            type: "example",
            decision: reference.decision,
            acceptance: reference.acceptance,
          });
          setFeedback("Example copied into empty proposal fields.");
        }}
        choose={(id, selected) => {
          setFeedback("");
          update({ type: "reference", id, selected });
        }}
      />
      <div className="ds-save-status">
        <Icon name={durable ? "device-desktop" : "warning"} />
        <span>
          {durable
            ? "Edits save in this browser and return the proposal to Draft."
            : "Browser storage unavailable. Download Markdown to keep this draft."}
        </span>
      </div>
      <details className="ds-markdown">
        <summary>Review Markdown</summary>
        <pre tabIndex={0} aria-label="Specification Markdown">
          {markdown}
        </pre>
      </details>
      <div className="ds-actions">
        <button
          type="button"
          className="primary-button"
          onClick={() => {
            downloadText(node.id + "." + state.id + ".spec.md", markdown);
            setFeedback("Markdown download started.");
          }}
        >
          <Icon name="cloud-download" />
          Download Markdown
        </button>
        <button type="button" className="subtle-button" onClick={copy}>
          <Icon name="copy" />
          Copy specification
        </button>
        <span role="status">{feedback}</span>
      </div>
    </section>
  );
}
