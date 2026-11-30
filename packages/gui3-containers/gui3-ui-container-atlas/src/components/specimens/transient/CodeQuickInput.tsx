import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { CodeOwnerReturn, makeInspect, SpecimenOwnerFrame } from "./helpers";

const symbols = ["inspectSignal", "inspectBus", "renderTrace"];
export function CodeQuickInput(props: RenderProps) {
  const { node, state } = props,
    inspect = makeInspect(props);
  if (["closed", "confirmed", "cancelled", "dismissed"].includes(state))
    return <CodeOwnerReturn {...props} kind="picker" />;
  const input = node.id === "codeoss.quick-input-validation";
  const warning = state === "warning",
    error = state === "input-error",
    loading = state === "loading",
    multiple = state === "multi-select";
  const typed = input
    ? error
      ? "analysis/live"
      : warning
        ? "untitled"
        : ["query", "loading"].includes(state)
          ? "trace"
          : ""
    : state === "query"
      ? "inspect"
      : "";
  const matches = typed ? symbols.filter((s) => s.includes(typed)) : symbols;
  return (
    <SpecimenOwnerFrame {...props}>
      <div
        className="tx-quick-surface tx-co-quick"
        {...inspect(input ? /input/ : /optional title/, 0)}
      >
        <div className="tx-quick-title">
          {input ? "Name this analysis" : "Go to symbol"}
          <span />
          <Icon name="close" />
        </div>
        <div
          className={`tx-quick-input ${error ? "tx-dialog-input-error" : warning ? "tx-co-warning-border" : "tx-focused"}`}
          {...inspect(input ? /^input$/ : /filter input/, 0)}
          role="textbox"
          aria-readonly="true"
          aria-invalid={error || undefined}
        >
          <Icon name={input ? "symbol-string" : "search"} />
          <span>
            {typed || (input ? "Enter an analysis name" : "Type a symbol name")}
            <i className="tx-input-caret" />
          </span>
        </div>
        {loading && (
          <div className="tx-picker-progress" {...inspect(/pending|progress/)}>
            <i />
          </div>
        )}
        {input ? (
          <div
            className={`tx-quick-prompt ${error ? "tx-quick-error" : warning ? "tx-co-warning" : ""}`}
            {...inspect(error || warning ? /validation message/ : /prompt/, 0)}
          >
            {error ? (
              <>
                <Icon name="error" /> A name cannot contain a slash.
              </>
            ) : warning ? (
              <>
                <Icon name="warning" /> This name is already used. Enter to
                continue.
              </>
            ) : loading ? (
              "Checking the name…"
            ) : (
              "Enter a name for the current analysis."
            )}
          </div>
        ) : (
          <>
            <div className="tx-quick-group">
              {multiple
                ? "Select symbols"
                : loading
                  ? "Searching symbols…"
                  : "Workspace symbols"}
              <span {...inspect(/result count/)}>
                {multiple ? "2 selected" : matches.length}
              </span>
            </div>
            <div className="tx-quick-list" {...inspect(/list or tree/)}>
              {matches.map((symbol, i) => (
                <div
                  key={symbol}
                  className={`tx-quick-option ${i === (state === "keyboard-focus" ? 1 : 0) ? "tx-quick-selected" : ""} ${state === "keyboard-focus" && i === 1 ? "tx-focused" : ""}`}
                >
                  {multiple && (
                    <span
                      role="checkbox"
                      aria-checked={i < 2}
                      className="tx-co-check"
                      {...inspect(/multi.select checkboxes/)}
                    >
                      {i < 2 && <Icon name="check" />}
                    </span>
                  )}
                  <Icon name="symbol-method" />
                  <span>
                    <strong>{symbol}</strong>
                    <small>source.ts</small>
                  </span>
                  <span {...inspect(/item actions/)}>
                    <Icon name="go-to-file" />
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </SpecimenOwnerFrame>
  );
}
