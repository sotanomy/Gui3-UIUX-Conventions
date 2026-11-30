import type { ElementSpec } from "../../catalog/types";

export const parts: ElementSpec[] = [
  {
    "id": "trigger",
    "name": "Track settings trigger",
    "role": "button",
    "description": "Opens the scale form for Analog A.",
    "placement": "At the end of the active track header.",
    "geometry": "A stable, square target beside the unit.",
    "interaction": "Activate to open or dismiss the anchored form.",
    "keyboard": "Enter or Space opens the form. Escape returns focus here.",
    "accessibility": "Use a stable name and communicate expanded state."
  },
  {
    "id": "scale",
    "name": "Committed scale",
    "role": "status",
    "description": "Displays the last applied scale in millivolts per division.",
    "placement": "In the track header, next to the trigger.",
    "geometry": "A monospaced number and unit.",
    "interaction": "Updates only after a valid submission.",
    "keyboard": "Read the committed result on returning to the trigger.",
    "accessibility": "Include the unit in the text readout."
  },
  {
    "id": "panel",
    "name": "Anchored settings form",
    "role": "dialog",
    "description": "Contains the editable draft and confirmation action.",
    "placement": "Below the invoking track header and aligned to its trailing edge.",
    "geometry": "A bounded surface over the local waveform.",
    "interaction": "Click outside or press Escape to dismiss a draft.",
    "keyboard": "Opening sends focus to the scale field. Tab can leave this nonmodal form.",
    "accessibility": "Name the nonmodal dialog Track settings.",
    "stateIds": [
      "open",
      "invalid"
    ]
  },
  {
    "id": "field",
    "name": "Scale input",
    "role": "textbox",
    "description": "Accepts a whole number from 1 through 100.",
    "placement": "Below the form title.",
    "geometry": "One numeric text entry beside the unit.",
    "interaction": "Preserve the draft on a range error.",
    "keyboard": "Type a value; Enter submits the form.",
    "accessibility": "Associate a visible label and any validation message with the field.",
    "stateIds": [
      "open",
      "invalid"
    ]
  },
  {
    "id": "apply",
    "name": "Apply scale",
    "role": "button",
    "description": "Commits the edited scale to the track.",
    "placement": "At the bottom of the form.",
    "geometry": "One visible text button.",
    "interaction": "Valid values update the readout and close the form.",
    "keyboard": "Enter or Space activates Apply.",
    "accessibility": "Use a descriptive name visible within the form.",
    "stateIds": [
      "open",
      "invalid"
    ]
  },
  {
    "id": "error",
    "name": "Scale error message",
    "role": "status",
    "description": "Explains the whole-number range after invalid entry.",
    "placement": "Directly under the scale input.",
    "geometry": "A wrapping inline error line.",
    "interaction": "Keep the message available for correction.",
    "keyboard": "Focus returns to the invalid field when submission fails.",
    "accessibility": "Identify the field as invalid and connect the message using aria-describedby.",
    "stateIds": [
      "invalid"
    ]
  }
];
