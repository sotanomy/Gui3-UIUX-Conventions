import type { ContainerNode, UIState } from "../../catalog/types";
import { StateFixturePreview } from "./StateFixturePreview";
import { Icon } from "../../components/Icon";
import { implementationEvidence, outgoingPaths } from "./reference-context";

interface Props {
  node: ContainerNode;
  state: UIState;
  openState: () => void;
}
export function SpecimenBaseline({ node, state, openState }: Props) {
  const paths = outgoingPaths(node, state);
  const anchors = implementationEvidence(node, state);
  return (
    <section className="ds-baseline" aria-labelledby="ds-baseline-title">
      <header>
        <h3 id="ds-baseline-title">Current specimen</h3>
        <button type="button" className="subtle-button" onClick={openState}>
          <Icon name="open-preview" />
          View state
        </button>
      </header>
      <p>{state.description}</p>
      {(state.trigger || state.acceptance) && (
        <dl className="ds-evidence-list">
          {state.trigger && (
            <div>
              <dt>Trigger</dt>
              <dd>{state.trigger}</dd>
            </div>
          )}
          {state.acceptance && (
            <div>
              <dt>Expected result</dt>
              <dd>{state.acceptance}</dd>
            </div>
          )}
        </dl>
      )}
      <StateFixturePreview node={node} state={state} />
      <details>
        <summary>Container contract and sources</summary>
        <p>{node.purpose}</p>
        <dl className="ds-evidence-list ds-contract">
          {Object.entries(node.contract).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {paths.length > 0 && (
          <>
            <h4>Outgoing transitions</h4>
            <ul>
              {paths.map((p, i) => (
                <li key={i}>
                  {p.event} →{" "}
                  {node.states.find((s) => s.id === p.to)?.label ?? p.to}.{" "}
                  {p.effect} <small>({p.evidence})</small>
                </li>
              ))}
            </ul>
          </>
        )}
        {node.tokens.length > 0 && (
          <>
            <h4>Theme tokens</h4>
            <div className="ds-tokens">
              {node.tokens.map((t) => (
                <code key={t}>{t}</code>
              ))}
            </div>
          </>
        )}
        {node.code && (
          <>
            <h4>Host contribution contract</h4>
            <pre>
              <code>{node.code}</code>
            </pre>
          </>
        )}
        {node.sources.length > 0 && (
          <>
            <h4>Container sources</h4>
            <ul>
              {node.sources.map((s, i) => (
                <li key={i}>
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        {anchors.length > 0 && (
          <>
            <h4>Sources for outgoing transitions</h4>
            <ul>
              {anchors.map((a) => (
                <li key={a.id}>
                  <a href={a.url} target="_blank" rel="noreferrer">
                    {a.path} L{a.startLine}–{a.endLine}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </details>
    </section>
  );
}
