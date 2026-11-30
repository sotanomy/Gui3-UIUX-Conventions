import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { Artwork, StudioFrame } from "../StudioFrame";

export function AppearancePanel({state,bind}:RenderProps) {
  const hidden = state === "hidden";
  const nested = state === "nested";
  const panel = <div className="ais-panel">
    <div className="ais-panel-title">Appearance<Icon name="menu"/></div>
    <div className="ais-target" {...bind(0)}><span className="ais-target-patch"/>{nested ? "Path" : "Group"}</div>
    {!nested && <div className="ais-attr-row ais-contents" {...bind(3)}><Icon name="chevron-right"/>Contents</div>}
    <div className="ais-attr-row" {...bind(1)}><span {...bind(2)}><Icon name={hidden ? "eye-closed" : "eye"}/></span><span className="ais-stroke-swatch"/>Stroke <small>4 pt</small></div>
    {nested && <div className="ais-attr-row" {...bind(1)}><span {...bind(2)}><Icon name="eye"/></span><span className="ais-fill-swatch"/>Fill</div>}
    <div className="ais-attr-row" {...bind(1)}><span {...bind(2)}><Icon name="eye"/></span><em>ƒx</em><u {...bind(4)}>Drop Shadow</u></div>
    <div className="ais-attr-row" {...bind(1)}><span {...bind(2)}><Icon name="eye"/></span><span>Opacity</span><small>100%</small></div>
  </div>;
  return <StudioFrame product="Illustrator" documentName="Form study.ai" panel={panel}>
    <Artwork variant="illustrator"/>
    <div className={"ais-appearance-sample " + (hidden ? "is-hidden" : "")} aria-label="Selected vector shape with stacked appearance attributes"/>
    {state === "settings" && <div className="ais-effect-dialog" {...bind(5)}>
      <strong>Drop Shadow</strong><div><span>Mode</span><b>Multiply</b></div>
      <div><span>Opacity</span><b>55%</b></div><div><span>Blur</span><b>3 pt</b></div>
      <footer><span>Cancel</span><span>OK</span></footer>
    </div>}
  </StudioFrame>;
}
