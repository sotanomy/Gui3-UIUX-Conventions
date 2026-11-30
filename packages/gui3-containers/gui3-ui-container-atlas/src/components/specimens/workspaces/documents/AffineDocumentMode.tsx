import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Chip, DocumentFrame, guide, NoteBlock, ShoreMap } from "./DocumentParts";

export function AffineDocumentMode({state,bind}:RenderProps) {
  const page=state==="page";
  return <DocumentFrame app="AFFiNE" title={guide} tools={<div className="dw-toggle" {...bind(0)}><Chip active={page}>Page</Chip><Chip active={!page}>Edgeless</Chip></div>}>
    {page?<div className="dw-flow" {...bind(1)}><h3>{guide}</h3><NoteBlock name="Tide pools">Record the change at the waterline.</NoteBlock><ShoreMap/><NoteBlock name="Access route">Enter by the eastern steps.</NoteBlock></div>:
    <div className="dw-board-wrap"><div className="dw-board">
      <div className="dw-float-note dw-note-a" {...bind(2)}><strong>Tide pools</strong><ShoreMap/><p>Record the change at the waterline.</p><span className="dw-note-no" {...bind(3)}>1</span></div>
      <div className="dw-float-note dw-note-b" {...bind(2)}><strong>Access route</strong><p>Enter by the eastern steps.</p><span className="dw-note-no" {...bind(3)}>2</span></div>
    </div>
    {state==="outline"&&<div className="dw-side" {...bind(4)}><b>Outline</b><div className="dw-side-cap">Notes</div><div><Icon name="list-ordered"/> Tide pools</div><div><Icon name="list-ordered"/> Access route</div></div>}</div>}
  </DocumentFrame>;
}
