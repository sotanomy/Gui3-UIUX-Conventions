import type { Gui3PartSpec } from "../types";

export const parts: Gui3PartSpec[] = [
  {
    "id": "primary-run",
    "role": "button",
    "icon": "play",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Enter / Space",
    "description": "Executes primary workbench command with distinct hover, :active scale, and :focus-visible ring.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  },
  {
    "id": "split-chevron",
    "role": "button[popovertarget]",
    "icon": "chevron-down-compact",
    "grid": "12x12 compact",
    "keyboard": "Enter / Space / Esc",
    "description": "Declarative popover trigger using 12x12 compact Codicon.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  },
  {
    "id": "overflow-trigger",
    "role": "button[popovertarget]",
    "icon": "ellipsis",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Enter / Space",
    "description": "Opens secondary actions via CSS Anchor Positioning.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  },
  {
    "id": "badge-counter",
    "role": "status",
    "icon": "bell-dot",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Displays active notification status.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  }
];
