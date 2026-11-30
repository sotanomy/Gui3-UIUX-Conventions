import { Chip, CompositionArt, Field, Frame, Glyph, Rail, type MotionProps } from "./WorkspaceParts";

export function PreviewPanel({ state, bind }: MotionProps) {
  const key0 = state === "numpad", cache = state === "cache", playing = state === "playing";
  return <Frame title="Preview" app="Ae">
    <div className="mo-split-ui">
      <div className="mo-source-area">
        <div className="mo-subhead">Composition · Title assembly</div>
        <CompositionArt />
        <Rail comp />
      </div>
      <div className="mo-side">
        <div className="mo-commandbar">
          <Chip name="debug-step-back" />
          <Chip name={playing ? "debug-stop" : "play"} active={playing} hit={bind(1)} />
          <Chip name="debug-step-over" />
        </div>
        <Field label="Shortcut" hit={bind(0)}>{key0 ? "Numpad 0" : "Spacebar"} ▾</Field>
        <div className="mo-include">
          <span>Include</span>
          <Glyph name="device-camera-video" />
          <Glyph name="unmute" />
        </div>
        <div className="mo-checkrow" {...bind(2)}>
          <i className={`mo-check ${cache ? "on" : ""}`}>{cache && <Glyph name="check" />}</i>Cache Before Playback</div>
        <Field label="Range" hit={bind(3)}>{key0 ? "Work Area" : "Work Area + Current Time"}</Field>
        <Field label="Play From" hit={bind(4)}>{key0 ? "Start of Range" : "Current Time"}</Field>
        <Field label="Frame Rate">Auto</Field>
      </div>
    </div>
  </Frame>;
}
