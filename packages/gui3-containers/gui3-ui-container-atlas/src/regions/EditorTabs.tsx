import { applications } from "../catalog";
import { Icon } from "../components/Icon";
import type { ContainerNode } from "../catalog/types";
import type { WorkbenchView } from "./ActivityRail";

interface EditorTabsProps {
  view: WorkbenchView;
  openTabs: ContainerNode[];
  selected: string;
  inspect: boolean;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onToggleInspect: () => void;
  onCopy: () => void;
}

export function EditorTabs({
  view,
  openTabs,
  selected,
  inspect,
  onSelect,
  onClose,
  onToggleInspect,
  onCopy,
}: EditorTabsProps) {
  return (
    <div className="editor-tabs" aria-label="Open containers">
      {view === "catalog" ? (
        openTabs.map((node) => (
          <div
            key={node.id}
            className={`editor-tab ${node.id === selected ? "active" : ""}`}
          >
            <button onClick={() => onSelect(node.id)} title={node.id}
              aria-label={`${applications.find((a) => a.id === node.app)?.shortName} / ${node.title}`}>
              <Icon name="symbol-class" />
              <span>{openTabs.some((other) => other.id !== node.id && other.title === node.title)
                ? `${applications.find((a) => a.id === node.app)?.shortName} / ${node.title}` : node.title}</span>
            </button>
            {openTabs.length > 1 && (
              <button
                className="tab-close"
                aria-label={`Close ${node.title} tab`}
                onClick={() => onClose(node.id)}
              >
                <Icon name="close" />
              </button>
            )}
          </div>
        ))
      ) : (
        <div className="editor-tab active">
          <span className="special-editor-tab">
            <Icon name={view === "templates" ? "package" : view === "workspaces" ? "layout" : view === "adobe" ? "library" : view === "brief" ? "notebook" : "book"} />
            {view === "templates" ? "Templates & downloads" : view === "workspaces" ? "Canvas & workspace atlas" : view === "adobe" ? "Adobe interaction atlas" : view === "brief" ? "Design brief" : "Collection guide"}
          </span>
        </div>
      )}
      {view === "catalog" && <div className="editor-actions">
        <button
          className={`icon-button ${inspect ? "active-tool" : ""}`}
          title="Toggle inspect mode (I)"
          aria-label="Toggle inspect mode"
          aria-pressed={inspect}
          onClick={onToggleInspect}
        >
          <Icon name="inspect" />
        </button>
        <button
          className="icon-button"
          title="Copy current design specification"
          aria-label="Copy current design specification"
          onClick={onCopy}
        >
          <Icon name="copy" />
        </button>
      </div>}
    </div>
  );
}
