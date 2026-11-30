import type { ContainerNode } from "../../types";
import { element, state, zed } from "./contracts";

export const paneGroup: ContainerNode = {
  id: "zed.pane-group",
  app: "zed",
  title: "Split editor panes",
  group: "Workspace layout",
  pattern: "editor",
  evidence: "documented",
  description:
    "A pane owns its tab strip and editor. A split replaces one leaf with an axis whose children can share unequal space.",
  purpose:
    "Read a definition and its caller side by side while preserving each pane’s active file.",
  states: [
    state(
      "split",
      "Two panes",
      "Choose View › Editor Layout › Split Right, then open another file in the new pane.",
      "Two tab strips share the center workspace, separated by a vertical divider.",
      "Both documents and their independent tab headers are visible.",
    ),
    state(
      "single",
      "Single pane",
      "Start with one editor pane.",
      "One file fills the center workspace from edge to edge.",
      "There is one tab strip and no internal divider.",
    ),
    state(
      "resized",
      "Wider first pane",
      "Drag the divider toward the right.",
      "The first pane gains width while the adjacent pane contracts.",
      "The right file stays open and its content clips inside the narrower allocation.",
    ),
  ],
  elements: [
    element(
      "pane-axis",
      "Split allocation",
      "group",
      "Distributes the available center area across siblings.",
      "Between activity chrome and the status bar.",
      "One flexible region, divided only when split.",
      "A split replaces a leaf or extends its containing axis.",
    ),
    element(
      "tab-strip",
      "Pane tab strip",
      "tablist",
      "Identifies the file owned by a pane.",
      "Top of each pane.",
      "One line within the pane width.",
      "Select an item within this pane.",
    ),
    element(
      "divider",
      "Resize divider",
      "separator",
      "Adjusts neighboring pane proportions.",
      "Boundary between panes.",
      "A narrow divider with a larger pointer hit area.",
      "Drag to resize. Double-click to distribute space equally.",
    ),
    element(
      "editor",
      "Editor content",
      "region",
      "Displays the active item in its own pane.",
      "Below its local tab strip.",
      "Remaining height, clipped to the pane width.",
      "Preserve file identity while allocation changes.",
    ),
  ],
  contract: {
    placement: "Center editor group.",
    sizing:
      "Allocate child widths from the axis proportions. The example uses a 2:1 split for the resized state.",
    overflow: "Clip editor content to each pane.",
    keyboard:
      "Zed documents directional split and focus commands. Atlas Tab and Enter inspect visible parts.",
    accessibility:
      "Associate each file title with its pane and distinguish focus from document identity.",
    implementation:
      "The native Zed editor at crate version 1.31.0 wires Editor Layout › Split Right to workspace::SplitRight. PaneGroup::split creates or extends an axis. The divider handles pointer input and can reset sibling flexes.",
  },
  tokens: ["pane.border", "pane.activeTab", "editor.surface"],
  related: ["zed.panel-dock", "zed.search-multibuffer"],
  sources: [
    zed("crates/zed/src/zed/app_menus.rs", "28-41", "Editor Layout submenu", "Each directional submenu item dispatches its matching workspace split action."),
    zed(
      "crates/workspace/src/pane_group.rs",
      "52-77",
      "PaneGroup::split",
      "Splitting the matching root pane creates an axis. Existing axes delegate splitting to the selected member.",
    ),
    zed(
      "crates/workspace/src/pane_group.rs",
      "1472-1504",
      "AxisElement divider handling",
      "The divider paints a border, starts a drag and resets all sibling flex values to one on a double-click.",
    ),
    {
      title: "Zed · Splitting panes",
      url: "https://zed.dev/features",
      note: "The Splitting Panes section describes directional splitting, focus and dragging a divider.",
    },
  ],
};
