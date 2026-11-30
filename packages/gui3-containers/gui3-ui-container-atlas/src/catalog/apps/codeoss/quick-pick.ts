import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const quickPickSeed: NodeSeed = {
  id: "codeoss.quick-pick",
  app: "codeoss",
  title: "Quick Pick",
  group: "Overlays",
  pattern: "quickpick",
  description:
    "Filter and select items or collect a small series of related inputs.",
  purpose:
    "Use titles when needed for context, clear placeholders and brief descriptions. Keep multi-step flows short.",
  states: [
    "default",
    "open",
    "filtering",
    "focused-item",
    "multi-select",
    "multi-step",
    "no-results",
    "busy",
  ],
  elementNames: [
    "Quick Pick surface",
    "Filter input",
    "Pick item",
    "Quick input action",
  ],
  sources: [
    {
      title: "Quick Picks guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/quick-picks",
    },
  ],
  implementation:
    "window.showQuickPick / window.createQuickPick. Use titles when needed for context, clear placeholders and brief descriptions. Keep multi-step flows short.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
