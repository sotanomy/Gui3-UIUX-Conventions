import { affineSource, pageGuide, part, record, state } from "./record";
export const noteVisibility = record({
  id:"affine.note-visibility", title:"Note visibility across views", group:"Document views", pattern:"panel",
  description:"The note model admits three visibility values. A paired Page and Edgeless specimen makes each value’s consequence visible.",
  purpose:"Specify whether a note participates in the reading document, the spatial canvas, or both.",
  states:[
    state("both","Both views","Give Survey log the shared visibility value.","Survey log appears under the same title in both projections.","Each view contains the note once."),
    state("canvas-only","Edgeless only","Set Survey log to Edgeless only.","The canvas retains the note while the page flows directly to Access route.","The missing note leaves no empty paragraph in the page."),
    state("page-only","Page only","Set Survey log to Page only.","The reading sequence includes the note. The board retains its other spatial note.","Survey log is absent from the canvas.")
  ],
  elements:[
    part("mode-value","Visibility setting","radiogroup","Above the two projected views.","Three labeled choices in the authored comparison.","Read the display policy stored on the selected note."),
    part("page-projection","Page projection","document","Left side of the comparison.","A narrow reading column.","Reflow the visible sections when a note leaves the page."),
    part("canvas-projection","Edgeless projection","region","Right side of the comparison.","Bounded preview of the spatial canvas.","Retain the placement of other visible notes."),
    part("target-note","Survey log note","group","Inside either visible projection.","A named block, presented as a section or a card.","Follow the same note across the two views.")
  ],
  placement:"The atlas juxtaposes both projections to make the model value inspectable.",sizing:"Keep the sample note legible in the page and in the board.",overflow:"Let visible page blocks close gaps naturally. Keep the canvas coordinate system stable.",keyboard:"Atlas state selection and inspection are keyboard accessible. The paired comparison is authored.",implementation:"A visibility command resolves a note ID and updates displayMode. Changing from or to Edgeless-only also changes order relative to the page-visible group.",
  sources:[affineSource("NoteDisplayMode · three model values","blocksuite/affine/model/src/consts/note.ts",38,42,"The enum defines both, doc and edgeless."),affineSource("changeNoteDisplayMode · reorder and update","blocksuite/affine/blocks/note/src/commands/change-note-display-mode.ts",26,57,"The command finds the visibility boundary, moves the affected block where required and sets its displayMode."),pageGuide], related:["affine.document-mode"]
});
