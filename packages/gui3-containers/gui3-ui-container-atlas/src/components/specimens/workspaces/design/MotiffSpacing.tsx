import type { RenderProps } from "../../ContainerSpecimen";
import { ArtTitle, Field, Frame } from "./Frame";

export function MotiffSpacing({state, bind}: RenderProps) {
  const edges = state === "independent";
  return <Frame product="Motiff" file="Library / Assets" panel={<>
    <h4>Design</h4><h5>Auto layout</h5><div {...bind(1)}><Field label="Gap" value="16"/></div>
    <div {...bind(3)}><h5>Padding</h5>{(edges ? [["Top","12"],["Right","12"],["Bottom","12"],["Left","32"]] : [["Horizontal","12"],["Vertical","12"]]).map(([k,v])=><Field key={k} label={k} value={v}/>)}</div>
  </>}>
    <div className="wd-art"><ArtTitle>Asset browser</ArtTitle>
    <div className={`wd-asset-frame ${edges ? "wd-edge" : ""}`} {...bind(0)}>
      <div className="wd-asset-row"><span className="wd-asset-mark">A</span><b>Typography</b></div>
      {state==="hover" ? <div className="wd-gap wd-gap-hover" {...bind(2)}><span>16</span></div> : <div className="wd-gap"/>}
      <div className="wd-asset-row"><span className="wd-asset-mark">◇</span><b>Primitives</b></div>
    </div></div>
  </Frame>;
}
