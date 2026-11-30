import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { CraftPaper, DocumentFrame, guide, kit, ShoreMap } from "./DocumentParts";

export function CraftNestedCard({state,bind}:RenderProps) {
  const opened=state==="opened";
  return <DocumentFrame app="Craft" title={opened?kit:guide}><div className="dw-craft-canvas">
    {opened?<><div className="dw-path" {...bind(4)}><Icon name="chevron-left"/>{guide} / {kit}</div><CraftPaper child attrs={bind(3)}/></>:
      <CraftPaper attrs={bind(0)}>
        {state==="card"?<div className="dw-craft-card" {...bind(2)}><ShoreMap/><div><strong>{kit}</strong><small>Field notebook, hand lens and tide chart.</small></div></div>:
        <div className="dw-page-link" {...bind(1)}><Icon name="file"/> {kit}<Icon name="chevron-right"/></div>}
        <p>Return to the access steps before the water turns.</p>
      </CraftPaper>}
  </div></DocumentFrame>;
}
