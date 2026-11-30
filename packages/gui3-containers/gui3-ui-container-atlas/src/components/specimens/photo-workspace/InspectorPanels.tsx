import type { ReactNode } from "react";
import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

const layerNames = ["Mountain light", "Foreground", "Landforms", "Sky"];
const history = [
  "Open image",
  "Add foreground",
  "Adjust exposure",
  "Brush stroke",
];
function PanelHeading({ children }: { children: ReactNode }) {
  return <header className="pc-panel-heading">{children}</header>;
}

export function Layers({ node, state, bind }: RenderProps) {
  const own = node.id === "photocraft.layers";
  const selected = own && ["selected", "locked", "hidden"].includes(state);
  const expanded = own && ["expanded", "group-expanded"].includes(state);
  const hidden = own && state === "hidden";
  const locked = own && state === "locked";
  const empty = node.id === "photocraft.canvas" && state === "empty";
  return (
    <div className="pc-panel-content" {...bind(0, "photocraft.layers", 0)}>
      <PanelHeading>
        <strong>Layers</strong>
        <Icon name="ellipsis" />
      </PanelHeading>
      {empty ? (
        <p className="pc-message">No active document</p>
      ) : (
        <>
          <div className="pc-row pc-blend">
            <span>Normal</span>
            <span>100%</span>
          </div>
          {layerNames.map((s, i) => (
            <div key={s}>
              <div
                className={
                  "pc-row pc-layer " +
                  (i === (selected ? 1 : 0) ? "pc-picked" : "")
                }
                {...bind(1, "photocraft.layers", 1)}
              >
                <span
                  {...bind(2, "photocraft.layers", 2)}
                  title={i === 1 && hidden ? "Layer hidden" : "Layer visible"}
                >
                  <Icon name={i === 1 && hidden ? "eye-closed" : "eye"} />
                </span>
                <Icon
                  name={
                    i === 2
                      ? expanded
                        ? "folder-opened"
                        : "folder"
                      : "file-media"
                  }
                />
                <span>{s}</span>
                {i === 1 && locked && <Icon name="lock" />}
              </div>
              {i === 2 && expanded && (
                <div
                  className="pc-row pc-child"
                  {...bind(1, "photocraft.layers", 1)}
                >
                  <Icon name="file-media" />
                  Mountain range
                </div>
              )}
            </div>
          ))}
          <div className="pc-panel-tools" {...bind(3, "photocraft.layers", 3)}>
            <Icon name={locked ? "lock" : "unlock"} />
            <Icon name="add" />
            <Icon name="trash" />
          </div>
        </>
      )}
    </div>
  );
}

function History({ state, bind }: RenderProps) {
  return (
    <div className="pc-panel-content" {...bind(0)}>
      <PanelHeading>
        <strong>History</strong>
        <span {...bind(3)}>
          <Icon name="ellipsis" />
        </span>
      </PanelHeading>
      {state === "empty" ? (
        <p className="pc-message">No edits recorded yet.</p>
      ) : (
        <>
          {state === "snapshot" && (
            <div className="pc-row pc-snapshot" {...bind(2)}>
              <Icon name="device-camera" />
              Snapshot 1
            </div>
          )}
          {history.map((s, i) => (
            <div
              key={s}
              className={
                "pc-row " +
                (i === (state === "selected" ? 1 : 3)
                  ? "pc-picked"
                  : state === "selected" && i > 1
                    ? "pc-muted"
                    : "")
              }
              {...bind(1)}
            >
              <Icon name={i === 0 ? "file-media" : "history"} />
              {s}
            </div>
          ))}
        </>
      )}
      <div className="pc-panel-tools" {...bind(2)}>
        <Icon name="device-camera" />
        Create snapshot
      </div>
    </div>
  );
}

function ColorPanel({ state, bind }: RenderProps) {
  const changed = state === "changed";
  return (
    <div className="pc-panel-content" {...bind(0)}>
      <PanelHeading>
        <strong>Color</strong>
        <span {...bind(3)}>
          <Icon name="ellipsis" />
        </span>
      </PanelHeading>
      <div
        className="pc-color-space"
        style={{ backgroundColor: changed ? "#bf7937" : "#458496" }}
      >
        <i style={{ left: changed ? "70%" : "43%" }} />
      </div>
      <div className="pc-color-value" {...bind(1)}>
        <i
          className="pc-color-sample"
          style={{ background: changed ? "#B98456" : "#4D8189" }}
          {...bind(2)}
        />
        <code className={state === "focused" ? "pc-focus" : ""}>
          {changed ? "#B98456" : "#4D8189"}
        </code>
      </div>
      <div className="pc-swatches">
        {["#244751", "#4D8189", "#9cb7b8", "#D7C5A6", "#B98456", "#996746"].map(
          (c) => (
            <i key={c} style={{ background: c }} />
          ),
        )}
      </div>
      {state === "menu-open" && (
        <div className="pc-popup pc-panel-menu" {...bind(3)}>
          <span>Add to swatches…</span>
          <span>Replace swatch…</span>
        </div>
      )}
    </div>
  );
}

