import { Chip, Frame, Glyph, type MotionProps } from "./WorkspaceParts";

export function GraphEditor({ state, bind }: MotionProps) {
  const opts = state === "options", speed = state === "speed", ref = state === "reference";
  return <Frame title="Graph Editor" app="Ae">
    <div className="mo-subhead">
      <Glyph name="symbol-property" /> Transform / Position</div>
    <div className="mo-chart">
      <div className="mo-chart-caption">{speed ? "Speed · px/sec" : "Value · px"}</div>
      <svg viewBox="0 0 400 130" preserveAspectRatio="none" role="img" aria-label={speed ? "Speed curve against time" : "Value of the animated property against time"}>
        <g stroke="#4b4e58" strokeWidth=".6">{[20, 45, 70, 95, 120].map(y =>
          <path d={`M0 ${y}H400`} key={y} />)}{[20, 80, 140, 200, 260, 320, 380].map(x =>
            <path d={`M${x} 0V130`} key={x} />)}</g>
        {ref && <path d="M10 114C50 114 86 26 137 25S238 112 296 110L390 110" fill="none" stroke="#afadbf" strokeDasharray="5 3" strokeWidth="2" />}
        <path d={speed ? "M10 112C54 112 83 25 134 24S240 109 299 110H390" : "M10 112C89 112 118 116 174 74S268 29 313 26L390 26"} fill="none" stroke="#f2ab63" strokeWidth="3" />
      </svg>
      <span className={`mo-keypoint ${speed ? "speed" : ""}`} {...bind(3)} />
      {ref && <span className="mo-y-axis" {...bind(4)}>160<br />80<br />0</span>}
    </div>
    <div className="mo-commandbar">
      <Chip name="graph-line" active hit={bind(0)}>Graph Type and Options</Chip>
      <span className="mo-time">00:00:02:16</span>
    </div>
    {opts && <div className="mo-menu mo-graph-menu">
      <div>Auto-Select Graph Type</div>
      <div className="mo-picked" {...bind(1)}>
        <Glyph name="check" /> Edit Value Graph</div>
      <div {...bind(1)}>Edit Speed Graph</div>
      <div {...bind(2)}>Show Reference Graph</div>
    </div>}
  </Frame>;
}
