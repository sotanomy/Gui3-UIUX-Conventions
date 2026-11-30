import { Field, Film, Frame, Glyph, Group, Rail, type MotionProps } from "./WorkspaceParts";

export function PremiereProperties({ state, bind }: MotionProps) {
  const audio = state === "audio", multi = state === "shared" || state === "mixed";
  return <Frame title="Properties">
    <div className="mo-split-ui">
      <div className="mo-source-area">
        <div className="mo-subhead">Program · Ridge sequence</div>
        <Film />
        <Rail audio={audio} multi={multi} />
      </div>
      <div className="mo-side">
        <div className="mo-subhead" {...bind(0)}>
          <Glyph name={audio ? "unmute" : "file-media"} />{multi ? "2 clips selected" : audio ? "Location tone.wav" : "Ridge 01.mov"}</div>
        {audio ? <Group title="Audio">
          <Field label="Volume" hit={bind(3)}>
            <i className="mo-slider" />−3 dB</Field>
          <Field label="Pan" hit={bind(4)}>
            <i className="mo-slider" />0</Field>
        </Group> : <>
          <Group title="Transform" hit={bind(1)}>
            <Field label="Position">960 · 540</Field>
            <Field label="Scale" hit={bind(2)}>{state === "mixed" ? "—" : "100.0 %"}</Field>
            <Field label="Rotation">0.0°</Field>
          </Group>
          <Group title="Opacity">
            <Field label="Opacity">100 %</Field>
          </Group>
        </>}
      </div>
    </div>
  </Frame>;
}
