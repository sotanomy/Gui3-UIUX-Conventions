import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const contextMenuSeed: NodeSeed = {
  id: "codeoss.context-menu",
  app: "codeoss",
  title: "Context Menu",
  group: "Overlays",
  pattern: "menu",
  description:
    "Contextual commands grouped around the selected resource or surface.",
  purpose:
    "Show only relevant commands, group similar actions and put large action sets in a submenu.",
  states: [
    "default",
    "open",
    "hovered-item",
    "focused-item",
    "submenu-open",
    "disabled",
    "dismissed",
  ],
  elementNames: [
    "Context menu",
    "Primary command",
    "Grouped command",
    "Submenu command",
  ],
  sources: [
    {
      title: "Context Menus guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/context-menus",
    },
  ],
  implementation:
    "contributes.menus e.g. explorer/context, editor/context, view/item/context. Show only relevant commands, group similar actions and put large action sets in a submenu.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
