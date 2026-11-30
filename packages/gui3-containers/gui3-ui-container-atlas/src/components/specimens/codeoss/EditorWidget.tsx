import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function EditorWidget({ node, state, bind }: RenderProps) {
  if (node.id === "codeoss.find-widget")
    return (
      <div className="sp-find-widget co-find sp-target" {...bind(0)}>
        <span
          className={`sp-find-query ${state === "focused" ? "sp-focus" : ""}`}
          {...bind(1)}
        >
          {state === "empty" ? "UnmatchedSymbol" : "ActivityBar"}
        </span>
        <span {...bind(2)}>
          {state === "empty"
            ? "No results"
            : state === "results"
              ? "2 of 2"
              : "1 of 2"}
        </span>
        <span {...bind(3)}>Aa</span>
        <Icon name="arrow-down" />
        <Icon name="close" />
      </div>
    );
  if (node.id === "codeoss.suggest-widget")
    return (
      <div
        className="sp-completion-widget co-completion sp-target"
        {...bind(0)}
      >
        <div className="sp-completion-query" {...bind(1)}>
          View
          <span className="sp-caret" />
        </div>
        {state === "empty" || state === "loading" ? (
          <p {...bind(3)}>
            {state === "loading" ? "Loading suggestions…" : "No suggestions"}
          </p>
        ) : (
          <>
            {["ViewContainer", "ViewDescriptor", "ViewPane"].map((s, i) => (
              <div
                key={s}
                className={
                  i === (state === "focused" ? 1 : 0)
                    ? "sp-completion-selected"
                    : ""
                }
                {...bind(2)}
              >
                <Icon name="symbol-class" />
                {s}
                <small>interface</small>
              </div>
            ))}
            <p {...bind(3)}>
              {state === "focused"
                ? "ViewDescriptor describes a contributed view."
                : "ViewContainer groups related views."}
            </p>
          </>
        )}
      </div>
    );
  if (node.id === "codeoss.command-palette") {
    const noMatches = state === "no-results";
    const rows =
      state === "filtering"
        ? ["View: Toggle Terminal"]
        : [
            "View: Toggle Primary Side Bar",
            "View: Toggle Terminal",
            "View: Toggle Panel",
          ];
    return (
      <div className="sp-quickpick co-command sp-target" {...bind(0)}>
        <div className="sp-quick-input" {...bind(1)}>
          {noMatches ? "> zzzz" : state === "filtering" ? "> terminal" : ">"}
          <i className="sp-caret" />
        </div>
        {noMatches ? (
          <div className="sp-quick-empty" {...bind(2)}>
            No matching commands
          </div>
        ) : (
          <>
            <div className="sp-quick-section">
              {state === "filtering" ? "Matching commands" : "Recently used"}
            </div>
            {rows.map((s, i) => (
              <div
                key={s}
                className={`sp-command-option ${i === (state === "focused-result" ? 1 : 0) ? "sp-command-selected" : ""}`}
                {...bind(2)}
              >
                {s}
                <kbd {...bind(3)}>
                  {s.includes("Terminal")
                    ? "Ctrl+`"
                    : s.includes("Side")
                      ? "Ctrl+B"
                      : "Ctrl+J"}
                </kbd>
              </div>
            ))}
          </>
        )}
      </div>
    );
  }
  if (
    node.id !== "codeoss.notification" ||
    ["cancelled", "dismissed"].includes(state)
  )
    return null;
  const progress = state === "progress";
  const severity = ["error", "warning"].includes(state) ? state : "info";
  return (
    <div
      className={`sp-notification co-notice co-notice-${severity}`}
      {...bind(0)}
    >
      <Icon name={progress ? "sync" : severity} />
      <div>
        <strong {...bind(1)}>
          {progress
            ? "Indexing workspace"
            : severity === "error"
              ? "Unable to open workspace"
              : severity === "warning"
                ? "Some files were skipped"
                : "Workspace is ready"}
        </strong>
        <p>
          {progress
            ? "Reading files · 64%"
            : severity === "error"
              ? "The workspace folder could not be read."
              : severity === "warning"
                ? "Check the Output panel for details."
                : "All workspace folders are available."}
        </p>
        {progress && <progress max="100" value="64" />}
        <div className="sp-notification-actions">
          <button type="button" {...bind(3)}>
            {progress
              ? "Cancel"
              : severity === "error"
                ? "Retry"
                : "Show Output"}
          </button>
        </div>
      </div>
      <button
        type="button"
        className="sp-icon-button"
        title="Close notification"
        {...bind(2)}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
