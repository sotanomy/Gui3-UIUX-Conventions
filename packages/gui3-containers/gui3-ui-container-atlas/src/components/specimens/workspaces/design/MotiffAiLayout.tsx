import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { ArtTitle, Frame } from "./Frame";

export function MotiffAiLayout({state, bind}: RenderProps) {
  const grouped = state !== "freeform";
  const temporary = state === "temporary";
  return <Frame product="Motiff" file="Reading list" tool={<span className={temporary ? "wd-active-tool" : ""} {...bind(0)}><Icon name="sparkle"/> {temporary ? "AI Layout active" : "AI Layout"}</span>} panel={<>
    <h4>Layers</h4><div className="wd-layer-tree" {...bind(2)}>
      <b><Icon name="device-mobile"/> Reading list</b>
      {["Field guide", "City notes"].map((name, index) => <div key={name}>
        {grouped && <strong className={temporary ? "wd-temporary-tree" : ""}><Icon name="layout"/> Row {index + 1}</strong>}
        <span className={grouped ? "wd-nested" : ""}>T &nbsp;{name}</span>
        <span className={grouped ? "wd-nested" : ""}>─ &nbsp;Divider</span>
      </div>)}
    </div>
    {temporary && <div className="wd-exit" {...bind(3)}>Exit AI Layout<br/><b>Exit and save layout</b></div>}
  </>}>
    <div><ArtTitle>Mobile / reading list</ArtTitle>
      <div className="wd-mobile" {...bind(1)}><small>READING ROOM</small><h3>On the shelf</h3>
        {["Field guide","City notes"].map((title, i) => <div key={title} className={`wd-mobile-row ${temporary ? "wd-inferred" : ""}`}>
          <span className={`wd-cover wd-cover-${i}`}></span><span><b>{title}</b><br/><small>Volume 0{i+1}</small></span></div>)}
      </div></div>
  </Frame>;
}
