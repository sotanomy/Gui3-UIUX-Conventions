import type { Gui3PartSpec } from "../types";

export const parts: Gui3PartSpec[] = [
  {
    "id": "dialog-frame",
    "role": "dialog[closedby=any]",
    "icon": "window",
    "grid": "Top-layer ::backdrop",
    "keyboard": "Ctrl+K / Esc",
    "description": "Native modal dialog with light-dismiss and focus trap.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  },
  {
    "id": "search-landmark",
    "role": "search",
    "icon": "search",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "/",
    "description": "Semantic HTML <search> landmark.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  },
  {
    "id": "ime-input",
    "role": "searchbox",
    "icon": "keyboard-shortcut",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "IME-safe Enter",
    "description": "Input guarded by isComposing || keyCode === 229.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  },
  {
    "id": "scope-pills",
    "role": "tablist",
    "icon": "filter",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Filters across 659 Codicons, 7 GUI3 fixtures, and 25 ecosystems.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  }
];
