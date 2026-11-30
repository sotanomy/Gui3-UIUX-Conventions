import type { UIState } from "../../catalog/types";

export const states: UIState[] = [
  {
    "id": "single",
    "label": "One track",
    "trigger": "Select Clock alone.",
    "description": "The inspector shows one selected track and its 1 px stroke.",
    "acceptance": "Enable retains its 3 px stroke when it is outside the selection."
  },
  {
    "id": "mixed",
    "label": "Mixed values",
    "trigger": "Add Enable to the selection.",
    "description": "Both rows are selected. Their unequal widths produce a Mixed indicator.",
    "acceptance": "The field reports Mixed instead of borrowing the value of the first track."
  },
  {
    "id": "applied",
    "label": "Shared value",
    "trigger": "Choose 2 px and apply it to both selected tracks.",
    "description": "Both rows display 2 px and the inspector reports one shared value.",
    "acceptance": "Both selected widths match the committed value in the inspector."
  }
];
