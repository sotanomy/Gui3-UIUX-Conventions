import type { RenderProps } from "../../ContainerSpecimen";
import { ArtTitle, Field, Frame } from "./Frame";

export function MotiffAutoLayout({state, bind}: RenderProps) {
  const hug = state === "hug";
  const fill = state === "fill";
  const policy = hug ? "Hug contents" : fill ? "Fill container" : "Fixed width";
  return <Frame product="Motiff" file="Library / Navigation" panel={<>
    <h4>Design</h4><p className="wd-kicker">{hug ? "Parent row" : "Text child"}</p>
    <h5>Auto layout</h5><div {...bind(2)}><Field label="Width" value={policy}/></div>
    <div {...bind(3)}><Field label="W" value={hug ? "128" : fill ? "152" : "72"}/></div>
    <Field label="Height" value="Hug contents"/>
  </>}>
    <div className="wd-art"><ArtTitle>Navigation / library</ArtTitle>
      <div className={`wd-sizing wd-sizing-${state}`} {...bind(0)}>
        <span className="wd-square">L</span><span className="wd-text-child" {...bind(1)}>Library</span>
      </div>
    </div>
  </Frame>;
}
