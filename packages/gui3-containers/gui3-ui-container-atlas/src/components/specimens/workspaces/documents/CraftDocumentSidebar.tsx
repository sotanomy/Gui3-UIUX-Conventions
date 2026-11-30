import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Chip, CraftPaper, DocumentFrame, guide, kit } from "./DocumentParts";

export function CraftDocumentSidebar({state,bind}:RenderProps) {
  const folders=state==="folders",nested=state==="nested";
  const rows=folders?["Research","Guides",guide]:[guide,kit,"Access route"];
  return <DocumentFrame app="Craft" title={nested?kit:guide}><div className="dw-craft-side-shell">
    <div className="dw-craft-side"><div className="dw-toggle" {...bind(0)}><Chip active={folders}>Folders</Chip><Chip active={!folders}>Document</Chip></div>
      <div className="dw-branch" {...bind(folders?1:2)}><small>{folders?"WORKSPACE":"DOCUMENT"}</small>{rows.map((name,i)=>{
        const active=name===(nested?kit:guide);
        return <div key={name} className={`dw-branch-row ${active?"is-active":""}`} style={{paddingLeft:folders?6+8*i:i?13:5}} {...(active?bind(3):{})}>
          <Icon name={folders&&i<2?"folder-opened":i===0?"notebook":"file"}/><span>{name}</span></div>;
      })}</div></div><div className="dw-craft-canvas"><CraftPaper child={nested} attrs={bind(4)}/></div>
  </div></DocumentFrame>;
}
