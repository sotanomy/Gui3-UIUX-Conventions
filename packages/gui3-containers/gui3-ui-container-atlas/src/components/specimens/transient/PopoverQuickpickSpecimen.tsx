import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import {
  makeInspect,
  hasState,
  SpecimenOwnerFrame,
  ClosedSurface,
} from "./helpers";

export function PopoverQuickpickSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  const inspect = makeInspect(props);
  if (hasState(state, "closed", "dismissed", "cancelled", "confirmed"))
    return <ClosedSurface {...props} kind="picker" />;
  const input =
    node.app === "vaporview" && node.details?.kind === "input-dialog";
  const command = node.id === "surfer.command";
  const remote = input && /remote|connect|server/i.test(node.title);
  const second = hasState(state, "second", "step-2", "password");
  const empty = hasState(state, "empty", "no-results");
  const loading = hasState(state, "loading", "busy");
  const query = hasState(state, "query", "filtered", "search");
  const error = hasState(state, "error", "invalid");
  const focused = hasState(state, "focus", "keyboard");
  const edge = hasState(state, "edge", "flipped", "collision");
  const popover = node.details?.kind === "popover";
  const time = /time|unit/i.test(node.title);
  const options = time
    ? ["Nanoseconds (ns)", "Picoseconds (ps)", "Microseconds (µs)"]
    : command
      ? [
          "zoom_to_fit",
          "set time_unit ns",
          "add signal tb_chip_x.dut.data_valid",
        ]
      : node.app === "surfer"
        ? ["chip_x.vcd", "chip_x_debug.fst", "dma_trace.vcd"]
        : [
            "Inspect: Add to waveform",
            "Inspect: Go to definition",
            "Inspect: Pin this value",
          ];
  return (
    <SpecimenOwnerFrame
      node={node}
      state={state}
      bind={bind}
      variant={["surfer", "vaporview"].includes(node.app) ? "waveform" : "code"}
    >
      {popover && (
        <div
          className={`tx-popover-anchor ${edge ? "tx-popover-anchor-edge" : ""}`}
          {...inspect(/anchor|trigger|target/, 0)}
        >
          <Icon name="ellipsis" />
          Open options
        </div>
      )}
      <div
        className={`tx-quick-surface ${popover ? "tx-anchored-popover" : ""} ${edge ? "tx-quick-flipped" : ""} ${input ? "tx-quick-input-only" : ""}`}
        {...inspect(
          /host quick pick|context.view host|top.center titleless window|quick.input|picker container|popup|popover|container|surface/,
        )}
      >
        {!command && (
          <div className="tx-quick-title" {...inspect(/title|header|heading/)}>
            {node.title}
            <span {...inspect(/step|progress|counter/)}>
              {remote
                ? second
                  ? "2 / 2"
                  : "1 / 2"
                : time
                  ? "Select time unit"
                  : ""}
            </span>
            <button
              type="button"
              aria-label="Close picker"
              {...inspect(
                input && second ? /optional.*token/ : /close|dismiss|cancel/,
              )}
            >
              <Icon name="close" />
            </button>
          </div>
        )}
        <div
          className={`tx-quick-input ${focused || query || error ? "tx-focused" : ""} ${error ? "tx-dialog-input-error" : ""}`}
          {...inspect(
            input
              ? second
                ? /optional.*token/
                : /server.url.prompt/
              : /locked.focus input|text.password input|filter input|filter|search|query|^input$/,
          )}
        >
          <Icon name="search" />
          <span>
            {remote
              ? second
                ? "••••••••••••••••"
                : "https://surver.example.test"
              : time
                ? query
                  ? "nano"
                  : "Select a time unit"
                : command
                  ? query
                    ? "zoom"
                    : "Enter command…"
                  : query
                    ? "inspect"
                    : "Type to filter results"}
            <i className="tx-input-caret" />
          </span>
          <button
            type="button"
            aria-label="Input action"
            {...inspect(/input action|button|action/)}
          >
            <Icon name={remote ? "enter" : "filter"} />
          </button>
        </div>
        {error && (
          <div className="tx-quick-error" {...inspect(/error|validation/)}>
            <Icon name="error" />
            Enter a valid source address.
          </div>
        )}
        {input ? (
          <div
            className="tx-quick-prompt"
            {...inspect(
              input
                ? second
                  ? /optional.*token/
                  : /server.url.prompt/
                : /prompt|message|description/,
            )}
          >
            {remote
              ? second
                ? "Optional bearer token (masked). Leave empty when no token is required."
                : "Enter the Surver server URL."
              : "Provide the requested value."}
            <span>
              <kbd>Enter</kbd> to continue · <kbd>Esc</kbd> to cancel
            </span>
          </div>
        ) : (
          <>
            {loading && (
              <div
                className="tx-picker-progress"
                {...inspect(/progress|busy|loading/)}
              >
                <i />
              </div>
            )}
            <div
              className="tx-quick-group"
              {...inspect(/group|separator|section/)}
            >
              {loading
                ? "Loading available items"
                : query
                  ? "Matching results"
                  : "Available choices"}
              <span>{empty ? "0" : query ? "1" : options.length}</span>
            </div>
            {empty ? (
              <div
                className="tx-quick-empty"
                {...inspect(/empty|message|description|list/)}
              >
                <Icon name="search" />
                No matching results
              </div>
            ) : (
              <div
                className="tx-quick-list"
                {...inspect(
                  /available.unit list|list or tree|fuzzy suggestions|list|scroll|results/,
                )}
              >
                {(query ? options.slice(0, 1) : options).map(
                  (option, index) => (
                    <div
                      key={option}
                      className={`tx-quick-option ${index === 0 ? "tx-quick-selected" : ""} ${index === 0 && focused ? "tx-focused" : ""}`}
                      {...inspect(
                        /single selection|selected suggestion|item|option|row|choice/,
                      )}
                    >
                      <Icon name={time ? "clock" : "symbol-method"} />
                      <span>
                        <strong>{option}</strong>
                        <small>
                          {time
                            ? "Display units for waveform time labels"
                            : "Scoped to the selected source item"}
                        </small>
                      </span>
                      {index === 0 && <Icon name="check" />}
                      <button
                        type="button"
                        aria-label="Item action"
                        {...inspect(
                          /item actions|item action|button|secondary action/,
                        )}
                      >
                        <Icon name="gear" />
                      </button>
                    </div>
                  ),
                )}
              </div>
            )}
          </>
        )}
        <div
          className="tx-quick-footer"
          {...inspect(
            /history state|webview update message|provider open request|footer|count|status/,
          )}
        >
          <span>
            {input
              ? "Host-owned InputBox"
              : command
                ? "Surfer command input"
                : popover
                  ? "Anchored owner surface"
                  : "Host-owned quick input"}
          </span>
          <kbd>Esc</kbd>
        </div>
      </div>
    </SpecimenOwnerFrame>
  );
}
