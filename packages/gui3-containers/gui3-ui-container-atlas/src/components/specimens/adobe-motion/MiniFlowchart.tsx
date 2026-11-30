import { CompositionArt, Frame, Glyph, Rail, type MotionProps } from "./WorkspaceParts";

export function MiniFlowchart({ state, bind }: MotionProps) {
  const sorted = state === "reordered", open = state !== "closed";
  return <Frame title="Composition" app="Ae">
    <div className="mo-subhead">
      <span {...bind(0)}>Title assembly</span> <Glyph name="chevron-right" />
    </div>
    <CompositionArt />
    <Rail comp />
    {open && <div className="mo-flow">
      <div className="mo-flow-inputs">{(sorted ? ["Shapes", "Accent"] : ["Accent", "Shapes"]).map((name) =>
        <div key={name} className={`mo-flow-node ${name === "Shapes" && state === "candidate" ? "candidate" : ""}`} {...bind(1)}>{name}{name === "Shapes" && <small {...bind(2)}>(2)</small>}</div>)}</div>
      <div className="mo-flow-link" {...bind(3)}>
        <Glyph name="arrow-right" />
      </div>
      <div className="mo-flow-node current" {...bind(0)}>Title assembly</div>
      <div className="mo-flow-link" {...bind(3)}>
        <Glyph name="arrow-right" />
      </div>
      <div className="mo-flow-node output" {...bind(4)}>Main edit</div>
    </div>}
  </Frame>;
}
