import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { ArtTitle, Field, Frame } from "./Frame";

export function PenpotInspect({state, bind}: RenderProps) {
  const code=state==="code";
  const distance=state==="distance";
  return <Frame product="Penpot" file="Identity / Headline" tool={<><Icon name="inspect"/> Inspect</>} panel={<>
    <div className="wd-tabs" {...bind(3)}><b className={!code ? "wd-on" : ""}>Info</b><b className={code ? "wd-on" : ""}>Code</b></div>
    {code ? <div {...bind(4)} className="wd-code"><h5>CSS</h5><pre>{".title {\n  font-size: 20px;\n  font-weight: 600;\n}"}</pre><h5>HTML</h5><pre>{"<h2 class=\"title\">\n  Foundry\n</h2>"}</pre></div>
      : <><h5>Title</h5><Field label="Size" value="20 px"/><Field label="Weight" value="600"/><Field label="Fill" value="#262A31"/></>}
  </>}>
    <div className="wd-art"><ArtTitle>Masthead / title</ArtTitle>
      <div className="wd-inspect-art"><small>TYPE STUDY &nbsp; 001</small><div className="wd-inspect-line">
        <b className="wd-title" {...bind(0)}>Foundry</b>
        {distance ? <span className="wd-measure" {...bind(2)}><b>16</b></span> : <span className="wd-spacer"/>}
        <span className={`wd-tag ${distance ? "wd-tag-hover" : ""}`} {...bind(1)}>Draft</span>
      </div></div>
    </div>
  </Frame>;
}
