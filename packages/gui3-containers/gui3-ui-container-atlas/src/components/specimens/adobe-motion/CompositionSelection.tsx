import { Glyph } from "./WorkspaceParts";

export type CompositionLayer = "Title" | "Shape layer 1";

const bounds = {
  Title: { x: 25, y: 96, width: 165, height: 29 },
  "Shape layer 1": { x: 126, y: 20, width: 76, height: 76 },
};

export function CompositionSelection({ layer }: { layer: CompositionLayer }) {
  const {x, y, width, height} = bounds[layer];
  return <div className="mo-composition">
    <svg viewBox="0 0 240 146" role="img" aria-label={`Title assembly with ${layer} selected`}>
      <rect width="240" height="146" fill="#343742" />
      <path d="M27 82 59 27H94L61 82Z" fill="#f3aa6c" />
      <circle cx="164" cy="58" r="36" fill="#ef9955" stroke="#efc9a7" strokeWidth="2" />
      <text x="28" y="118" fill="#f4ebe6" fontFamily="Source Sans 3,system-ui,sans-serif" fontWeight="600" fontSize="19">Field Assembly</text>
      <g fill="#d9cbff" stroke="#d9cbff">
        <rect x={x} y={y} width={width} height={height} strokeWidth="1" fill="none" />
        {[[x,y],[x+width,y],[x,y+height],[x+width,y+height]].map(([xx,yy]) =>
          <rect key={xx + "-" + yy} x={xx-2} y={yy-2} width="4" height="4" stroke="none" />)}
      </g>
    </svg>
  </div>;
}

export function CompositionLayerTimeline({ layer }: { layer: CompositionLayer }) {
  return <div className="mo-layer-timeline">
    <div className="mo-layer-ruler"><span>Layers</span><span>0 s</span><span>2 s</span><span>4 s</span></div>
    {(["Title","Shape layer 1"] as const).map(name =>
      <div key={name} className={`mo-layer-lane ${name === layer ? "is-selected" : ""}`}>
        <span><Glyph name={name === "Title" ? "symbol-text" : "symbol-misc"} />{name}</span>
        <i />
      </div>
    )}
  </div>;
}
