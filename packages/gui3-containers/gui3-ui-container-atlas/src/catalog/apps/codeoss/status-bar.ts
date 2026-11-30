import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const statusBarSeed: NodeSeed = {
  id: "codeoss.status-bar",
  app: "codeoss",
  title: "Status Bar",
  group: "Workbench",
  pattern: "status",
  description:
    "Compact workspace status and contextual actions at the bottom of the workbench.",
  purpose:
    "Global status goes left; contextual status goes right. Keep labels short and item count low. Reserve prominent warning/error backgrounds for exceptional cases.",
  states: [
    "default",
    "hover",
    "focus",
    "progress",
    "warning",
    "error",
    "hidden",
  ],
  elementNames: [
    "Status Bar",
    "Global workspace item",
    "Contextual status",
    "Status action",
  ],
  sources: [
    {
      title: "Status Bar guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/status-bar",
    },
  ],
  implementation:
    "window.createStatusBarItem. Global status goes left; contextual status goes right. Keep labels short and item count low. Reserve prominent warning/error backgrounds for exceptional cases.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
