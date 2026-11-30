import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function WorkbenchSidebar({ node, state, bind }: RenderProps) {
  const id = node.id;
  const side = [
    "codeoss.primary-sidebar",
    "codeoss.secondary-sidebar",
    "codeoss.view-container",
    "codeoss.view",
    "codeoss.tree-view",
  ].includes(id);
  const secondary =
    id === "codeoss.secondary-sidebar" || (side && state === "moved");
  if (
    (id === "codeoss.secondary-sidebar" && state === "hidden") ||
    (id === "codeoss.workbench" && state === "sidebar-hidden")
  )
    return null;
  const sideOwner = side && id !== "codeoss.tree-view" ? id : "codeoss.primary-sidebar";
  const contentPart = id === "codeoss.view" || id === "codeoss.tree-view"
    ? bind(0, id, 0) : bind(3, sideOwner, 3);
  const toolbar = id === "codeoss.view-actions";
  const search = id === "codeoss.view-container" && state === "unselected";
  const debug = id === "codeoss.activity-bar" && state === "active";
  const outline =
    id === "codeoss.secondary-sidebar" && state !== "relocated-view";
  const content = search
    ? "SEARCH"
    : debug
      ? "RUN AND DEBUG"
      : outline
        ? "OUTLINE"
        : "EXPLORER";
  const empty = side && state === "empty",
    busy = side && state === "loading",
    error = side && state === "error";
  const collapsed = side && state === "collapsed";
  const branchCollapsed = collapsed && id === "codeoss.tree-view";
  const hideBranch = collapsed && !branchCollapsed;
  const showMore = state === "expanded" && side;
  const selected =
    (id === "codeoss.tree-view" && ["focused", "selected"].includes(state)) ||
    (id === "codeoss.view-container" && state === "selected");
  const group = outline
    ? "ACTIVITYBAR.TSX"
    : search
      ? "WORKSPACE"
      : "ATLAS-WORKSPACE";
  const row = (text: string, glyph: string, selectedRow = false, depth = 0) => (
    <div
      key={text}
      className={`sp-tree-row co-tree-row ${selectedRow && selected ? "sp-tree-selected" : ""} ${selectedRow && id === "codeoss.tree-view" && state === "focused" ? "sp-focus" : ""} ${selectedRow && id === "codeoss.tree-view" && state === "hover" ? "sp-item-hover" : ""}`}
      style={{ paddingInlineStart: 8 + depth * 10 }}
      {...bind(1, "codeoss.tree-view", 1)}
    >
      <Icon name={glyph} />
      <span>{text}</span>
      {selectedRow && id === "codeoss.tree-view" && state === "hover" && (
        <span
          className="co-inline-control"
          title="Open to the side"
          {...bind(3, id, 3)}
        >
          <Icon name="go-to-file" />
        </span>
      )}
    </div>
  );
  return (
    <aside
      className={`sp-sidebar co-sidebar ${secondary ? "sp-secondary-sidebar" : ""} ${side ? "sp-target" : ""} ${state === "narrow" && side ? "co-narrow-side" : ""}`}
      {...bind(0, sideOwner, 0)}
    >
      <div className="sp-sidebar-heading" {...bind(1, sideOwner, 1)}>
        <span>{content}</span>
        {!(toolbar && state === "context-hidden") && (
          <div
            className={`co-tools ${toolbar ? "sp-target" : ""}`}
            {...bind(0, "codeoss.view-actions", 0)}
          >
            {["refresh", "ellipsis"].map((icon, i) => (
              <button
                type="button"
                title={i ? "More Actions" : "Refresh"}
                key={icon}
                {...bind(i ? 3 : 1, "codeoss.view-actions", i ? 3 : 1)}
                className={`sp-icon-button ${toolbar && !i && state === "hover" ? "sp-item-hover" : ""} ${toolbar && !i && state === "focus" ? "sp-focus" : ""}`}
              >
                <Icon name={icon} />
              </button>
            ))}
            {toolbar && state === "overflow-open" && (
              <div className="co-toolbar-menu" {...bind(3)}>
                <b>View actions</b>
                <span>Collapse All</span>
                <span>Move View…</span>
              </div>
            )}
          </div>
        )}
      </div>
      {search ? (
        <div className="co-local-state" {...bind(3)}>
          <span className="co-input">Search files</span>
          <small>Search across the workspace.</small>
        </div>
      ) : debug ? (
        <div className="co-local-state">
          <b>Run and Debug</b>
          <span>Select a launch configuration.</span>
        </div>
      ) : (
        <>
          {state !== "single-view" && (
            <div className="sp-tree-heading" {...bind(1, sideOwner, 1)}>
              <Icon name={hideBranch ? "chevron-right" : "chevron-down"} />
              {group}
            </div>
          )}
          {!hideBranch &&
            (empty || busy || error ? (
              <div className="co-local-state" {...bind(3, sideOwner, 3)}>
                <Icon
                  name={empty ? "folder-opened" : busy ? "loading" : "error"}
                />
                <b>
                  {empty
                    ? "No folder opened"
                    : busy
                      ? "Loading workspace…"
                      : "Could not load view"}
                </b>
                <span>
                  {empty
                    ? "Open a folder to begin."
                    : busy
                      ? "Reading workspace items"
                      : "Retry"}
                </span>
              </div>
            ) : (
              <div className="sp-file-tree" {...contentPart}>
                {outline ? (
                  <>
                    {row("ActivityBar", "symbol-class")}
                    {row("render", "symbol-method", true, 1)}
                    {row("viewItems", "symbol-variable", false, 1)}
                  </>
                ) : (
                  <>
                    <div
                      className="sp-tree-row"
                      {...bind(2, "codeoss.tree-view", 2)}
                    >
                      <Icon
                        name={
                          branchCollapsed ? "chevron-right" : "chevron-down"
                        }
                      />
                      <Icon
                        name={branchCollapsed ? "folder" : "folder-opened"}
                      />
                      src
                    </div>
                    {!branchCollapsed && (
                      <>
                        {row("ActivityBar.tsx", "symbol-class", true, 1)}
                        {row("catalog.json", "json", false, 1)}
                        {showMore &&
                          row("ViewContainer.tsx", "symbol-class", false, 1)}
                      </>
                    )}
                    {row("README.md", "markdown")}
                  </>
                )}
              </div>
            ))}
          {state === "multiple-views" && (
            <div className="sp-stacked-view" {...bind(0, "codeoss.view", 0)}>
              <strong>OUTLINE</strong>
              {row("ActivityBar", "symbol-class")}
              {row("render", "symbol-method", false, 1)}
            </div>
          )}
        </>
      )}
    </aside>
  );
}
