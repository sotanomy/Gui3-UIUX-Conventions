import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export interface WindowRange {
  start: number;
  end: number;
}
export const fullRange = { start: 0, end: 200 };
const lanes = ["clk", "reset_n", "data_valid", "data[7:0]", "state[2:0]"];
const clockEdges = Array.from({ length: 35 }, (_, index) => (index + 1) * 10);
const signalEdges = [clockEdges, [20], [60, 130, 190, 270]];
const busEdges = [0, 60, 130, 190, 270];
const busValues = [
  ["00", "2A", "3C", "7F", "FF"],
  ["IDLE", "READ", "WAIT", "WRITE", "DONE"],
];

export function validValue(time: number) {
  return signalEdges[2].filter((edge) => edge <= time).length % 2;
}

function Wave({ lane, range }: { lane: number; range: WindowRange }) {
  const span = range.end - range.start;
  if (lane > 2) {
    return (
      <div className="tr-bus">
        {busEdges.map((edge, index) => {
          const from = Math.max(range.start, edge);
          const to = Math.min(range.end, busEdges[index + 1] ?? range.end);
          return (
            to > from && (
              <span
                key={edge}
                style={{ width: ((to - from) / span) * 100 + "%" }}
              >
                {busValues[lane - 3][index]}
              </span>
            )
          );
        })}
      </div>
    );
  }
  const edges = signalEdges[lane];
  let high = edges.filter((edge) => edge <= range.start).length % 2 === 1;
  let path = "M0 " + (high ? 4 : 18);
  for (const edge of edges.filter(
    (edge) => edge > range.start && edge < range.end,
  )) {
    high = !high;
    path += "H" + (edge - range.start) + "V" + (high ? 4 : 18);
  }
  return (
    <svg
      viewBox={"0 0 " + span + " 22"}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d={path + "H" + span}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface PlotProps extends RenderProps {
  range: WindowRange;
  time: number;
  alternate?: number;
  caption?: string;
  active?: boolean;
}
export function SignalPlot({
  node,
  state,
  bind,
  range,
  time,
  alternate,
  caption,
  active,
}: PlotProps) {
  const waveOwner =
    node.id.endsWith(".waveform") || node.id === "surfer.multiview"
      ? node.id
      : node.app + ".waveform";
  const markerOwner =
    node.app === "surfer" ? "surfer.cursor" : "vaporview.markers";
  const plotOwner = node.id === markerOwner ? markerOwner : waveOwner;
  const noLanes =
    node.id.endsWith(".waveform") && ["empty", "loading"].includes(state);
  const marker = (at: number, label: string) => {
    if (at < range.start || at > range.end) return null;
    const fraction = (at - range.start) / (range.end - range.start);
    return (
      <span
        className={"tr-marker " + (label === "B" ? "tr-marker-alt" : "")}
        style={{ left: fraction * 100 + "%" }}
        {...bind(2, waveOwner, 2)}
      >
        <b {...bind(2, markerOwner, 2)}>{label}</b>
      </span>
    );
  };
  return (
    <section
      className={"tr-plot" + (active ? " tr-plot-active" : "")}
      {...bind(0, plotOwner, 0)}
    >
      {caption && (
        <header className="tr-plot-caption" {...bind(3, waveOwner, 3)}>
          <Icon name="layout-panel" />
          {caption}
          {active && <small>Active</small>}
        </header>
      )}
      <div className="tr-ruler" {...bind(3, waveOwner, 3)}>
        <span>Signal</span>
        <div>
          {[0, 0.25, 0.5, 0.75, 1].map((n, i) => (
            <span key={i}>
              {range.start + n * (range.end - range.start)}
              {i === 4 ? " ns" : ""}
            </span>
          ))}
        </div>
      </div>
      {noLanes ? (
        <div className="tr-plot-empty">
          <Icon name={state === "loading" ? "loading" : "pulse"} />
          <strong>
            {state === "loading"
              ? "Loading chip_x.vcd…"
              : "No signals displayed"}
          </strong>
          <span>
            {state === "loading"
              ? "Reading signal transitions"
              : "Add a variable from the hierarchy."}
          </span>
        </div>
      ) : (
        <div className="tr-lanes">
          {lanes.map((name, i) => (
            <div className="tr-lane" key={name} {...bind(1, plotOwner, 1)}>
              <span>{name}</span>
              <div>
                <Wave lane={i} range={range} />
              </div>
            </div>
          ))}
          <div className="tr-markers">
            {marker(time, "A")}
            {alternate != null && marker(alternate, "B")}
          </div>
        </div>
      )}
    </section>
  );
}
