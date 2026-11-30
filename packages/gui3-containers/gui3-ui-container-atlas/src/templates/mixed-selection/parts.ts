import type { ElementSpec } from "../../catalog/types";

export const parts: ElementSpec[] = [
  {
    "id": "clock",
    "name": "Clock selection",
    "role": "checkbox",
    "description": "Includes Clock in the inspector selection.",
    "placement": "First track in the list.",
    "geometry": "A labeled row with selection and current stroke width.",
    "interaction": "Toggle Clock independently.",
    "keyboard": "Space toggles a focused checkbox.",
    "accessibility": "Expose selection in the native checked state."
  },
  {
    "id": "enable",
    "name": "Enable selection",
    "role": "checkbox",
    "description": "Includes Enable in the same selection set.",
    "placement": "Second track in the list.",
    "geometry": "A full-width label aligned to Clock.",
    "interaction": "Add or remove Enable without changing its property value.",
    "keyboard": "Space toggles a focused checkbox.",
    "accessibility": "Keep the track name and current width readable."
  },
  {
    "id": "scope",
    "name": "Selection summary",
    "role": "status",
    "description": "Reports the count of selected tracks.",
    "placement": "At the top of the property panel.",
    "geometry": "A short text readout.",
    "interaction": "Update the count after each selection change.",
    "keyboard": "Read the current scope before editing.",
    "accessibility": "Announce a concise count when the selection changes."
  },
  {
    "id": "value",
    "name": "Stroke width field",
    "role": "combobox",
    "description": "Offers the shared value, a Mixed indicator or a new numeric width.",
    "placement": "Inside the property inspector.",
    "geometry": "A labeled select control with width values in px.",
    "interaction": "Choose a replacement for the selected tracks.",
    "keyboard": "Use the arrow keys and native select interaction.",
    "accessibility": "Use an explicit mixed option and a unit-bearing label."
  },
  {
    "id": "apply",
    "name": "Apply to selection",
    "role": "button",
    "description": "Commits the selected stroke width to the checked tracks.",
    "placement": "After the width field.",
    "geometry": "A text button sized for the inspector column.",
    "interaction": "Apply the chosen width across the current selection.",
    "keyboard": "Enter or Space commits an enabled action.",
    "accessibility": "Disable until a real replacement value and at least one selected track exist."
  }
];
