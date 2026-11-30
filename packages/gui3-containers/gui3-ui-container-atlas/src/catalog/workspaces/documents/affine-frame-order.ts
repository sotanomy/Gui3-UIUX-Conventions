import { affineSource, pageGuide, part, record, state } from "./record";
export const frameOrder = record({
  id:"affine.frame-order",title:"Frame sequence and presenter",group:"Canvas navigation",pattern:"panel",
  description:"The frame panel orders an Edgeless presentation independently of the positions of its frames. The presenter follows that order.",
  purpose:"Reuse a spatial board as an ordered walkthrough without rearranging its canvas.",
  states:[
    state("frames","Frame list","Open the Frames tab beside an Edgeless board.","Two frame thumbnails appear in their initial presentation order.","Approach is first and Survey is second."),
    state("reordered","Sequence changed","Move Survey ahead of Approach in the panel.","The sequence shows Survey first while the frame positions on the board stay put.","The canvas maintains the original left and right positions."),
    state("presenting","Present frame","Enter presentation mode at the first frame of the revised order.","Survey fills the stage with the navigator showing one of two.","The current frame title and count agree with the revised list.")
  ],
  elements:[
    part("frame","Spatial frame","group","On the Edgeless board.","A titled rectangle around presentation content.","Group the content of one slide in the shared canvas."),
    part("sequence","Frame sequence","list","In the right-side Frames panel.","An ordered stack of thumbnail rows.","Review the sequence independent of spatial placement."),
    part("frame-item","Frame row","listitem","Inside the ordered frame list.","A title, thumbnail and sequence index.","Move a selected frame to a new presentation position."),
    part("presenter","Presentation viewport","region","Across the editing surface during presentation.","A single fitted frame.","Display the frame selected by the presentation navigator."),
    part("navigator","Frame navigator","toolbar","Near the bottom of the presented content.","A compact group with previous, title, count and next.","Follow the presentation order one frame at a time.")
  ],
  placement:"Dock the sequence beside the canvas. Let presentation use the available stage.",sizing:"The navigator count remains visible when the current frame title is suppressed in a dense toolbar.",overflow:"Long sequences belong in the frame list, independently of canvas movement.",keyboard:"The present tool binds Left and Right to previous and next frame, and Escape to exit.",implementation:"Reordering writes presentationIndex between adjacent frame indices. It does not need to change the frame’s canvas bounds.",
  sources:[pageGuide,affineSource("FramePanelBody._reorderFrames","blocksuite/affine/fragments/frame-panel/src/body/frame-panel-body.ts",299,326,"The reorder routine generates presentation indices between neighboring frames and writes those indices to the selected models."),affineSource("Presentation toolbar · navigation keys","blocksuite/affine/blocks/frame/src/edgeless-toolbar/presentation-toolbar.ts",157,169,"Keyboard navigation is conditional on the active present tool."),affineSource("Presentation toolbar · title and count","blocksuite/affine/blocks/frame/src/edgeless-toolbar/presentation-toolbar.ts",399,429,"The toolbar renders previous and next controls, a frame count, and a title outside dense mode.")],related:["affine.document-mode"]
});
