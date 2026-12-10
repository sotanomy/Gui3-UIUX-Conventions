import type { Gui3PartSpec } from "../types";

export const parts: Gui3PartSpec[] = [
  {
    "id": "disclosure-summary",
    "role": "summary",
    "icon": "folder-opened",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Enter / Space",
    "description": "Native disclosure toggle.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  },
  {
    "id": "twistie-chevron",
    "role": "img[aria-hidden]",
    "icon": "chevron-right",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "CSS [open] rotate",
    "description": "Pure CSS rotation indicator.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  },
  {
    "id": "seti-file-icon",
    "role": "img[aria-hidden]",
    "icon": "seti-toml",
    "grid": "16x16 (75 UPM)",
    "keyboard": "Click to inspect",
    "description": "Harmonized 1px Seti file-type icon.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  },
  {
    "id": "inline-actions",
    "role": "toolbar",
    "icon": "git-compare",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Hover, focus-within, and touch-safe row actions.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  }
];
