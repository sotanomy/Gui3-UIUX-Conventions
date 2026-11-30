import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { CraftPaper, DocumentFrame, guide } from "./DocumentParts";

export function CraftWindowTabs({state,bind}:RenderProps) {
  const names=state==="reordered"?["Survey log",guide]:[guide,"Survey log"];
  return <DocumentFrame app="Craft" title="Fieldwork · Windows">
    <div className="dw-window">
      <div className="dw-window-strip" {...bind(0)}>{names.map(name=><span key={name} className={name===guide?"is-active":""} {...(name===guide?bind(1):{})}><Icon name="file"/>{name}</span>)}{state==="overflow"&&<span className="dw-window-more"><Icon name="chevron-down"/></span>}</div>
      <div className="dw-craft-canvas"><CraftPaper attrs={bind(4)}/></div>
      {state==="overflow"&&<div className="dw-pop dw-pop-end" {...bind(2)}><strong>Open tabs</strong><div>Sketchbook</div><div>Route photos</div><div>Glossary</div></div>}
      {state==="context-menu"&&<div className="dw-pop" {...bind(3)}><div>Duplicate document</div><div>Move to another window</div><hr/><div>Close other tabs</div><div>Reopen closed tab</div></div>}
    </div>
  </DocumentFrame>;
}
