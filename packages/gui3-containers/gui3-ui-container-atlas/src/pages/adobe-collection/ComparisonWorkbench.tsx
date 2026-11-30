import { shareableWorkbenchUrl } from "../../lib/release-files";
import { useState, type ReactNode } from "react";
import { Icon } from "../../components/Icon";
import { ContainerSpecimen } from "../../components/specimens/ContainerSpecimen";
import { comparisonHash } from "./comparison-route";
import { copyText } from "../../lib/design-spec";
import { ProductMark } from "./ProductMark";
import {
  comparisonGroups,
  comparisonContainerCount,
  applicationFor,
  resolveExample,
  studies,
  evidenceLink,
  type Pair,
  type Example,
  type OpenSpecimen,
  type Study,
} from "./collection-model";

function SelectControl({
  label,
  value,
  children,
  onChange,
}: {
  label: string;
  value: string;
  children: ReactNode;
  onChange: (value: string) => void;
}) {
  return (
    <span className="ac-select">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
      <Icon name="chevron-down" />
    </span>
  );
}

function ComparisonPane({
  side,
  example,
  onChange,
  onOpen,
}: {
  side: "Left" | "Right";
  example: Example;
  onChange: (example: Example) => void;
  onOpen: OpenSpecimen;
}) {
  const selection = resolveExample(example);
  if (!selection) return null;
  const { node, state } = selection;
  const evidence = evidenceLink(node, state.id);
  return (
    <article
      className="ac-compare-pane"
      aria-label={`${side} comparison specimen`}
    >
      <div className="ac-compare-heading">
        <ProductMark product={node.app} />
        <strong>{applicationFor(node.app)?.shortName ?? node.app}</strong>
        {evidence.url && (
          <a className="ac-evidence" href={evidence.url} target="_blank" rel="noreferrer">
            {evidence.label}
            <Icon name="link-external" />
          </a>
        )}
      </div>
      <div className="ac-comparison-controls">
        <label>
          <span>Container</span>
          <SelectControl
            value={node.id}
            label={`${side} comparison container`}
            onChange={(nodeId) => onChange({ nodeId })}
          >
            {comparisonGroups.map(({ app, nodes }) => (
              <optgroup key={app.id} label={app.shortName}>
                {nodes.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
              </optgroup>
            ))}
          </SelectControl>
        </label>
        <label>
          <span>State</span>
          <SelectControl
            value={state.id}
            label={`${side} specimen state`}
            onChange={(stateId) => onChange({ nodeId: node.id, stateId })}
          >
            {node.states.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </SelectControl>
        </label>
      </div>
      <figure className="ac-current-specimen">
        <div className="ac-comparison-surface" aria-hidden="true" inert>
          <ContainerSpecimen key={node.id + "/" + state.id} node={node} state={state.id} inspect={false} staticExport />
        </div>
        <figcaption>
          <strong>{state.label}</strong>
          <span>{state.description}</span>
        </figcaption>
      </figure>
      {state.trigger && (
        <dl className="ac-compare-facts">
          <dt>Trigger</dt>
          <dd>{state.trigger}</dd>
        </dl>
      )}
      <div className="ac-compare-footer">
        <button
          className="subtle-button"
          aria-label={`Inspect ${node.title}, ${state.label}`}
          onClick={() => onOpen(node.id, state.id)}
        >
          <Icon name="inspect" />
          Inspect state
        </button>
        <span>{node.elements.length} elements</span>
      </div>
    </article>
  );
}

export function ComparisonWorkbench({
  pair,
  onPair,
  onStudy,
  onOpen,
  collection = "adobe",
  presets = studies,
}: {
  collection?: "adobe" | "workspaces";
  presets?: Study[];
  pair: Pair;
  onPair: (pair: Pair) => void;
  onStudy: (study: Study) => void;
  onOpen: OpenSpecimen;
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const left = resolveExample(pair[0]);
  const right = resolveExample(pair[1]);
  const sameState = left && right && left.node.id === right.node.id && left.state.id === right.state.id;
  const active = presets.find(
    (s) =>
      s.left.nodeId === pair[0].nodeId && s.right.nodeId === pair[1].nodeId &&
      s.left.stateId === pair[0].stateId && s.right.stateId === pair[1].stateId,
  );
  async function copyComparison() {
    const entries = pair
      .map((item) => {
        const selection = resolveExample(item);
        if (!selection) return "";
        const { node, state } = selection;
        const evidence = evidenceLink(node, state.id);
        return [
          `## ${applicationFor(node.app)?.shortName ?? node.app} · ${node.title}`,
          `State: ${state.label}`,
          ...(state.trigger ? [`Trigger: ${state.trigger}`] : []),
          `Visible change: ${state.description}`,
          ...(state.acceptance ? [`Acceptance: ${state.acceptance}`] : []),
          ...(evidence.url ? [`${evidence.label}: ${evidence.url}`] : []),
          ...(!node.details
            ? node.sources
                .filter((source) => source.url !== evidence.url)
                .map((source) => [`${source.title}: ${source.url}`, source.note].filter(Boolean).join("\n"))
            : []),
          `Inspect: ${shareableWorkbenchUrl()}#${new URLSearchParams({ container: node.id, state: state.id, tab: "preview" })}`,
        ].join("\n");
      })
      .join("\n\n");
    const link = shareableWorkbenchUrl() + comparisonHash(pair,collection);
    setCopyStatus(
      (await copyText(`# UI state comparison\n\nOpen both states: ${link}\n\n${entries}`))
        ? "Comparison copied."
        : "Clipboard is unavailable here.",
    );
  }
  function changeAt(index: number, example: Example) {
    const next: Pair = [pair[0], pair[1]];
    next[index] = example;
    setCopyStatus("");
    onPair(next);
  }
  return (
    <section className="ac-comparison" aria-labelledby={`compare-title-${collection}`}>
      <div className="ac-compare-title-row">
        <div>
          <h2 id={`compare-title-${collection}`}>Compare states</h2>
          <p>
            Choose from {comparisonContainerCount} containers across{" "}
            {comparisonGroups.length} collections. Set each state independently.
          </p>
        </div>
        <button className="subtle-button" onClick={copyComparison}>
          <Icon name="copy" />
          Copy comparison
        </button>
      </div>
      <div className="ac-presets" role="group" aria-label="Comparison studies">
        {presets
          .filter((s) => resolveExample(s.left) && resolveExample(s.right))
          .map((s) => (
            <button
              key={s.id}
              aria-pressed={active?.id === s.id}
              onClick={() => {
                setCopyStatus("");
                onStudy(s);
              }}
            >
              {s.title}
            </button>
          ))}
      </div>
      {copyStatus && (
        <div className="ac-copy-status" role="status">
          {copyStatus}
        </div>
      )}
      {sameState && (
        <p className="ac-identical-states" role="status">
          <Icon name="info" />
          Both panes show {left.node.title} in the {left.state.label} state.
        </p>
      )}
      <div className="ac-compare-grid">
        <ComparisonPane
          side="Left"
          example={pair[0]}
          onChange={(example) => changeAt(0, example)}
          onOpen={onOpen}
        />
        <ComparisonPane
          side="Right"
          example={pair[1]}
          onChange={(example) => changeAt(1, example)}
          onOpen={onOpen}
        />
      </div>
    </section>
  );
}
