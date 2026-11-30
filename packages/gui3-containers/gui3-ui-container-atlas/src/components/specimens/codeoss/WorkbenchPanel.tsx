import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function WorkbenchPanel({ node, state, bind }: RenderProps) {
  const panel = node.id === "codeoss.panel";
  const terminal = node.id === "codeoss.terminal";
  const output =
    node.id === "codeoss.output" || (panel && state === "tab-selected");
  const shell = node.id === "codeoss.workbench";
  if (
    (!panel && !terminal && !output && !shell) ||
    (shell && state === "panel-hidden") ||
    (panel && state === "hidden")
  )
    return null;
  const owner = output ? "codeoss.output" : "codeoss.terminal";
  const waiting = (output || terminal) && state === "loading";
  const error = (output || terminal) && state === "error";
  return (
    <section
      className={`sp-bottom-panel co-panel ${panel ? "sp-target" : ""} ${state === "maximized" && panel ? "co-max-panel" : ""}`}
      {...bind(0, "codeoss.panel", 0)}
    >
      <div className="sp-panel-tabs" {...bind(1, "codeoss.panel", 1)}>
        <span>PROBLEMS</span>
        <span className={output ? "sp-panel-active" : ""}>OUTPUT</span>
        <span className={!output ? "sp-panel-active" : ""}>TERMINAL</span>
        <span className="sp-flex" />
        <span className="co-panel-tools" {...bind(2, "codeoss.panel", 2)}>
          <Icon name="add" />
          <Icon name="split-horizontal" />
        </span>
      </div>
      <div
        className={`co-panel-content ${terminal || output ? "sp-target" : ""} ${terminal && state === "focused" ? "sp-focus" : ""}`}
        {...bind(0, owner, 0)}
      >
        <div className="sp-terminal-lines" {...bind(1, owner, 1)}>
          {waiting ? (
            <p>
              <Icon name="loading" />{" "}
              {output ? "Reading output channel…" : "Starting shell…"}
            </p>
          ) : error ? (
            <p className="co-error">
              <Icon name="error" />{" "}
              {output
                ? "[error] Unable to open diagnostics.log"
                : "Shell process exited with code 1"}
            </p>
          ) : output ? (
            state === "empty" ? (
              <p>No output in this channel.</p>
            ) : (
              <>
                <p>[info] Extension host started</p>
                <p {...bind(2, owner, 2)}>[info] Loaded src/catalog.json</p>
              </>
            )
          ) : (
            <>
              <p>
                <span>atlas-workspace</span> $ npm run dev
              </p>
              <p {...bind(2, owner, 2)}>Local: http://localhost:5173/</p>
              <p>
                ${" "}
                {terminal && state === "focused" && <i className="sp-caret" />}
              </p>
            </>
          )}
        </div>
        {panel && state === "split" && (
          <div className="sp-terminal-lines co-terminal-split">
            <b>bash · 2</b>
            <p>$ git status</p>
            <p>On branch main</p>
          </div>
        )}
      </div>
    </section>
  );
}
