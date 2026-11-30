import { Icon } from "../components/Icon";
import type { BriefItem } from "../lib/design-spec";
import "../styles/inspector.css";

interface DesignBriefProps {
  items: BriefItem[];
  onRemove: (key: string) => void;
  onCopy: () => void;
  onExport: () => void;
  onClear: () => void;
}

export function DesignBrief({
  items,
  onRemove,
  onCopy,
  onExport,
  onClear,
}: DesignBriefProps) {
  const appCount = new Set(items.map((item) => item.node.app)).size;
  return (
    <div className="design-brief-page">
      <div className="brief-eyebrow">
        <Icon name="notebook" /> YOUR WORKING COLLECTION
      </div>
      <div className="brief-title-row">
        <div>
          <h1>Design brief</h1>
          <p>
            Collect the elements you need. Export their contracts as editable
            design text.
          </p>
        </div>
        <span className="brief-item-count">
          {items.length} element{items.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="brief-action-bar">
        <span>
          {appCount
            ? `Across ${appCount} application${appCount === 1 ? "" : "s"}`
            : "Build a brief from any container page"}
        </span>
        <div>
          <button disabled={!items.length} onClick={onCopy}>
            <Icon name="copy" />
            Copy brief
          </button>
          <button disabled={!items.length} onClick={onExport}>
            <Icon name="export" />
            Export Markdown
          </button>
          <button
            className="brief-clear"
            disabled={!items.length}
            onClick={onClear}
          >
            Clear
          </button>
        </div>
      </div>
      {!items.length ? (
        <div className="brief-empty">
          <div>
            <Icon name="notebook" />
          </div>
          <h2>Your next interface starts here.</h2>
          <p>
            Open a container, inspect an element, and choose{" "}
            <strong>Add to brief</strong>. Each selection carries its placement,
            states, keyboard behavior, theme tokens, and sources.
          </p>
          <ol>
            <li>Browse an application or pattern</li>
            <li>Hover, focus, or click a specimen element</li>
            <li>Add its contract and export your brief</li>
          </ol>
        </div>
      ) : (
        <>
          <div className="brief-guidance">
            <Icon name="info" />
            <p>
              The export includes a <strong>Requested change</strong> field for
              every selection. Fill it in to turn reference contracts into an
              actionable design request.
            </p>
          </div>
          <div className="brief-items">
            {items.map((item, index) => (
              <article className="brief-item" key={item.key}>
                <div className="brief-item-number">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="brief-item-content">
                  <div className="brief-item-path">
                    {item.node.app}
                    <Icon name="chevron-right" />
                    {item.node.title}
                  </div>
                  <h2>{item.element.name}</h2>
                  <p>{item.element.description}</p>
                  {item.specimen && item.specimen.id !== item.node.id && (
                    <p>Shown in <strong>{item.specimen.title}</strong> · Element owner <strong>{item.node.title}</strong></p>
                  )}
                  <div className="brief-item-meta">
                    <span>{item.element.role}</span>
                    <span>
                      {item.specimen ? "" : "Saved owner state · "}
                      {(item.specimen ?? item.node).states.find((state) => state.id === item.state)
                        ?.label ?? item.state}
                    </span>
                    <code>
                      {item.node.id}/{item.element.id}
                    </code>
                  </div>
                </div>
                <button
                  className="inspector-icon-button brief-remove"
                  title={`Remove ${item.element.name}`}
                  aria-label={`Remove ${item.element.name}`}
                  onClick={() => onRemove(item.key)}
                >
                  <Icon name="close" />
                </button>
              </article>
            ))}
          </div>
          <div className="brief-output-note">
            <Icon name="markdown" />
            <span>
              One editable Markdown document, with source links and stable
              element references.
            </span>
          </div>
        </>
      )}
    </div>
  );
}
