import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function EditorContent({ node, state, bind }: RenderProps) {
  if (node.id === "codeoss.settings") {
    const invalid = state === "validation-error";
    const changed = state === "modified";
    return (
      <div className="sp-settings-content co-editor-content" {...bind(0)}>
        <div className="sp-settings-search" {...bind(2)}>
          <Icon name="search" />
          {state === "search-filtered" ? "font" : "Search settings"}
        </div>
        {(state === "search-filtered"
          ? ["Font Size"]
          : ["Font Size", "Cursor Style", "Word Wrap"]
        ).map((label, i) => (
          <div className="sp-setting-row" key={label} {...bind(1)}>
            <strong>Editor: {label}</strong>
            <span
              className={`sp-setting-value ${invalid && !i ? "co-invalid" : ""}`}
              {...bind(2)}
            >
              {i === 0
                ? invalid
                  ? "small"
                  : changed
                    ? "16"
                    : "14"
                : i === 1
                  ? "line"
                  : "off"}
            </span>
            {invalid && !i && (
              <small className="co-error">Enter a number.</small>
            )}
            {changed && !i && (
              <span className="sp-setting-reset" {...bind(3)}>
                Reset setting
              </span>
            )}
            {!i && state === "reset" && <small>Default value restored</small>}
          </div>
        ))}
      </div>
    );
  }
  if (node.id === "codeoss.webview")
    return (
      <div
        className={`co-webview co-editor-content ${state === "high-contrast" ? "co-high-contrast" : ""}`}
        {...bind(0)}
      >
        <div className="co-webview-heading" {...bind(1)}>
          <Icon name="graph" />
          <strong>Workspace summary</strong>
        </div>
        {state === "loading" || state === "error" ? (
          <div className="co-local-state" {...bind(3)}>
            <Icon name={state === "loading" ? "loading" : "error"} />
            <b>
              {state === "loading"
                ? "Loading analysis…"
                : "Unable to load analysis"}
            </b>
            {state === "error" && <span {...bind(2)}>Retry</span>}
          </div>
        ) : (
          <>
            <span className="co-report-link" {...bind(3)}>
              src / catalog.json
            </span>
            <div className="co-webview-stat">
              <b>View containers</b>
              <span>3</span>
            </div>
            <div className="co-webview-stat">
              <b>Registered views</b>
              <span>8</span>
            </div>
            <button
              type="button"
              className={`co-preview-action ${state === "keyboard-focus" ? "sp-focus" : ""}`}
              {...bind(2)}
            >
              Inspect views
            </button>
          </>
        )}
      </div>
    );
  if (node.id === "codeoss.diff-editor")
    return (
      <div
        className={`sp-code-lines co-editor-content ${state === "focused" ? "sp-focus" : ""}`}
        {...bind(0)}
      >
        <div className="sp-diff-label" {...bind(3)}>
          ActivityBar.tsx · Working tree
        </div>
        <div className="sp-diff-removed" {...bind(1)}>
          <em>− 2</em>icon: "circle-outline"
        </div>
        <div
          className={`sp-diff-added ${state === "selected" ? "co-line-selection" : ""}`}
          {...bind(1)}
        >
          <em>+ 2</em>icon: "graph-line"
        </div>
        <div className="sp-diff-added" {...bind(1)}>
          <em>+ 3</em>title: "Waveform Analyzer"
        </div>
      </div>
    );
  if (node.id === "codeoss.editor-area" && state === "empty")
    return (
      <div className="co-empty-editor" {...bind(0)}>
        <Icon name="files" />
        <strong>No editors open</strong>
        <span>Open a file from Explorer.</span>
      </div>
    );
  const json = node.id === "codeoss.editor-tabs" && state === "selected";
  return (
    <div
      className={`sp-code-lines co-editor-content ${(node.id === "codeoss.editor-area" && state === "active") || (node.id === "codeoss.workbench" && state === "focused-region") ? "sp-focus" : ""}`}
      {...bind(1, "codeoss.editor-area", 1)}
    >
      {json ? (
        <>
          <div>
            <em>1</em>
            {"{"}
          </div>
          <div>
            <em>2</em>
            <span className="sp-code-red">"view"</span>:{" "}
            <span className="sp-code-green">"signals"</span>
          </div>
          <div>
            <em>3</em>
            {"}"}
          </div>
        </>
      ) : (
        <>
          <div>
            <em>1</em>
            <span className="sp-code-comment">// Workspace navigation</span>
          </div>
          <div>
            <em>2</em>
            <span className="sp-code-purple">export function</span>{" "}
            <span className="sp-code-blue">ActivityBar</span>() {"{"}
          </div>
          <div className="sp-code-active">
            <em>3</em> <span className="sp-code-purple">return</span> {"<"}
            <span className="sp-code-red">ViewContainer</span>
          </div>
          <div>
            <em>4</em> id=<span className="sp-code-green">"signals"</span> /
            {">"};
          </div>
          <div>
            <em>5</em>
            {"}"}
          </div>
        </>
      )}
    </div>
  );
}
