import { affineSource, modeGuide, pageGuide, part, record, state } from "./record";
export const documentMode = record({
  id:"affine.document-mode", title:"Page and Edgeless workspace", group:"Document views", pattern:"canvas",
  description:"One field guide appears as flowing text or as independently positioned notes. The right outline recovers reading order on a spatial canvas.",
  purpose:"Switch between reading a document and arranging its notes while keeping the same content and sequence.",
  states:[
    state("page","Page","Open the document in Page mode.","Two sections follow each other down one reading column.","Tide pools precedes Access route."),
    state("edgeless","Edgeless","Switch the document to Edgeless.","This sample starts with two distinct note blocks. The canvas reveals their coordinates and reading indices.","Both section titles match the Page view and retain their reading indices."),
    state("outline","Reading order","Open the right-side note outline in the canvas.","The outline lists the notes in document order alongside their canvas positions.","Each listed name corresponds to a numbered note.")
  ],
  elements:[
    part("mode-switch","Document mode","tablist","At the top of the document.","Two adjacent targets in the illustrated header.","Switch between the linear page and the spatial canvas."),
    part("page-body","Reading column","document","Below the document header.","A single flowing column fitted to the available page width.","Read consecutive note contents in order."),
    part("note","Spatial note","group","At its stored position on the canvas.","A compact card sized around its child blocks.","Place the note independently of neighboring notes."),
    part("order-number","Reading index","text","Below the canvas note.","A short index attached to its owning note.","Match the note to its place in the linear document."),
    part("outline","Note outline","list","Docked on the right of the specimen.","A narrow ordered list beside the spatial view.","Review note order without changing the view.")
  ],
  placement:"Allocate the document owner between the header and the available editing region.",sizing:"Use responsive page width in Page mode and viewport-sized canvas in Edgeless.",overflow:"Long pages scroll vertically. Spatial content can extend beyond the visible canvas.",keyboard:"The AFFiNE local app test exercises Alt+S for mode switching. In the atlas, use the state selector to compare these views.",implementation:"Retain one document block model when changing the view. Treat note order and canvas position as separate values.",
  sources:[pageGuide,modeGuide,affineSource("AFFiNE app E2E · switch mode and repeated Alt+S","tests/affine-local/e2e/change-page-mode.spec.ts",18,59,"Source inspection at 81da59d. The test clicks the editor switch, then separately checks that an odd number of Alt+S presses ends in Edgeless.")],related:["affine.note-visibility","affine.frame-order","craft.nested-card"]
});
