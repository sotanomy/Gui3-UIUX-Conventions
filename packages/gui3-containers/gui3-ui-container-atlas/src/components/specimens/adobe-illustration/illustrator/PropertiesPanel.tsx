import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { Artwork, StudioFrame } from "../StudioFrame";

export function PropertiesPanel({state,bind}:RenderProps) {
  const isText = state === "text" || state === "expanded";
  const isMixed = state === "multiple";
  const fields = isText ? [["Font", "Inter"], ["Size", "32 pt"]] :
    isMixed ? [["Width", "128 px"],["Height", "82 px"]] :
    [["Units", "Pixels"],["Artboard", "1"]];
  const panel = <div className="ais-panel">
    <div className="ais-panel-title">Properties<Icon name="menu"/></div>
    <div className="ais-target" {...bind(0)}><Icon name={isText ? "text-size" : isMixed ? "group-by-ref-type" : "layout"}/>{isText ? "Type" : isMixed ? "Mixed Objects" : "No Selection"}</div>
    <div className="ais-section"><strong {...bind(1)}>{isText ? "Character" : isMixed ? "Transform" : "Document"}</strong>
      {fields.map(([label,v])=><div className="ais-value-row" key={label}><span>{label}</span><b {...bind(2)}>{v}</b></div>)}
      {state === "expanded" && <><div className="ais-value-row"><span>Leading</span><b {...bind(2)}>38 pt</b></div><div className="ais-value-row"><span>Tracking</span><b {...bind(2)}>20</b></div></>}
      <div className="ais-more"><span {...bind(4)}><Icon name="ellipsis"/></span></div>
    </div>
    <div className="ais-section ais-quick"><strong {...bind(1)}>Quick Actions</strong><span {...bind(3)}>{isText ? "Create Outlines" : isMixed ? "Group" : "Document Setup"}</span></div>
  </div>;
  return <StudioFrame product="Illustrator" documentName="Form study.ai" panel={panel}>
    <Artwork variant="illustrator" selected={isMixed}/>
    {isText && <div className="ais-type-selection">Forma<span/></div>}
  </StudioFrame>;
}
