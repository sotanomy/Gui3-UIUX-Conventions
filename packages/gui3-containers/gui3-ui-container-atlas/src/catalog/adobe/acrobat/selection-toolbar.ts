import type { ContainerNode } from "../../types";
import { part, state } from "./review-part";

export const selectionToolbar: ContainerNode = {
  id: "acrobat.selection-toolbar", app: "acrobat", title: "Text selection toolbar", group: "Document review", pattern: "toolbar", evidence: "documented",
  description: "A text selection exposes markup actions beside the passage. Add a comment carries the selected passage into a draft that can be posted.",
  purpose: "Attach review feedback to its exact place in a PDF while keeping the passage visible.",
  states: [
    state("ready", "Document ready", "Activate Select text in the Quick action toolbar.", "Review the document with the selection tool active.", "The original text remains readable before an annotation begins.", "floating"),
    state("floating", "Text selected", "Select a passage in the PDF.", "A floating row offers comment, highlight, underline and other selection actions.", "The highlighted phrase and its action row can be identified together.", "draft"),
    state("draft", "Comment draft", "Choose Add a comment and enter review text.", "The draft holds a proposed note and exposes Post beside the document.", "The reviewer can identify both the origin passage and pending note.", "posted"),
    state("posted", "Comment posted", "Choose Post in the comment editor.", "A comment entry appears beside the annotated passage.", "The saved entry contains the submitted text and the draft controls disappear.", "ready"),
  ],
  elements: [
    part("select-tool", "Select text tool", "button", "Sets the pointer to select text or images.", "Quick action toolbar beside the page.", "A compact square tool slot.", "Select text before choosing a markup action.", "Name the tool and expose its active state."),
    part("text-range", "Selected passage", "text", "Anchors the comment to a range in the PDF.", "Within a paragraph on the document page.", "Inline text range with selection fill.", "Select a passage to expose the local actions.", "Retain readable words under selection styling."),
    part("selection-actions", "Floating markup actions", "toolbar", "Groups the next actions for the selection.", "Above the marked phrase in this study.", "A single floating row with small tool targets.", "Choose highlight, underline, or another action for the current range.", "Name the toolbar and all icon actions."),
    part("comment-action", "Add a comment", "button", "Starts feedback on the selected passage.", "In the floating markup row.", "An icon action with its label in the specimen.", "Open the comment editor while retaining the range.", "Associate the action with the selected range."),
    part("draft-field", "Draft comment", "textbox", "Stores the reviewer's pending note.", "In the review pane alongside the sample page.", "Multiline text field above the submission action.", "Type a note before posting it.", "Identify this field as a pending comment."),
    part("post", "Post comment", "button", "Commits the note to the review.", "Under the draft field.", "Compact primary text button.", "Submit the current draft.", "Give the action an explicit submission name."),
    part("posted-entry", "Posted comment entry", "article", "Links the posted annotation and its discussion.", "Comments pane beside the document.", "One author line and a comment body.", "Return to the feedback attached to the passage.", "Read the author's name and note together."),
  ],
  contract: { placement: "Keep passage, selection actions and comment editor in the same document context.",
    sizing: "Reserve space for document text and a readable note editor. The sample panel widths are atlas choices.",
    overflow: "Keep anchored actions inside the available viewport and allow longer notes to wrap.",
    keyboard: "Keyboard focus in the atlas inspects each visible target. Adobe documents selection and Post.",
    accessibility: "Retain a text association between each note and its passage; expose meaningful tool names.",
    implementation: "Store selected range, draft text and posted annotation separately. This specimen uses original review copy." },
  tokens: ["document.surface", "selection.fill", "annotation.mark", "review.panel"],
  sources: [{ title: "Add comments to selected text or images", url: "https://helpx.adobe.com/acrobat/desktop/share-and-review-documents/review-documents/add-comments.html", note: "Adobe documents the Select text tool, floating selection actions, draft entry and Post. Layout and note content are authored." }],
  related: ["acrobat.comments-filter", "photoshop.contextual-task-bar", "illustrator.contextual-task-bar"],
};
