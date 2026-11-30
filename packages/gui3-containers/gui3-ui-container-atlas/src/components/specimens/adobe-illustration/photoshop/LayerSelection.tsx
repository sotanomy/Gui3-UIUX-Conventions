import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Artwork, StudioFrame } from "../StudioFrame";
import { LayerStack } from "./LayerStack";

export function LayersPanel({ state, bind }: RenderProps) {
  return <StudioFrame product="Photoshop" documentName="Field study.psd" panel={<LayerStack state={state} bind={bind}/>}>
    <Artwork variant="photoshop" tone={state === "solo" ? "solo" : "normal"}/>
  </StudioFrame>;
}

export function LayerMenu({ state, bind }: RenderProps) {
  return <StudioFrame product="Photoshop" documentName="Field study.psd"
    toolbar={<><span className="ps-tool-selected" {...bind(1)}><Icon name="move"/></span><Icon name="paintcan"/><Icon name="symbol-text"/><Icon name="zoom-in"/></>}
    panel={<LayerStack selectedName={state === "chosen" ? "Sunlight" : "Foreground"} rowProps={bind(3)}/>}>
    <div className="ps-canvas-target" {...bind(0)}><Artwork variant="photoshop" selected={state === "chosen"}/></div>
    {state === "menu" && <div className="ps-pick-menu"><div className="ps-pick-target" aria-hidden="true"/>{["Foreground", "Sunlight", "Sky"].map(name =>
      <span key={name} className={name === "Sunlight" ? "ps-pick-candidate" : ""} {...bind(2)}>{name}</span>)}</div>}
  </StudioFrame>;
}
