import type { ContainerNode } from "../../catalog/types";
import { states } from "./states";
import { parts } from "./parts";

export const node: ContainerNode = {
  "id": "atlas-templates.signal-track-actions",
  "app": "atlas-templates",
  "title": "Signal track hover actions",
  "group": "Signal workspace",
  "pattern": "toolbar",
  "evidence": "curated",
  "description": "A waveform track reveals visibility and pin controls on hover or keyboard focus. Their reserved space keeps the waveform aligned.",
  "purpose": "Let an engineer change one track while keeping neighboring data readable.",
  "contract": {
    "placement": "One compact lane inside a timeline.",
    "sizing": "Reserve a name column and a trailing action area.",
    "overflow": "Clip the wave to its own cell while controls remain visible.",
    "keyboard": "Focus reveals actions. Tab moves between controls. Escape hides the strip.",
    "accessibility": "Support persistent hover and focus and a tap alternative on the name.",
    "implementation": "Original GUI3 fixture. The live mode uses native toggle buttons and tracks focus within the row."
  },
  "sources": [
    {
      "title": "W3C · Content on Hover or Focus",
      "url": "https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html",
      "note": "Reference for hoverable, persistent, dismissible content. The track design is an original atlas example."
    },
    {
      "title": "WAI-ARIA APG · Button",
      "url": "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
      "note": "Reference for toggle button names, pressed state and keyboard behavior."
    }
  ],
  "tokens": [
    "track.grid",
    "track.action",
    "focus.ring"
  ],
  "related": [
    "atlas-templates.track-settings",
    "atlas-templates.mixed-selection"
  ],
  "code": "const revealed = !dismissed && (hover || focus);",
  states,
  elements: parts,
};
