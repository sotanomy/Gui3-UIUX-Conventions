import { Chip, Film, Frame, Glyph, Rail, type MotionProps } from "./WorkspaceParts";

export function ComparisonView({ state, bind }: MotionProps) {
  const comparing = state !== "single", split = state === "split", frame = state === "frame";
  return <Frame title="Program Monitor">
    <div className={`mo-view ${split ? "mo-split-film" : comparing ? "mo-pair-film" : ""}`}>
      <div className="mo-shot">
        <Film cool={frame} fixed={frame} />
        <span>{frame ? "Before" : comparing ? "Reference" : "Program"}</span>
      </div>
      {comparing && <div className="mo-shot">
        <Film cool={!frame} fixed={frame} />
        <span>{frame ? "After" : "Current"}</span>
      </div>}
      {split && <span className="mo-divider" {...bind(3)}>
        <Glyph name="gripper" />
      </span>}
    </div>
    <div className="mo-commandbar">
      {comparing && !frame && <span className="mo-time" {...bind(2)}>00:00:03:08</span>}
      <Chip name="split-horizontal" active={comparing} hit={bind(0)}>Compare</Chip>
      {comparing && <>
        <Chip name="versions" hit={bind(1)}>{frame ? "Frame" : "Shot"}</Chip>
        <Chip name="arrow-swap" hit={bind(4)}>Swap</Chip>
      </>}
    </div>
    <Rail />
  </Frame>;
}
