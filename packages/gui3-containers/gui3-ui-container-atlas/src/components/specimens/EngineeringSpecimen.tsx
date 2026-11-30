import type { RenderProps } from "./ContainerSpecimen";
import { Icon } from "../Icon";
import { PhotoEditorSpecimen } from "./PhotoEditorSpecimen";
import {
  SignalPlot,
  fullRange,
  validValue,
} from "./trace-workspace/SignalPlot";
import { SignalSidebar } from "./trace-workspace/SignalSidebar";
import { TraceDataWindow, TraceSearch } from "./trace-workspace/TracePanels";
import "./trace-workspace/trace-workspace.css";

const toolbarActions = [
  ["folder-opened", "Open trace", 1],
  ["zoom-in", "Zoom in", 2],
  ["zoom-out", "Zoom out", 2],
  ["screen-full", "Fit trace", 2],
  ["arrow-left", "Previous transition", 3],
  ["arrow-right", "Next transition", 3],
] as const;

export function EngineeringSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  if (node.app === "photocraft") return <PhotoEditorSpecimen {...props} />;
  const vapor = node.app === "vaporview";
  const toolbar = node.id.endsWith(".toolbar");
  const toolbarOwner = node.app + ".toolbar";
  const marker = node.id === "vaporview.markers";
  const cursor = marker || node.id === "surfer.cursor";
  const markerOwner = vapor ? "vaporview.markers" : "surfer.cursor";
  const multi = node.id === "surfer.multiview";
  const dataWindow = [
    "surfer.logs",
    "surfer.memory",
    "surfer.markers",
    "vaporview.terminal-links",
  ].includes(node.id);
  const search = ["vaporview.search", "vaporview.value-search"].includes(
    node.id,
  );
  const empty = node.id.endsWith(".waveform") && state === "empty";
  const loading = node.id.endsWith(".waveform") && state === "loading";
  const time =
    state === "panned"
      ? 160
      : state === "moving"
        ? 107
        : state === "snapped" || state === "match" || state === "activated"
          ? 60
          : 95;
  const alternate = marker && state === "alternate" ? 130 : undefined;
  const range =
    state === "zoomed"
      ? { start: 60, end: 120 }
      : state === "panned"
        ? { start: 100, end: 300 }
        : fullRange;
  const overflow = toolbar && ["overflow", "overflow-open"].includes(state);
  const hover = toolbar && state === "hover";
  const single = multi && state === "single";
  const split = multi && ["split", "active"].includes(state);
  const treeOwner = node.pattern === "tree";
  return (
    <div
      className="trace-studio"
      data-tree-study={treeOwner || undefined}
      data-window-study={dataWindow || search || undefined}
    >
      <div className="tr-appbar">
        <Icon name="pulse" />
        <strong>{vapor ? "Vaporview" : "Surfer"}</strong>
        <span>chip_x.vcd</span>
        <i className="tr-push" />
        {dataWindow && state === "closed" && (
          <span className="tr-open-window" {...bind(3)}>
            View · {node.title}
          </span>
        )}
      </div>
      <div className="tr-actions" {...bind(0, toolbarOwner, 0)}>
        {toolbarActions
          .slice(0, overflow ? 3 : toolbarActions.length)
          .map(([icon, label, part], i) => {
            const disabled = toolbar && state === "disabled" && i >= 4;
            const focused =
              toolbar &&
              ["keyboard-focus", "focused"].includes(state) &&
              i === 1;
            return (
              <span
                key={icon}
                title={label}
                className={[
                  "tr-action",
                  disabled && "tr-unavailable",
                  focused && "has-focus",
                  hover && i === 1 && "is-hovered",
                ]
                  .filter(Boolean)
                  .join(" ")}
                {...bind(part, toolbarOwner, part)}
                aria-disabled={disabled || undefined}
              >
                <Icon name={icon} />
                {hover && i === 1 && <i className="tr-tip">Zoom in</i>}
              </span>
            );
          })}
        {overflow && (
          <div className="tr-overflow" {...bind(3, toolbarOwner, 3)}>
            <span className="tr-action">
              <Icon name="ellipsis" />
            </span>
            {state === "overflow-open" && (
              <div className="tr-command-list">
                {toolbarActions.slice(3).map(([icon, label]) => (
                  <span key={icon}>
                    <Icon name={icon} />
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        <i className="tr-push" />
        {!loading && !empty && (
          <span className="tr-time" {...bind(3, markerOwner, 3)}>
            <b>{alternate ? "B" : "A"}</b>
            {alternate ?? time} ns
          </span>
        )}
      </div>
      <div className="tr-workarea">
        {!multi && <SignalSidebar {...props} />}
        <div className="tr-viewports">
          <SignalPlot
            {...props}
            range={range}
            time={time}
            alternate={alternate}
            caption={
              multi ? (single ? "Viewport 1 of 1" : "Viewport 1") : undefined
            }
            active={multi && state === "split"}
          />
          {split && (
            <SignalPlot
              {...props}
              range={{ start: 60, end: 120 }}
              time={time}
              caption="Viewport 2"
              active={state === "active"}
            />
          )}
          {multi && state === "default" && (
            <div className="tr-add-view" {...bind(3)}>
              <Icon name="add" />
              Add viewport
            </div>
          )}
        </div>
        {search && <TraceSearch {...props} />}
        {dataWindow && state !== "closed" && <TraceDataWindow {...props} />}
      </div>
      <footer className="tr-status">
        <Icon name={loading ? "loading" : "pulse"} />
        <span>
          {empty ? "0 signals" : loading ? "Reading trace" : "5 signals"}
        </span>
        <span className="tr-push" />
        <span>
          {cursor && state === "moving"
            ? "Dragging A"
            : cursor && state === "snapped"
              ? "A snapped to rising edge"
              : marker && state === "main"
                ? "Main marker A"
                : alternate
                  ? "Δ 35 ns"
                  : toolbar && state === "disabled"
                    ? "Select a lane to navigate edges"
                    : single
                      ? "Single viewport"
                      : range.start + "–" + range.end + " ns"}
        </span>
        {cursor && <code>data_valid = {validValue(alternate ?? time)}</code>}
      </footer>
    </div>
  );
}
