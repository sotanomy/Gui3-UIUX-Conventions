import { Icon } from "../components/Icon";
import type { ContainerNode, ElementSpec } from "../catalog/types";
import "../styles/inspector.css";

interface ElementInspectorProps {
  node: ContainerNode;
  specimen: ContainerNode;
  state: string;
  element: ElementSpec | null;
  pinned: boolean;
  onUnpin: () => void;
  onPin: () => void;
  onAdd: () => void;
  onCopy: () => void;
  onClose?: () => void;
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="inspector-detail">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function ElementInspector({
  node,
  specimen,
  state,
  element,
  pinned,
  onUnpin,
  onPin,
  onAdd,
  onCopy,
  onClose,
}: ElementInspectorProps) {
  const observedState = specimen.states.find(item => item.id === state);
  const tokens = [...new Set([...(element?.tokens ?? []), ...node.tokens])];
  return (
    <aside className="element-inspector" aria-label="Element inspector">
      <div className="inspector-heading">
        <span>ELEMENT INSPECTOR</span>
        <div className="inspector-heading-actions">
          {onClose && (
            <button
              className="inspector-icon-button inspector-mobile-close"
              aria-label="Close element inspector"
              onClick={onClose}
            >
              <Icon name="close" />
            </button>
          )}
          <button
            className={`inspector-icon-button ${pinned ? "is-pinned" : ""}`}
            aria-label={
              pinned ? "Unpin inspected element" : "Pin inspected element"
            }
            title={pinned ? "Unpin inspected element" : "Pin inspected element"}
            aria-pressed={pinned}
            disabled={!element}
            onClick={pinned ? onUnpin : onPin}
          >
            <Icon name="pinned" />
          </button>
        </div>
      </div>
      <div className={`inspector-mode ${pinned ? "pinned" : ""}`}>
        <Icon name={pinned ? "pinned" : "inspect"} />
        <span>{pinned ? "Selection pinned" : "Live inspection"}</span>
        <span className="inspector-mode-key">
          {pinned ? "PINNED" : "HOVER · FOCUS · CLICK"}
        </span>
      </div>
      {!element ? (
        <div className="inspector-empty">
          <div className="inspector-empty-icon">
            <Icon name="inspect" />
          </div>
          <h3>Look closer.</h3>
          <p>
            Hover or focus an element in the specimen to reveal its design
            contract. Click to pin it here.
          </p>
          <div className="inspector-empty-guide">
            <Icon name="symbol-namespace" />
            <span>Placement & dimensions</span>
            <Icon name="debug-step-over" />
            <span>Behavior & keyboard</span>
            <Icon name="code" />
            <span>Tokens & implementation</span>
          </div>
        </div>
      ) : (
        <>
          <div className="inspector-scroll">
            <div className="inspector-element-intro">
              <div className="inspector-reference">
                <span>{node.app}</span>
                <Icon name="chevron-right" />
                <span>{node.title}</span>
              </div>
              <div className="inspector-element-name">
                <div className="inspector-element-glyph">
                  <Icon name={element.icon ?? "symbol-misc"} />
                </div>
                <h3>{element.name}</h3>
              </div>
              <code className="inspector-element-id">
                {node.id}/{element.id}
              </code>
              <p>{element.description}</p>
              <span className="inspector-role">{element.role}</span>
              <dl>
                {specimen.id !== node.id && <Detail label="Element owner">{node.title}</Detail>}
                <Detail label="Specimen">{specimen.title}</Detail>
                <Detail label="State">{observedState?.label ?? state}</Detail>
              </dl>
            </div>
            <section className="inspector-section">
              <h4>Layout contract</h4>
              <dl>
                <Detail label="Placement">{element.placement}</Detail>
                <Detail label="Geometry">{element.geometry}</Detail>
                <Detail label="Overflow">{node.contract.overflow}</Detail>
              </dl>
            </section>
            <section className="inspector-section">
              <h4>Behavior & access</h4>
              <dl>
                <Detail label="Interaction">{element.interaction}</Detail>
                <Detail label="Keyboard">{element.keyboard}</Detail>
                <Detail label="Accessibility">{element.accessibility}</Detail>
              </dl>
            </section>
            <section className="inspector-section">
              <h4>
                {specimen.id === node.id ? "State coverage" : "Element owner states"} <span>{node.states.length}</span>
              </h4>
              <div className="inspector-state-chips">
                {node.states.map((state) => (
                  <span title={state.description} key={state.id}>
                    {state.label}
                  </span>
                ))}
              </div>
            </section>
            <section className="inspector-section">
              <h4>Implementation</h4>
              <p className="inspector-implementation">
                {element.extension ?? node.contract.implementation}
              </p>
              {element.icon && (
                <div className="inspector-icon-reference">
                  <Icon name={element.icon} />
                  <code>codicon-{element.icon}</code>
                </div>
              )}
              {node.code && (
                <details className="inspector-code">
                  <summary>Contribution example</summary>
                  <pre>
                    <code>{node.code}</code>
                  </pre>
                </details>
              )}
            </section>
            <section className="inspector-section">
              <h4>Theme tokens</h4>
              <div className="inspector-token-list">
                {tokens.map((token) => (
                  <code key={token}>{token}</code>
                ))}
              </div>
            </section>
            {node.details && (
              <section className="inspector-section">
                <h4>
                  <Icon name="code" />
                  Source trace
                </h4>
                <p className="inspector-implementation">{node.details.owner}</p>
                <div className="inspector-source-facts">
                  {node.details.sourceAnchors
                    .filter(
                      (a) =>
                        !element.sourceIds?.length ||
                        element.sourceIds.includes(a.id),
                    )
                    .slice(0, 4)
                    .map((a) => (
                      <a
                        key={a.id}
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>
                          <Icon name="link-external" />
                          {a.symbol} · L{a.startLine}–{a.endLine}
                        </span>
                        <code>{a.path}</code>
                      </a>
                    ))}
                </div>
              </section>
            )}
            <section className="inspector-section inspector-evidence">
              <h4>Source context</h4>
              <p>
                {node.evidence === "documented"
                  ? "Source-backed structure. Authored visual specimens."
                  : "Curated pattern. Authored visual specimens."}
              </p>
              {node.sources.map((source) => (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  key={source.url}
                >
                  <Icon name="link-external" />
                  <span>{source.title}</span>
                </a>
              ))}
            </section>
          </div>
          <div className="inspector-footer">
            <button className="inspector-add" onClick={onAdd}>
              <Icon name="add" />
              Add to brief
            </button>
            <button className="inspector-copy" onClick={onCopy}>
              <Icon name="copy" />
              Copy spec
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
