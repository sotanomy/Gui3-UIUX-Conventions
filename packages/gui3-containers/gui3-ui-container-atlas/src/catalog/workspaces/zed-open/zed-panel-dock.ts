import type { ContainerNode } from "../../types";
import { element, state, zed } from "./contracts";
export const panelDock: ContainerNode = {
  id: "zed.panel-dock",
  app: "zed",
  title: "Panel dock",
  group: "Workspace layout",
  pattern: "panel",
  evidence: "documented",
  description:
    "This reconstruction follows Zed’s terminal panel in its default bottom dock. Users can also place the panel at either side or open a terminal as a regular center tab.",
  purpose:
    "Switch between checking a command and reading longer output while keeping the same terminal context.",
  states: [
    state(
      "open",
      "Docked terminal",
      "Open the bottom dock with Terminal active.",
      "The editor and a shorter terminal share the vertical allocation.",
      "The terminal heading, output and horizontal dock boundary are visible.",
    ),
    state(
      "closed",
      "Dock closed",
      "Toggle the open dock closed.",
      "The center editor reclaims the area occupied by the terminal.",
      "The status control remains available and the terminal surface disappears.",
    ),
    state(
      "zoomed",
      "Panel zoomed",
      "Zoom the active terminal panel.",
      "The terminal takes over the central allocation and its restore action is visible.",
      "The example shows the same terminal tab and earlier console lines.",
    ),
  ],
  elements: [
    element(
      "dock-toggle",
      "Terminal toggle",
      "button",
      "Reveals the dock or closes the open panel.",
      "Workspace status area.",
      "Compact persistent status target.",
      "Toggle the active terminal dock.",
    ),
    element(
      "panel-title",
      "Terminal tab",
      "tab",
      "Identifies the current terminal session.",
      "Leading edge of the panel heading.",
      "Single tab with room for its title.",
      "Retain the session context in docked and zoomed presentations.",
    ),
    element(
      "zoom",
      "Zoom or restore",
      "button",
      "Changes the allocation of the active panel.",
      "Trailing edge of the panel heading.",
      "Single icon action.",
      "Zoom the terminal or restore its docked allocation.",
    ),
    element(
      "session",
      "Terminal output",
      "log",
      "Holds the visible session history.",
      "Inside the bottom panel.",
      "Uses the panel height remaining below its tab.",
      "Scroll inside the session to reach earlier output.",
    ),
    element(
      "dock-divider",
      "Dock resize edge",
      "separator",
      "Resizes the bottom panel vertically.",
      "Top boundary of the visible dock.",
      "Horizontal hit region across the dock width.",
      "Drag to resize the panel. A double-click resets panel sizes.",
    ),
  ],
  contract: {
    placement: "Bottom edge of the workspace in this example.",
    sizing:
      "Divide height between editor and dock while docked. Zoom changes the panel allocation.",
    overflow:
      "Keep the session history scrollable within its allocated region.",
    keyboard:
      "Ctrl + backtick toggles the terminal panel. Focus transfer on zoom or restore is unverified here. Atlas Tab and Enter inspect the reconstructed controls.",
    accessibility:
      "Name the active session and expose the zoom or restore action by purpose.",
    implementation:
      "Dock maintains open state independently of the active panel. Its render implementation places the resize handle on the edge adjoining the editor.",
  },
  tokens: ["dock.surface", "dock.border", "terminal.text"],
  related: ["zed.pane-group"],
  sources: [
    { title: "Zed · Opening Terminals", url: "https://zed.dev/docs/terminal#opening-terminals", note: "Distinguishes the panel toggle, new terminal and new center terminal. The panel defaults to the bottom." },
    zed(
      "crates/workspace/src/dock.rs",
      "568-601",
      "Dock::set_open and set_panel_zoomed",
      "The dock changes the active panel’s active flag as it opens. Zoom updates the target and clears other zoomed entries.",
    ),
    zed(
      "crates/workspace/src/dock.rs",
      "1263-1310",
      "Dock::render",
      "The drag handle resets panel sizes after a double-click and is positioned at the top of a bottom dock.",
    ),
  ],
};
