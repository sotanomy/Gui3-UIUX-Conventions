import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { StudioFrame, Artwork } from "../StudioFrame";
import { LayerStack } from "./LayerStack";

function FilterArtwork({ texture }: {texture: boolean}) {
  return <div className={`ps-effect-art${texture ? " has-texture" : ""}`}>
    <Artwork variant="photoshop" tone="filtered" />
  </div>;
}

export function FilterGallery({ state, bind }: RenderProps) {
  const applied = state === "applied";
  const stacked = state !== "preview";
  const bypassed = state === "bypassed";
  const active = stacked ? "Texturizer" : "Diffuse Glow";
  if (applied) return <StudioFrame product="Photoshop" documentName="Field study.psd" panel={<LayerStack selectedName="Foreground" rowProps={bind(7)}/>}>
    <div className="ps-filter-result"><FilterArtwork texture /></div>
  </StudioFrame>;
  return <StudioFrame product="Photoshop" documentName="Field study.psd">
    <div className="ps-gallery">
      <div className="ps-dialog-title"><b>Filter Gallery</b><span>Field study.psd</span></div>
      <div className="ps-gallery-regions">
        <div className={`ps-gallery-preview ps-gallery-${state}`} {...bind(0)}><FilterArtwork texture={stacked && !bypassed} /><small>66.7%</small></div>
        <div className="ps-filter-browser">
          <div className="ps-filter-folder" {...bind(1)}><Icon name="chevron-down"/>{stacked ? "Texture" : "Distort"}</div>
          <div className="ps-filter-thumbnails">{(stacked ? ["Grain","Mosaic Tiles","Texturizer"] : ["Diffuse Glow","Glass","Ocean Ripple"]).map((f,i)=>
            <span key={f} className={f===active ? "ps-filter-selected" : ""} {...bind(2)}><i className={`ps-texture ps-tex-${i}`}/>{f}</span>)}</div>
        </div>
        <div className="ps-settings-column">
          <div className="ps-gallery-actions"><span className="ps-okay" {...bind(6)}>OK</span><span>Cancel</span></div>
          <div className="ps-filter-settings" {...bind(3)}><b>{active}</b>{(stacked ? ["Scaling","Relief"] : ["Graininess","Glow amount"]).map((label,i)=><div key={label}>{label}<i className={`ps-slider ps-slider-${i}`}/></div>)}</div>
          <div className="ps-stack" {...bind(4)}>{(stacked ? ["Texturizer","Diffuse Glow"] : ["Diffuse Glow"]).map((label,i)=><div key={label}><span className="ps-stack-eye" {...bind(5)}>{!bypassed || i===1 ? <Icon name="eye"/> : <span className="ps-eye-empty"/>}</span>{label}</div>)}</div>
        </div>
      </div>
    </div>
  </StudioFrame>;
}
