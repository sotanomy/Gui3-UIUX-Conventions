import type { ContainerNode } from "../../types";
import { part, state } from "./review-part";

export const customizeToolbar: ContainerNode = {
  id: "acrobat.customize-toolbar", app: "acrobat", title: "Customize Quick action toolbar", group: "Workspace controls", pattern: "dialog", evidence: "documented",
  description: "A two-pane dialog stages changes to the Quick action toolbar. Available tools sit on the right and the ordered toolbar list sits on the left.",
  purpose: "Let a reviewer add frequently used commands and decide their order before saving the toolbar.",
  states: [
    state("browse", "Browse tools", "Open Customize toolbar from the Quick action toolbar.", "The available tool list and the current toolbar order appear together.", "A candidate can be selected without changing the toolbar list.", "added"),
    state("added", "Tool added", "Choose Underline in the available tools, then Add to Toolbar.", "The new command appears at the end of the proposed toolbar list.", "The left list now includes an Underline row.", "reordered"),
    state("reordered", "Order changed", "Move the selected tool up in the ordered list.", "Underline now precedes Highlight in the staged order.", "Compare the visible order of both neighboring commands.", "saved"),
    state("saved", "Saved toolbar", "Choose Save.", "The editor closes and the document toolbar displays the revised command order.", "Underline appears above Highlight in the working toolbar.", "browse"),
  ],
  elements: [
    part("toolbar-list", "Proposed toolbar list", "list", "Shows the pending sequence of commands.", "Left pane of the dialog.", "Vertical list matching toolbar order.", "Select an existing command to move or remove.", "Expose the sequence and selected position."),
    part("available-tools", "Available tools", "list", "Displays commands that can join the toolbar.", "Right pane of the dialog.", "A separate list with a highlighted candidate row.", "Select a candidate before adding it.", "Name the available list separately from the proposed toolbar."),
    part("add-command", "Add to Toolbar", "button", "Transfers the selected candidate to the staging list.", "With the available tool controls.", "Compact action associated with the selected row.", "Add the candidate to the left list.", "Identify the command and its destination."),
    part("reorder-controls", "Move selected tool", "group", "Changes the selected tool's position in the proposed sequence.", "Beside the staged toolbar order.", "Adjacent up and down controls.", "Move the current command one position.", "Give each direction a clear name."),
    part("save-toolbar", "Save toolbar", "button", "Applies the staged layout.", "Dialog footer.", "Primary action at the trailing edge.", "Close customization and apply the tool order.", "Use a descriptive confirmation name."),
    part("quick-toolbar", "Saved Quick action toolbar", "toolbar", "Displays the resulting commands beside the PDF.", "Document workspace next to the page.", "A narrow vertical strip with ordered tool slots.", "Access a saved tool directly from the document.", "Retain a name for each command and convey order."),
  ],
  contract: { placement: "Present the proposed toolbar on the left and available commands on the right.", sizing: "Allocate independent list space and a fixed confirmation row.", overflow: "Allow long command lists to scroll without moving Save out of reach.", keyboard: "Adobe describes up and down arrows for reordering. Atlas targets can be focused to inspect their design text.", accessibility: "Distinguish the ordered list from the available catalog. Keep a textual command name alongside each sample icon.", implementation: "Maintain a staged command sequence during editing and apply it when the user saves." },
  tokens: ["dialog.surface", "list.selection", "toolbar.slot", "action.primary"],
  sources: [{ title: "Customize Quick action toolbar", url: "https://helpx.adobe.com/acrobat/desktop/get-started/preferences-and-settings/customize-toolbar.html", note: "Adobe identifies the pane ownership, Add, Remove, reorder, divider and Save operations." },
    { title: "How to customize your toolbar", url: "https://www.adobe.com/learn/acrobat/web/customize-toolbar", note: "Adobe's desktop tutorial demonstrates editing the quick tools. The specimen uses an example command sequence." }],
  related: ["acrobat.selection-toolbar", "illustrator.tool-flyout"],
};
