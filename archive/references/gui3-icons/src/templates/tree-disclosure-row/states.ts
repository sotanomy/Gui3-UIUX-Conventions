import type { Gui3StateSpec } from "../types";

export const states: Gui3StateSpec[] = [
  {
    "id": "expanded",
    "trigger": "Default open attribute on <details>",
    "acceptance": "Twistie chevron rotates 90deg via CSS and Seti file rows are visible."
  },
  {
    "id": "collapsed",
    "trigger": "Activate <summary> via click, Enter, or Space",
    "acceptance": "Browser collapses child rows natively with zero JS state."
  },
  {
    "id": "selected-row",
    "trigger": "Select metadata.ts row",
    "acceptance": "Applies Code-OSS active row highlight token."
  },
  {
    "id": "action-reveal",
    "trigger": "Keyboard focus inside row or touch device",
    "acceptance": "Inline action buttons stay visible via :focus-within and @media (hover: none)."
  }
];
