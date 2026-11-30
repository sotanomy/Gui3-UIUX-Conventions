import type { ElementSpec } from "../../catalog/types";

export const parts: ElementSpec[] = [
  {
    "id": "track",
    "name": "Clock track",
    "role": "group",
    "description": "Owns the signal, sample readout and contextual actions.",
    "placement": "Between the ruler and the enable track.",
    "geometry": "One horizontal lane with a fixed name column.",
    "interaction": "Hover or focus reveals actions. Tap the name for touch access.",
    "keyboard": "Tab to the track name. Escape dismisses the actions.",
    "accessibility": "Identify the track by its readable name."
  },
  {
    "id": "wave",
    "name": "Clock waveform",
    "role": "graphic",
    "description": "Shows the clock transitions or an explicit hidden label.",
    "placement": "Inside the clock lane.",
    "geometry": "A flexible strip sharing the horizontal time grid.",
    "interaction": "Toggling visibility changes only the clock waveform.",
    "keyboard": "Use the adjacent visibility action.",
    "accessibility": "The clock signal has a text label even when hidden."
  },
  {
    "id": "actions",
    "name": "Track action strip",
    "role": "group",
    "description": "Groups actions for the clock signal.",
    "placement": "At the end of the clock lane.",
    "geometry": "Two equal icon targets in reserved space.",
    "interaction": "Keep actions open while the pointer or focus is within the row.",
    "keyboard": "Tab enters the first action, then the second.",
    "accessibility": "Name the owning signal when announcing this group.",
    "stateIds": [
      "hover",
      "focused"
    ]
  },
  {
    "id": "visibility",
    "name": "Visibility toggle",
    "role": "button",
    "description": "Switches the clock waveform on or off.",
    "placement": "First action in the strip.",
    "geometry": "One icon button with a fixed hit area.",
    "interaction": "Toggle the waveform and preserve the lane.",
    "keyboard": "Activate with Space or Enter.",
    "accessibility": "Expose the actual visibility using aria-pressed.",
    "stateIds": [
      "hover",
      "focused"
    ]
  },
  {
    "id": "pin",
    "name": "Pin track",
    "role": "button",
    "description": "Keeps a marker on the clock label.",
    "placement": "Second action in the strip.",
    "geometry": "An icon target aligned with visibility.",
    "interaction": "Toggle the pin marker without changing the waveform.",
    "keyboard": "Activate with Space or Enter.",
    "accessibility": "Expose pressed state and retain the accessible name.",
    "stateIds": [
      "hover",
      "focused"
    ]
  }
];
