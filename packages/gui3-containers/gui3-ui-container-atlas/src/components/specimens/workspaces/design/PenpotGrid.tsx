import type { RenderProps } from "../../ContainerSpecimen";
import { ArtTitle, Field, Frame } from "./Frame";

export function PenpotGrid({state, bind}: RenderProps) {
  const area=state==="area";
  const manual=state==="manual";
  const mode=area ? "Area" : manual ? "Manual" : "Auto";
  return <Frame product="Penpot" file="System / Layout" panel={<>
    <h4>Design</h4><h5>{state==="tracks" ? "Grid layout" : "Grid cell"}</h5>
    <div className="wd-mode" {...bind(2)}>{["Auto","Manual","Area"].map(v=><span className={v===mode ? "wd-chosen":""} key={v}>{v}</span>)}</div>
    {area ? <div {...bind(3)}><Field label="Name" value="header"/></div> : manual ?
      <><Field label="Row" value="2"/><Field label="Column" value="1"/></> :
      <><Field label="Columns" value="2"/><Field label="Rows" value="2"/></>}
  </>}>
    <div className="wd-art"><ArtTitle>Dashboard / grid</ArtTitle>
      <div className="wd-track-headers" {...bind(0)}><span>1fr</span><span>1fr</span></div>
      <div className={`wd-grid wd-grid-${state}`} {...bind(1)}>
        {area ? <div className="wd-area">header</div> : <><div>1 / 1</div><div>1 / 2</div></>}
        <div className={manual ? "wd-current-cell" : ""}>2 / 1</div><div>2 / 2</div></div>
    </div>
  </Frame>;
}
