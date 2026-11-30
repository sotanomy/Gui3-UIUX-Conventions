import type { Gui3PartSpec } from "../types";

export const parts: Gui3PartSpec[] = [
  {
    "id": "slot-activity",
    "role": "region[only-dark]",
    "icon": "marvell",
    "grid": "24px on 48px rail",
    "keyboard": "Click to pin",
    "description": "Isolated dark rail preview.",
    "states": [
      "wireframe-16px",
      "activity-24px",
      "compact-12px",
      "statusbar-14px"
    ]
  },
  {
    "id": "slot-tab",
    "role": "tab",
    "icon": "close-compact",
    "grid": "16px + 12px close",
    "keyboard": "Click to pin",
    "description": "Editor tab icon + compact close.",
    "states": [
      "wireframe-16px",
      "activity-24px",
      "compact-12px",
      "statusbar-14px"
    ]
  },
  {
    "id": "slot-status",
    "role": "status",
    "icon": "pass",
    "grid": "14px dense",
    "keyboard": "Ctrl+J",
    "description": "Dense status bar slot.",
    "states": [
      "wireframe-16px",
      "activity-24px",
      "compact-12px",
      "statusbar-14px"
    ]
  }
];
