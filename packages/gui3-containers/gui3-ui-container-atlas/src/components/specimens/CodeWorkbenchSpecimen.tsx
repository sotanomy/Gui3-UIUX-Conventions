import type { RenderProps } from "./ContainerSpecimen";
import { Icon } from "../Icon";
import { WorkbenchActivity } from "./codeoss/WorkbenchActivity";
import { WorkbenchSidebar } from "./codeoss/WorkbenchSidebar";
import { WorkbenchEditor } from "./codeoss/WorkbenchEditor";
import { EditorWidget } from "./codeoss/EditorWidget";
import "./codeoss/workbench-fixtures.css";

export function CodeWorkbenchSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  const title = node.id === "codeoss.title-bar",
    status = node.id === "codeoss.status-bar";
  const severity =
    status && (state === "warning" || state === "error") ? state : "";
  return (
    <div
      className={`sp-workbench sp-codeoss co-workbench ${state === "narrow" ? "co-constrained" : ""}`}
      data-code-container={node.id}
      {...bind(0, "codeoss.workbench", 0)}
    >
      <div
        className={`sp-window-title ${title ? "sp-target" : ""}`}
        {...bind(0, "codeoss.title-bar", 0)}
      >
        <Icon name="vscode" />
        <span>atlas-workspace</span>
        <span
          className={`sp-window-search ${title && state === "hover" ? "sp-item-hover" : title && state === "focused" ? "sp-focus" : ""}`}
          {...bind(1, "codeoss.title-bar", 1)}
        >
          <Icon name="search" />
          Search files
        </span>
        <span {...bind(2, "codeoss.title-bar", 2)}>
          <Icon name="layout" />
        </span>
      </div>
      <div className="sp-window-body">
        <WorkbenchActivity {...props} />
        <WorkbenchSidebar {...props} />
        <WorkbenchEditor {...props} />
      </div>
      {!(status && state === "hidden") && (
        <footer
          className={`sp-statusbar ${status ? "sp-target" : ""}`}
          {...bind(0, "codeoss.status-bar", 0)}
        >
          <span {...bind(1, "codeoss.status-bar", 1)}>
            <Icon name="remote" />
          </span>
          <span {...bind(1, "codeoss.status-bar", 1)}>
            <Icon name="source-control" /> main
          </span>
          <span
            className={`co-status-item ${status && state === "hover" ? "co-status-hover" : status && state === "focus" ? "sp-focus" : ""}`}
            {...bind(2, "codeoss.status-bar", 2)}
          >
            <Icon name={severity || "error"} />
            {severity === "error"
              ? "1 error"
              : severity === "warning"
                ? "2 warnings"
                : "0"}
          </span>
          {status && state === "progress" && (
            <span {...bind(2)}>
              <Icon name="sync" /> Indexing… 64%
            </span>
          )}
          <span className="sp-flex" />
          <span {...bind(2, "codeoss.status-bar", 2)}>Ln 3, Col 12</span>
          <span {...bind(3, "codeoss.status-bar", 3)}>UTF-8</span>
          <Icon name="bell" />
        </footer>
      )}
      <EditorWidget {...props} />
    </div>
  );
}
