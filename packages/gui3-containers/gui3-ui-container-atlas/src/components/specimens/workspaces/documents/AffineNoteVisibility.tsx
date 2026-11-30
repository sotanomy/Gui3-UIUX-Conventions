import type { RenderProps } from "../../ContainerSpecimen";
import { Chip, DocumentFrame, NoteBlock, ShoreMap } from "./DocumentParts";

export function AffineNoteVisibility({state,bind}:RenderProps) {
  return <DocumentFrame app="AFFiNE" title="Survey log · Note visibility">
    <div className="dw-visibility-lab">
      <div className="dw-mode-row" {...bind(0)}><strong>Show note in</strong><div className="dw-toggle"><Chip active={state==="both"}>Both</Chip><Chip active={state==="page-only"}>Page</Chip><Chip active={state==="canvas-only"}>Edgeless</Chip></div></div>
      <div className="dw-twin">
        <div className="dw-project-page" {...bind(1)}><small>PAGE</small><h3>Survey plan</h3><NoteBlock name="Approach">Follow the coastal path.</NoteBlock>
          {state!=="canvas-only"&&<NoteBlock name="Survey log" attrs={bind(3)}>Collect field observations.</NoteBlock>}<NoteBlock name="Access route">Use the east entrance.</NoteBlock></div>
        <div className="dw-project-board" {...bind(2)}><small>EDGELESS</small><div className="dw-small-card"><b>Approach</b><ShoreMap/></div>
          {state!=="page-only"&&<div className="dw-small-card dw-visibility-note" {...bind(3)}><b>Survey log</b><p>Collect field observations.</p></div>}</div>
      </div>
    </div>
  </DocumentFrame>;
}
