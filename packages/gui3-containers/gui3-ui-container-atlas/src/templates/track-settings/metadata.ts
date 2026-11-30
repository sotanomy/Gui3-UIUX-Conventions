import type { ContainerNode } from "../../catalog/types";
import { states } from "./states";
import { parts } from "./parts";

export const node: ContainerNode = {
  "id": "atlas-templates.track-settings",
  "app": "atlas-templates",
  "title": "Anchored track settings",
  "group": "Signal workspace",
  "pattern": "panel",
  "evidence": "curated",
  "description": "A settings button opens a compact form attached to the selected track. Invalid entries keep the form open and explain the allowed range.",
  "purpose": "Edit the vertical scale without losing the waveform or the invoking track.",
  "contract": {
    "placement": "Anchor the settings panel to the track header inside the specimen.",
    "sizing": "Fit within the track width with a 240 px preferred maximum.",
    "overflow": "The floating form stays inside the panel width. Its body can scroll on a short viewport.",
    "keyboard": "Enter or Space opens. Escape cancels. Apply returns focus to the trigger.",
    "accessibility": "The visible input owns its validation message. Preserve the previous value on error.",
    "implementation": "Original GUI3 in-surface form with focus restoration, outside dismissal and a bounded integer draft."
  },
  "sources": [
    {
      "title": "MDN · Popover API",
      "url": "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API",
      "note": "Reference for nonmodal popovers and light dismissal. This fixture uses an authored in-surface form."
    },
    {
      "title": "WAI-ARIA APG · Button",
      "url": "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
      "note": "Reference for a trigger that opens a dialog and the return of focus after closing."
    }
  ],
  "tokens": [
    "popover.surface",
    "anchor.offset",
    "field.invalid"
  ],
  "related": [
    "atlas-templates.signal-track-actions",
    "atlas-templates.mixed-selection"
  ],
  "code": "if (!/^\\d+$/.test(draft) || value < 1 || value > 100) { setInvalid(true); field.current?.focus(); return; }\nsetScale(value);\nclose(true);",
  states,
  elements: parts,
};
