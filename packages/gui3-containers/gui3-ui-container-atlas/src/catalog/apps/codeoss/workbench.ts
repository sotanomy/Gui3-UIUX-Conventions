import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const workbenchSeed: NodeSeed = {
  id: "codeoss.workbench",
  app: "codeoss",
  title: "Workbench",
  group: "Workbench",
  pattern: "editor",
  description:
    "The overall window composition that allocates navigation, editing, auxiliary views and status.",
  purpose:
    "Parent owns allocation and resizing; child containers own their internals.",
  states: [
    "default",
    "narrow",
    "sidebar-hidden",
    "panel-hidden",
    "focused-region",
  ],
  elementNames: [
    "Workbench shell",
    "Editor group",
    "Layout controls",
    "Workspace status",
  ],
  sources: [
    {
      title: "VS Code UX architecture",
      url: "https://code.visualstudio.com/api/ux-guidelines/overview",
    },
  ],
  implementation:
    "Use the host workbench contract; no direct extension API is implied for internal layout containers.. Parent owns allocation and resizing; child containers own their internals.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
