import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Artwork, StudioFrame } from "../StudioFrame";
import { LayerStack } from "./LayerStack";

export function AdjustmentBar({ state, bind }: RenderProps) {
  const setup = state === "setup";
  const bar = setup ? <>
    <span className="ps-bar-group" {...bind(0)}><span>Exposure</span><span>24 px</span><span>50%</span></span>
    <span className="ps-bar-cta" {...bind(1)}>Apply to object</span>
  </> : <>
    <span className="ps-bar-group" {...bind(2)}><span><Icon name="add"/> Add</span><span><Icon name="remove"/> Subtract</span></span>
    <span className={state === "overlay" ? "ps-bar-cta" : ""} {...bind(3)}><Icon name="eye"/> Overlay</span>
    <span {...bind(4)}><Icon name="add"/> Adjustment</span>
  </>;
  return <StudioFrame product="Photoshop" documentName="Field study.psd" panel={<LayerStack state={setup ? undefined : "adjustment"} additional={state === "new-adjustment"}/>}>
    <Artwork variant="photoshop" tone={state === "overlay" ? "overlay" : "normal"}/>
    <div className="ps-brush-cursor"><i/></div>
    <div className="ps-adjustment-bar"><span className="ps-grip" aria-hidden="true">⠿</span>{bar}</div>
  </StudioFrame>;
}
