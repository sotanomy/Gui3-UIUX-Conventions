import type { Gui3StateSpec } from "../types";

export const states: Gui3StateSpec[] = [
  {
    "id": "default",
    "trigger": "Press Ctrl+K or /",
    "acceptance": "Top-layer modal <dialog> opens with focus inside <search> input and ::backdrop transition."
  },
  {
    "id": "ime-composing",
    "trigger": "Type Vietnamese/CJK candidate and press Enter to confirm",
    "acceptance": "isImeComposing() blocks premature QuickPick submission on keyCode 229."
  },
  {
    "id": "filtered",
    "trigger": "Type 'chevron' after composition completes",
    "acceptance": "Ranks exact kebab-case prefix matches first."
  },
  {
    "id": "empty-match",
    "trigger": "Enter unmatched query",
    "acceptance": "Shows accessible empty-state guidance without closing dialog."
  }
];
