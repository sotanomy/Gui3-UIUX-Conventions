import type { RenderProps } from "../../ContainerSpecimen";
import { AffineDocumentMode } from "./AffineDocumentMode";
import { AffineNoteVisibility } from "./AffineNoteVisibility";
import { AffineFrameOrder } from "./AffineFrameOrder";
import { CraftNestedCard } from "./CraftNestedCard";
import { CraftDocumentSidebar } from "./CraftDocumentSidebar";
import { CraftWindowTabs } from "./CraftWindowTabs";
import "./documents.css";

const surfaces:Record<string,(p:RenderProps)=>React.JSX.Element>={
  "affine.document-mode":AffineDocumentMode,
  "affine.note-visibility":AffineNoteVisibility,
  "affine.frame-order":AffineFrameOrder,
  "craft.nested-card":CraftNestedCard,
  "craft.document-sidebar":CraftDocumentSidebar,
  "craft.window-tabs":CraftWindowTabs,
};
export function Specimen(props:RenderProps) {
  const Surface=surfaces[props.node.id];
  return Surface?<Surface {...props}/>:null;
}
