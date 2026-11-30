import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { EditorContent } from "./EditorContent";
import { WorkbenchPanel } from "./WorkbenchPanel";

export function WorkbenchEditor(props: RenderProps) {
  const { node, state, bind } = props;
  const actions = node.id === "codeoss.editor-actions";
  const tabs = node.id === "codeoss.editor-tabs",
    crumbs = node.id === "codeoss.breadcrumbs";
  const selectedJson = tabs && state === "selected";
  const empty = node.id === "codeoss.editor-area" && state === "empty";
  const file =
    node.id === "codeoss.webview"
      ? "Workspace summary"
      : node.id === "codeoss.settings"
        ? "Settings"
        : "ActivityBar.tsx";
  const text = selectedJson ? "catalog.json" : file;
  const split = node.id === "codeoss.editor-area" && state === "split-group";
  const isPanelOnly = node.id === "codeoss.panel" && state === "maximized";
  const actionGroup = (
    <div
      className={`sp-editor-actions co-tools ${actions ? "sp-target" : ""}`}
      {...bind(0, "codeoss.editor-actions", 0)}
    >
      {["play", "split-horizontal", "ellipsis"].map((icon, i) => (
        <button
          type="button"
          key={icon}
          title={["Run code", "Split editor", "More actions"][i]}
          className={`sp-icon-button ${actions && state === "disabled" && !i ? "sp-disabled" : ""} ${actions && state === "hover" && !i ? "sp-item-hover" : ""} ${actions && state === "focus" && i === 1 ? "sp-focus" : ""}`}
          aria-disabled={(actions && state === "disabled" && !i) || undefined}
          {...bind(i + 1, "codeoss.editor-actions", i + 1)}
        >
          <Icon name={icon} />
        </button>
      ))}
      {actions && state === "overflow-open" && (
        <div className="co-toolbar-menu" {...bind(3)}>
          <b>Editor actions</b>
          <span>Split Right</span>
          <span>Close Editor</span>
        </div>
      )}
    </div>
  );
  return (
    <main
      className="sp-editor co-editor"
      {...bind(0, "codeoss.editor-area", 0)}
    >
      {!isPanelOnly && (
        <>
          {!empty && (
            <>
              <div
                className={`sp-editor-tabs ${tabs ? "sp-target" : ""}`}
                {...bind(0, "codeoss.editor-tabs", 0)}
              >
                {[file, "catalog.json"].map((label, i) => (
                  <div
                    key={label}
                    className={`sp-tab ${(selectedJson ? i === 1 : i === 0) && state !== "inactive" ? "sp-tab-current" : ""} ${tabs && i === 1 && state === "hover" ? "sp-item-hover" : ""} ${tabs && i === 1 && state === "focused" ? "sp-focus" : ""}`}
                    {...bind(1, "codeoss.editor-tabs", 1)}
                  >
                    <Icon name={i ? "json" : "file-code"} />
                    <span>{label}</span>
                    {!i && (
                      <span {...bind(2, "codeoss.editor-tabs", 2)}>
                        <Icon name="close" />
                      </span>
                    )}
                  </div>
                ))}
                {tabs && state === "overflow" && (
                  <span className="co-tab-overflow" {...bind(3)}>
                    <Icon name="chevron-down" />
                    +3
                  </span>
                )}
                <span className="sp-flex" />
                {!(actions && state === "context-hidden") && actionGroup}
              </div>
              <div
                className={`sp-breadcrumb ${crumbs ? "sp-target" : ""}`}
                {...bind(0, "codeoss.breadcrumbs", 0)}
              >
                <span>src</span>
                <Icon name="chevron-right" />
                {crumbs && state === "overflow" ? (
                  <span {...bind(3)}>
                    <Icon name="ellipsis" />
                  </span>
                ) : (
                  <span {...bind(1, "codeoss.breadcrumbs", 1)}>{text}</span>
                )}
                {crumbs && (
                  <>
                    <Icon name="chevron-right" />
                    <span
                      className={`co-crumb ${state === "hover" ? "sp-item-hover" : state === "focused" ? "sp-focus" : ""}`}
                      {...bind(2)}
                    >
                      ActivityBar
                    </span>
                  </>
                )}
              </div>
            </>
          )}
          <div className={`co-editor-surface ${split ? "co-split" : ""}`}>
            <EditorContent {...props} />
            {split && (
              <div className="co-split-editor" {...bind(1)}>
                <b>
                  <Icon name="json" /> catalog.json
                </b>
                <pre>{'{\n  "view": "signals"\n}'}</pre>
              </div>
            )}
          </div>
        </>
      )}
      <WorkbenchPanel {...props} />
    </main>
  );
}
