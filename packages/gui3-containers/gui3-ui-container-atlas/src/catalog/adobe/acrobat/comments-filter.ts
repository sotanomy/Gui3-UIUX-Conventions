import type { ContainerNode } from "../../types";
import { part, state } from "./review-part";

export const commentsFilter: ContainerNode = {
  id: "acrobat.comments-filter", app: "acrobat", title: "Comments filter", group: "Document review", pattern: "panel", evidence: "documented",
  description: "The Comments pane filters review threads by annotation type or read status. Clearing filters restores the wider discussion.",
  purpose: "Review one kind of markup while retaining the document as the shared reference.",
  states: [
    state("all", "All comments", "Open Comments in the right panel.", "The list includes highlight and sticky-note entries.", "Both annotation types are represented.", "filters"),
    state("filters", "Filter menu", "Choose Filter comments and expand Type.", "Type choices appear in a transient surface anchored to the pane.", "Highlight and Sticky Note are available in the same Type list.", "highlight"),
    state("highlight", "Highlights only", "Apply the Highlight type filter.", "Highlight annotations remain in the list and the type filter is visible.", "Sticky-note entries are absent from the result list.", "cleared"),
    state("cleared", "Filters cleared", "Choose Clear all or use Ctrl+8 / Command+8.", "The review list again includes both types. This checkpoint shows the menu reopened to inspect the cleared choices.", "Neither type is checked and both annotations return.", "all"),
  ],
  elements: [
    part("comments-pane", "Comments pane", "complementary", "Hosts the review list for the displayed PDF.", "Docked at the right edge of the document.", "A resizable side column in the product.", "Review or filter the document's comments.", "Identify the pane independently of the PDF."),
    part("filter-button", "Filter comments", "button", "Opens filtering controls.", "In the Comments pane header.", "Icon-sized target aligned with the pane title.", "Expose the current type and status choices.", "Give the filter icon an action name."),
    part("annotation-type", "Type choices", "group", "Offers annotation type filters.", "Inside the filter surface.", "Labeled group with one row per option.", "Select Highlight to restrict the result list.", "Expose the group label and each checked state."),
    part("comment-entry", "Review list entry", "article", "Represents one matching review annotation.", "Below the Comments toolbar.", "A stacked row with type, author and note.", "Read the matched annotation alongside the page.", "Communicate each annotation type in words."),
    part("clear-filters", "Clear all filters", "button", "Removes the active filtering criteria.", "In the filter controls.", "Single text action alongside the filter criteria.", "Restore the full list.", "Distinguish clearing filters from removing annotations."),
  ],
  contract: { placement: "Dock Comments beside the document and anchor the filter surface to its header.", sizing: "Allocate enough width for author, annotation type and filter names.",
    overflow: "Scroll review entries inside the pane; keep its filter controls accessible.",
    keyboard: "Adobe documents Ctrl+8 on Windows and Command+8 on macOS to clear filters.",
    accessibility: "Keep the type name, check state and result count intelligible without color.",
    implementation: "Derive the visible comments from the annotation collection and selected criteria." },
  tokens: ["review.panel", "filter.active", "annotation.highlight", "annotation.note"],
  sources: [{ title: "View comments", url: "https://helpx.adobe.com/acrobat/desktop/share-and-review-documents/manage-reviews/view-comments.html", note: "See Filter comments, Type, Status, Clear all, and the Comments pane resize guidance. Sample comments and checkpoint layouts are authored." }],
  related: ["acrobat.selection-toolbar", "acrobat.customize-toolbar"],
};