function Properties({ state, bind }: RenderProps) {
  return (
    <div className="pc-panel-content" {...bind(0)}>
      <PanelHeading>
        <strong>Properties</strong>
        <Icon name="settings-gear" />
      </PanelHeading>
      {state === "empty" ? (
        <p className="pc-message" {...bind(1)}>
          Select a layer to edit its properties.
        </p>
      ) : (
        <>
          <div className="pc-row" {...bind(1)}>
            <Icon name="file-media" />
            Mountain light
          </div>
          <div className="pc-control-block" {...bind(2)}>
            <span>Exposure</span>
            <strong className={state === "focused" ? "pc-focus" : ""}>
              {state === "changed" ? "+0.65" : "0.00"} EV
            </strong>
            <div className="pc-slider">
              <i style={{ left: state === "changed" ? "72%" : "50%" }} />
            </div>
          </div>
          <div className="pc-panel-tools" {...bind(3)}>
            <Icon name="discard" />
            Reset adjustment
          </div>
        </>
      )}
    </div>
  );
}

const channels = [
  ["Red", "#d48678"],
  ["Green", "#80a790"],
  ["Blue", "#83a7c0"],
] as const;
function Histogram({ state, bind }: RenderProps) {
  const multi = state === "all-channels";
  const plotted = multi ? channels : [["Luminosity", "#80a7ae"]];
  return (
    <div className="pc-panel-content" {...bind(0)}>
      <PanelHeading>
        <strong>Histogram</strong>
        <span {...bind(3)}>
          <Icon name="ellipsis" />
        </span>
      </PanelHeading>
      {state !== "compact" && (
        <div className="pc-row" {...bind(2)}>
          Channel <b>{multi ? "All channels" : "Luminosity"}</b>
        </div>
      )}
      {plotted.map(([label, color], index) => (
        <div className="pc-hist" key={label} {...bind(1)}>
          {multi && <span>{label}</span>}
          <svg
            viewBox="0 0 160 40"
            preserveAspectRatio="none"
            aria-label={label + " distribution"}
            style={{
              height:
                multi || state === "compact"
                  ? 26
                  : state === "expanded"
                    ? 85
                    : 58,
            }}
          >
            <path
              d={
                [
                  "M0 40L9 38 21 28 31 31 44 17 52 21 69 5 78 8 85 19 98 11 107 24 120 22 135 32 150 36 160 39V40Z",
                  "M0 40L15 37 22 33 40 21 48 24 67 12 84 17 92 4 99 9 115 19 130 24 145 34 160 39V40Z",
                  "M0 40L18 38 34 29 52 28 64 14 76 18 85 8 95 13 108 7 120 27 136 23 151 32 160 38V40Z",
                ][index]
              }
              fill={color}
            />
          </svg>
        </div>
      ))}
      {state === "expanded" && (
        <div className="pc-hist-stats">
          Shadows <span>Midtones</span> Highlights
        </div>
      )}
      {state === "cached" && (
        <div className="pc-row" {...bind(3)}>
          <Icon name="refresh" />
          Cached · Refresh
        </div>
      )}
    </div>
  );
}

function Dock(props: RenderProps) {
  const { state, bind } = props;
  const historyTab = ["active-tab", "active"].includes(state);
  const narrow = state === "narrow";
  return (
    <div className="pc-panel-content" {...bind(0)}>
      <div className="pc-dock-tabs">
        <b {...bind(1)}>{historyTab ? "History" : "Layers"}</b>
        {!narrow && <span>{historyTab ? "Layers" : "History"}</span>}
        <span {...bind(2)}>
          <Icon name="close" />
        </span>
        <span {...bind(3)}>
          <Icon name="ellipsis" />
        </span>
      </div>
      {historyTab
        ? history.map((s) => (
            <div key={s} className="pc-row">
              <Icon name="history" />
              {s}
            </div>
          ))
        : layerNames.map((s) => (
            <div key={s} className="pc-row">
              <Icon name="file-media" />
              {s}
            </div>
          ))}
      {state === "overflow" && (
        <div className="pc-popup pc-panel-menu" {...bind(3)}>
          <span>Channels</span>
          <span>Paths</span>
          <span>Properties</span>
        </div>
      )}
    </div>
  );
}

export function InspectorPanels(props: RenderProps) {
  switch (props.node.id) {
    case "photocraft.color":
      return <ColorPanel {...props} />;
    case "photocraft.history":
      return <History {...props} />;
    case "photocraft.histogram":
      return <Histogram {...props} />;
    case "photocraft.properties":
      return <Properties {...props} />;
    case "photocraft.dock":
      return <Dock {...props} />;
    default:
      return <Layers {...props} />;
  }
}
