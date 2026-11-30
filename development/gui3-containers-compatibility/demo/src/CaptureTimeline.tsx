import { useId } from "react";
import { lanes, type Capture } from "./captures.js";

export function CaptureTimeline({ record }: { record: Capture }) {
  const titleId = useId();
  return <figure className="capture-timeline">
    <figcaption><strong>Capture intervals</strong><span>Fixture time · ms</span></figcaption>
    <svg viewBox="0 0 610 127" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{record.label}. {lanes.map((name, i) => name + ": " + record.offsets[i*2] + "–" + record.offsets[i*2+1] + " ms").join(". ")}.</title>
      {[0, 25, 50, 75, 100].map(tick => <g key={tick}>
        <line x1={85 + 5 * tick} x2={85 + 5 * tick} y1={13} y2={104} className="time-grid"/>
        <text x={85 + 5 * tick} y={121} textAnchor="middle">{tick}</text>
      </g>)}
      {lanes.map((lane, index) => {
        const start = record.offsets[2*index], end = record.offsets[2*index+1], y = 24 + index*32;
        return <g key={lane}><text x={0} y={y+4}>{lane}</text><line x1={85} x2={585} y1={y} y2={y} className="lane-track"/>
          <rect x={85+start*5} y={y-7} width={(end-start)*5} height={14} rx={2} className={"pulse lane-" + index}/></g>;
      })}
    </svg>
    <dl className="compact-intervals">{lanes.map((lane,index) =>
      <div key={lane}><dt>{lane}</dt><dd>{record.offsets[index*2]}–{record.offsets[index*2+1]} ms</dd></div>
    )}</dl>
  </figure>;
}
