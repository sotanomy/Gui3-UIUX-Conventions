import type { ContainerNode } from "../../types";
import { design, element, state } from "./contracts";
export const reviewComments: ContainerNode = {
  id: "open-design.review-comments",
  app: "open-design",
  title: "Review pins and comment list",
  group: "Canvas review",
  pattern: "sidebar",
  evidence: "documented",
  description:
    "Numbered pins connect comments to the preview. The review list can change order while the pin numbers keep identifying the same comments.",
  purpose:
    "Prioritize feedback in the sidebar without losing its location in the artifact.",
  states: [
    state(
      "listed",
      "Comments listed",
      "Open the comment sidebar for the sample file.",
      "The preview contains two numbered pins. The sidebar lists their corresponding comments.",
      "Both pin numbers match the row numbers, regardless of row position.",
    ),
    state(
      "active",
      "Comment active",
      "Activate the first comment on the heading.",
      "The current row is highlighted and its numbered pin is emphasized on the canvas.",
      "The active row points to the same anchored heading.",
    ),
    state(
      "reordered",
      "List reordered",
      "Move the heading comment above the spacing comment.",
      "The list order changes. Each numbered marker stays on its original element.",
      "Pin 1 still identifies the heading and pin 2 still identifies spacing.",
    ),
    state(
      "collapsed",
      "Collapsed rail",
      "Collapse the review sidebar.",
      "A narrow control shows the comment count beside the preview.",
      "The full list disappears and the exposed rail can reopen it.",
    ),
  ],
  elements: [
    element(
      "pin",
      "Numbered canvas pin",
      "button",
      "Identifies one saved comment in the preview.",
      "Anchored to the matching region.",
      "A small numbered marker.",
      "Pair a row with its source location.",
    ),
    element(
      "list",
      "Comment list",
      "list",
      "Displays open comments for this file in review order.",
      "Alongside the artifact.",
      "Column with its own scroll region.",
      "Inspect or reorder review items.",
    ),
    element(
      "row",
      "Comment row",
      "button",
      "Associates feedback and author with a stable number.",
      "Within the ordered list.",
      "Compact multiline row.",
      "Click or press Enter or Space to activate a reply.",
    ),
    element(
      "grip",
      "Reorder handle",
      "button",
      "Moves a review row when reordering is available.",
      "Leading edge of the comment row.",
      "Dedicated drag target.",
      "Drag without activating the reply.",
    ),
    element(
      "rail",
      "Collapsed comments control",
      "button",
      "Marks where the comment list can be restored.",
      "Preview edge.",
      "Narrow rail with count.",
      "Reopen the expanded sidebar.",
    ),
  ],
  contract: {
    placement: "Sidebar beside the preview with markers over the artifact.",
    sizing:
      "Expanded list uses a column. Collapsed state returns it to a narrow rail.",
    overflow: "Scroll the review list independently of the document.",
    keyboard:
      "OpenDesign routes Enter and Space on a comment row to reply. The atlas uses Enter to inspect that row.",
    accessibility:
      "Keep row activation distinct from drag initiation. Preserve readable comment identifiers through reordering.",
    implementation:
      "The host computes display order separately from fallback pin numbering. Saving an element comment preserves its target and note. Send to chat is a separate agent action; saved comments can be reopened from their markers.",
  },
  tokens: ["comment.pin", "comment.active", "comment.grip"],
  related: ["open-design.manual-inspector"],
  sources: [
    { title: "OpenDesign Help · Return to saved feedback", url: "https://open-design.ai/help/feedback/#return-to-saved-feedback", note: "Describes reopening a marker, ordering comments, and the separate Send to chat action." },
    { title: "OpenDesign · Comment edit persistence test", url: "https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/e2e/ui/app.test.ts#L579-L627", note: "Inspected upstream test verifies Escape preserves the saved note, Enter saves an edit with the same ID, and reload restores the change." },
    design(
      "16462-16496",
      "HtmlViewer creationSortedSideComments and visibleSideComments",
      "Open comments are filtered by file. Creation-order pin identity is separate from the sidebar’s sort-key ordering.",
    ),
    design(
      "5051-5090",
      "CommentSidePanel row and drag handle",
      "Active and selected states are separate. Enter or Space opens a reply. Dragging uses a dedicated handle.",
    ),
    design(
      "4956-4985",
      "CommentSidePanel collapsed rail",
      "A collapsed button exposes its expansion state, a visible count when nonzero, and a reopen action.",
    ),
  ],
};
