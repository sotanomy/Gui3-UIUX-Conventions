import type { Gui3StateSpec } from "../types";

export const states: Gui3StateSpec[] = [
  {
    "id": "wireframe-16px",
    "trigger": "Default 16px workbench density",
    "acceptance": "75 UPM stroke lands cleanly on 1px CSS pixel boundaries."
  },
  {
    "id": "activity-24px",
    "trigger": "Inspect 24px Activity Bar slot",
    "acceptance": "Renders inside color-scheme: only dark rail container."
  },
  {
    "id": "compact-12px",
    "trigger": "Inspect 12px compact chrome slot",
    "acceptance": "Verifies 12x12 *-compact optical clarity."
  },
  {
    "id": "statusbar-14px",
    "trigger": "Inspect 14px Status Bar item",
    "acceptance": "Verifies contrast against --vscode-statusBar-background."
  }
];
