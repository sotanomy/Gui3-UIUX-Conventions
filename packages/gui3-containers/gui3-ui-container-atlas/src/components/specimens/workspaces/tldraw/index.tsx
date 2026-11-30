import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import "./drawing.css";

export function Specimen({node,state,bind}:RenderProps) {
  const camera = node.id === "tldraw.camera";
  const near = camera && state === "selection";
  const multiple = !camera && state !== "single";
  const shared = state === "shared";
  const bounds = multiple ? {x:37,y:35,width:184,height:98} : {x:46,y:65,width:70,height:51};
  return <div className="tl-example">
    <div className="tl-title"><Icon name="edit"/> Page 1</div>
    <div className="tl-workarea">
      <div className="tl-drawing" {...(camera ? bind(0) : {})}>
        <svg viewBox={near ? "17 42 130 96" : state==="menu" ? "15 20 222 140" : "0 0 270 169"} preserveAspectRatio="xMidYMid meet" className="tl-art">
          <path d="M110 90 Q133 92 150 69" fill="none" stroke="#574b6c" strokeWidth="2" strokeDasharray="4 2"/>
          <rect x="48" y="67" width="66" height="47" rx="8" fill="#b1a2ec" stroke="#574680" strokeWidth="2"/>
          <path d="M148 65 L178 39 L208 65 L178 91 Z" fill={shared ? "#b1a2ec" : "#efab93"} stroke={shared ? "#574680" : "#8d5945"} strokeWidth="2"/>
          <path d="M153 114 Q165 90 181 115 T211 116" fill="none" stroke="#697d80" strokeWidth="2"/>
          <g {...bind(camera ? 1 : 0) as React.SVGAttributes<SVGGElement>}>
            <rect {...bounds} fill="transparent" stroke="#4268dc" strokeWidth="1"/>
            {[[0,0],[1,0],[0,1],[1,1]].map(([x,y])=><rect key={x+"-"+y} x={bounds.x+x*bounds.width-2} y={bounds.y+y*bounds.height-2} width="4" height="4" fill="#fff" stroke="#4268dc" strokeWidth=".9"/>)}
          </g>
        </svg>
        {camera && <><span className="tl-zoom" {...bind(2)}><Icon name="search"/>{near ? "180%" : state==="fit" ? "88%" : "100%"}<Icon name="chevron-down"/></span>
          {state==="menu" && <div className="tl-menu" {...bind(3)}>{["Zoom in","Zoom out","Zoom to 100%","Zoom to fit","Zoom to selection"].map(label=><div key={label}>{label}</div>)}</div>}</>}
      </div>
      {!camera && <div className="tl-properties" {...bind(1)}><strong>Styles</strong><span>Color</span><b {...bind(2)}>{state==="mixed" ? "Mixed" : "Violet"}</b>
        <div className="tl-swatches" {...bind(3)}>{["#a597d8","#d9987e","#91b8ad","#e3c874"].map((c,i)=><i key={c} style={{background:c}}>{i===0&&state!=="mixed" ? "✓" : ""}</i>)}</div></div>}
    </div>
  </div>;
}
