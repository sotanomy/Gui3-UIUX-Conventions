import type { UIState } from "../../catalog/types";

export const states: UIState[] = [
  {
    "id": "closed",
    "label": "Closed",
    "trigger": "Dismiss the form or open the page at rest.",
    "description": "The track displays its committed vertical scale.",
    "acceptance": "The settings control stays visible beside the track label."
  },
  {
    "id": "open",
    "label": "Open",
    "trigger": "Activate Track settings.",
    "description": "An anchored form shows the current scale and its unit.",
    "acceptance": "Type a whole number from 1 to 100 and apply it to the calling track."
  },
  {
    "id": "invalid",
    "label": "Validation error",
    "trigger": "Enter 0 and choose Apply.",
    "description": "The form stays open and the field gains an inline range message.",
    "acceptance": "The previous committed scale remains on the track until a valid value is applied."
  }
];
