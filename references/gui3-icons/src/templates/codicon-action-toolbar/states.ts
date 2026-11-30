import type { Gui3StateSpec } from "../types";

export const states: Gui3StateSpec[] = [
  {
    "id": "default",
    "trigger": "Initial workbench toolbar mount",
    "acceptance": "16px primary Run icon, 12px chevron-down-compact split trigger, and 0-alert bell-dot render with crisp 1px wireframe alignment."
  },
  {
    "id": "menu-open",
    "trigger": "Activate split-chevron or overflow-trigger via click, Enter, or Space",
    "acceptance": "Top-layer popover='auto' menu opens anchored to trigger and light-dismisses on Esc or outside click."
  },
  {
    "id": "compact-12px",
    "trigger": "Switch toolbar density to compact",
    "acceptance": "Uses 12x12 *-compact Codicon variants without subpixel stroke blur."
  },
  {
    "id": "hc-contrast",
    "trigger": "Enable High Contrast Dark",
    "acceptance": "Applies solid #6fc3df borders and #f38518 focus rings."
  }
];
