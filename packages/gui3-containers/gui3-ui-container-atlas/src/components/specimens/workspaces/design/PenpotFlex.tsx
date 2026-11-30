import type { RenderProps } from "../../ContainerSpecimen";
import { ArtTitle, Field, Frame } from "./Frame";

export function PenpotFlex({state, bind}: RenderProps) {
  const absolute=state==="absolute";
  return <Frame product="Penpot" file="Components / Flow" panel={<>
    <h4>Design</h4><p className="wd-kicker">{absolute ? "Child C" : "Board"}</p>
    {absolute ? <div {...bind(3)}><h5>Flex element</h5><Field label="Position" value="Absolute"/></div> : <>
      <h5>Flex layout</h5><Field label="Direction" value="Row"/>
      <div {...bind(1)}><Field label="Wrap" value={state==="wrap" ? "On" : "Off"}/></div>
    </>}
  </>}>
    <div className="wd-art"><ArtTitle>Modules / variants</ArtTitle>
      <div className={`wd-flex-board wd-flex-${state}`} {...bind(0)}>
        {["A","B","C"].map((x,i)=><div key={x} className={`wd-flex-card wd-flex-card-${i}`} {...(i===2 ? bind(2) : {})}>
          <span>{x}</span><i/></div>)}
      </div>
    </div>
  </Frame>;
}
