import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import {
  makeInspect,
  hasState,
  SpecimenOwnerFrame,
  ClosedSurface,
  labelFor,
} from "./helpers";

export function HoverSurfaceSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  const inspect = makeInspect(props);
  if (
    ((node.id === "codeoss.sticky-hover" && state === "child-dismissed") ? false : hasState(
      state,
      "closed",
      "waiting",
      "dismissed",
      "pending",
      "idle",
      "hover-delay",
      "disabled-by-setting",
      "confirmed",
    ))
  )
    return <ClosedSurface {...props} kind="hover" />;
  const metadata =
    node.id.includes("signal-name-tooltip") ||
    node.id.includes("variable-tooltip");
  const nativeTitle = /native|signal.*name|title tooltip/i.test(node.title);
  const actionRow = node.id === "codeoss.hover-actions";
  const delayed =
    node.app === "vaporview" && /toolbar|css|delayed/i.test(node.title);
  const sticky =
    hasState(state, "sticky", "locked", "pinned", "nested-open", "child-dismissed");
  const edge = hasState(state, "edge", "flipped", "collision");
  const scrolling = hasState(state, "scroll", "long", "content-resized");
  const focused = hasState(state, "focus", "keyboard");
  const actionFocus = hasState(state, "action", "toolbar");
  const isWave = ["surfer", "vaporview"].includes(node.app);
  const title = nativeTitle
    ? "tb_chip_x.dut.data_valid"
    : isWave
      ? "data_valid · value at cursor"
      : labelFor(node, /heading|title/, "Signal value");
  return (
    <SpecimenOwnerFrame
      node={node}
      state={state}
      bind={bind}
      variant={isWave ? "waveform" : "code"}
    >
      <div
        className={`tx-hover-anchor ${edge ? "tx-anchor-edge" : ""}`}
        {...inspect(
          /anchor|target|trigger|icon anchor/,
          metadata ? undefined : 0,
        )}
      >
        <Icon
          name={
            delayed ? "zoom-in" : isWave ? "symbol-variable" : "symbol-method"
          }
        />
        {delayed ? "Zoom in" : isWave ? "data_valid" : "inspectSignal"}
        <span className="tx-pointer-dot" />
      </div>
      {nativeTitle || delayed ? (
        <div
          className={`tx-native-tooltip ${edge ? "tx-tooltip-flipped" : ""} ${focused ? "tx-focused" : ""}`}
          {...inspect(/tooltip text|full name|tooltip|surface|hover/, 0)}
        >
          {delayed ? (
            "Zoom in"
          ) : (
            <span>
              <b {...inspect(/full name|full hierarchical path/)}>{title}</b>
              <small {...inspect(/type/)}>
                Type: {hasState(state, "unknown") ? "unknown" : "logic"}
              </small>
              <small {...inspect(/width|bit width/)}>Width: 1 bit</small>
              <small {...inspect(/encoding|direction/)}>
                {node.app === "surfer"
                  ? "Direction: output"
                  : "Encoding: 4-state"}
              </small>
            </span>
          )}
          {delayed && <kbd {...inspect(/shortcut/)}>+</kbd>}
          {delayed && (
            <i className="tx-tooltip-arrow" {...inspect(/arrow border/)} />
          )}{" "}
        </div>
      ) : (
        <div
          className={`tx-hover-card ${edge ? "tx-hover-flipped" : ""} ${sticky ? "tx-hover-sticky" : ""} ${focused ? "tx-focused" : ""} ${scrolling ? "tx-hover-scrollable" : ""}`}
          {...inspect(
            /parent hover|hover content row|hover widget|hover surface|hover card|container|surface/,
            actionRow ? undefined : 0,
          )}
        >
          <div
            className="tx-hover-pointer"
            {...inspect(/optional pointer|pointer|arrow/)}
          />
          <div className="tx-hover-header" {...inspect(/header|heading|title/)}>
            <Icon name={isWave ? "symbol-variable" : "symbol-method"} />
            <strong>{title}</strong>
            {sticky && (
              <span className="tx-hover-locked">
                <Icon name="pinned" />
                {state === "alt-locked" ? "Alt locked" : "Sticky"}
              </span>
            )}
            <span
              className="tx-hover-header-actions"
              {...inspect(/toolbar|action bar/)}
            >
              <button
                type="button"
                className=""
                {...inspect(/pin|lock/)}
                aria-label="Keep hover open"
              >
                <Icon name="pinned" />
              </button>
              <button
                type="button"
                {...inspect(/close|dismiss/)}
                aria-label="Close hover"
              >
                <Icon name="close" />
              </button>
            </span>
          </div>
          <div
            className="tx-hover-body"
            {...inspect(/markdown or html body|content|body|markdown|scroll/)}
          >
            <pre {...inspect(/code|value|signature/)}>
              {isWave
                ? "logic data_valid = 1\ntime: 125 ns"
                : "function inspectSignal(signal: Signal): string"}
            </pre>
            <p>
              Read the value at the current cursor without leaving the source
              context.
            </p>
            <div className={`tx-hover-link-row ${state === "child-dismissed" ? "tx-focused" : ""}`}>
              <a
                href="#specimen-reference"
                onClick={(event) => event.preventDefault()}
                className={focused && !actionFocus ? "tx-focused" : ""}
                {...inspect(/link|reference/)}
              >
                Open symbol reference
              </a>
              <Icon name="link-external" />
            </div>
            {scrolling && (
              <>
                <p>
                  Additional documentation stays inside the hover’s local scroll
                  region.
                </p>
                <p>
                  The owner layout and cursor position remain stable while the
                  content scrolls.
                </p>
                <p>
                  Keyboard navigation can reach linked documentation and local
                  actions.
                </p>
                <p>Long content is constrained by the available viewport.</p>
              </>
            )}
          </div>
          <div
            className="tx-hover-footer"
            {...inspect(
              /status bar row|optional action status row|status|footer|action row/,
              actionRow ? 0 : undefined,
            )}
          >
            <button type="button" className={actionFocus ? "tx-focused" : ""} {...inspect(/action label|action|command/)}>
              <span {...inspect(/optional command icon/)}>
                <Icon name="go-to-file" />
              </span>
              Go to definition
            </button>
            <span {...inspect(/keybinding hint/)}>
              <kbd>F12</kbd>
            </span>
            <span className="tx-hover-scroll-hint" {...inspect(/locked state/)}>
              {scrolling
                ? "Scroll for more"
                : sticky
                  ? "Pinned to target"
                  : "Alt to keep open"}
            </span>
          </div>
        </div>
      )}
      {metadata && !nativeTitle && (
        <div className="tx-hover-metadata-grid">
          <span {...inspect(/full hierarchical path/)}>
            Path <b>tb_chip_x.dut.data_valid</b>
          </span>
          <span {...inspect(/bit width|width/)}>
            Width <b>1 bit</b>
          </span>
          <span {...inspect(/type/)}>
            Type <b>{hasState(state, "unknown") ? "unknown" : "logic"}</b>
          </span>
          <span {...inspect(/direction/)}>
            Direction <b>output</b>
          </span>
        </div>
      )}
      {hasState(state, "nested-open") && (
        <div className="tx-nested-hover" {...inspect(/child hover/)}>
          <strong>Nested symbol</strong>
          <p>Child hover lifetime belongs to the parent hover.</p>
          <span {...inspect(/nested target/)}>data_valid</span>
        </div>
      )}
      {node.elements.some((e) => /focus sentinels/i.test(e.name)) && (
        <span
          className="tx-focus-sentinel-marker"
          {...inspect(/focus sentinels/)}
        >
          Focus boundary
        </span>
      )}
      {edge && (
        <div className="tx-placement-note">
          <Icon name="layout" />
          Repositioned inside viewport
        </div>
      )}
    </SpecimenOwnerFrame>
  );
}
