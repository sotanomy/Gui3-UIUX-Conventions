import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const secondarySidebarSeed: NodeSeed = {
  id: "codeoss.secondary-sidebar",
  app: "codeoss",
  title: "Secondary Sidebar",
  group: "Workbench",
  pattern: "sidebar",
  description:
    "An auxiliary location for user-arranged Views and View Containers.",
  purpose:
    "Users can move Views here from other locations; do not assume a direct default secondary-sidebar contribution point.",
  states: ["default", "visible", "hidden", "narrow", "relocated-view"],
  elementNames: [
    "Secondary Sidebar",
    "Auxiliary View title",
    "View actions",
    "Auxiliary content",
  ],
  sources: [
    {
      title: "Sidebars guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/sidebars",
    },
  ],
  implementation:
    "Use the host workbench contract; no direct extension API is implied for internal layout containers.. Users can move Views here from other locations; do not assume a direct default secondary-sidebar contribution point.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
