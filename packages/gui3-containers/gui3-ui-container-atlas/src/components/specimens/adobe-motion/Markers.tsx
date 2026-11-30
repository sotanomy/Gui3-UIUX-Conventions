import { Field, Film, Frame, Glyph, Rail, type MotionProps } from "./WorkspaceParts";

const markerRows = [
  { name: "Cut point", time: "00:00:04:12", color: "#f6bd53" },
  { name: "Sound cue", time: "00:00:07:04", color: "#77c5a1" },
  { name: "Pickup", time: "00:00:12:08", color: "#bb92dc" },
];

export function Markers({ state, bind }: MotionProps) {
  const filtered = state === "filtered", source = state === "source", dialog = state === "dialog";
  return <Frame title="Markers">
    <div className="mo-marker-layout">
      <div className="mo-marker-list">
        <div className="mo-subhead">{source ? "Source · Ridge 01.mov" : "Sequence · Ridge assembly"}</div>
        <div className="mo-filters" {...bind(0)}>{markerRows.map((m, i) =>
          <i key={m.name} style={{ background: m.color }}>{filtered && i === 0 && <Glyph name="check" />}</i>)}</div>
        {(filtered ? markerRows.slice(0, 1) : source ? markerRows.slice(1) : markerRows).map((m, i) =>
          <div className="mo-marker-row" {...bind(1)} key={m.name}>
            <i style={{ background: m.color }} />
            <span>{m.name}</span>
            <span className="mo-time" {...bind(2)}>{source ? ["01:03:07:04", "01:03:12:08"][i] : m.time}</span>
          </div>)}</div>
      <div className="mo-marker-film">
        <Film cool />
        <div className="mo-subhead">{source ? "Source Monitor" : "Program Monitor"}</div>
      </div>
    </div>
    <Rail />
    {dialog && <div className="mo-float" {...bind(3)}>
      <div className="mo-subhead">Marker · 00:00:04:12</div>
      <Field label="Name">Cut point</Field>
      <Field label="Type" hit={bind(4)}>Comment ▾</Field>
      <div className="mo-note">Comments<br />
        <span>Hold for the ridge reveal.</span>
      </div>
    </div>}</Frame>;
}
