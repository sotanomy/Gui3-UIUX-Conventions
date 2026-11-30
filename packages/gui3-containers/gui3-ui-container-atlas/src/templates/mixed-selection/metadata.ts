import type { ContainerNode } from "../../catalog/types";
import { states } from "./states";
import { parts } from "./parts";

export const node: ContainerNode = {
  "id": "atlas-templates.mixed-selection",
  "app": "atlas-templates",
  "title": "Mixed-selection inspector",
  "group": "Signal workspace",
  "pattern": "panel",
  "evidence": "curated",
  "description": "A properties inspector derives the stroke width from the selected signals. A batch edit changes only the selected tracks.",
  "purpose": "Expose a mixed value honestly and make the scope of a batch edit visible.",
  "contract": {
    "placement": "Track selection at left owns the property inspector to the right.",
    "sizing": "Use a flexible track list and bounded properties column.",
    "overflow": "Allow labels and controls to wrap when the host is narrow.",
    "keyboard": "Native checkboxes change selection. Native select and Apply perform the batch edit.",
    "accessibility": "Give Mixed its own text representation. Announce the selected count.",
    "implementation": "Original GUI3 fixture. Derive the shared value from every selected row and preserve unselected widths."
  },
  "sources": [
    {
      "title": "tldraw · SharedStyle",
      "url": "https://tldraw.dev/reference/editor/SharedStyle",
      "note": "Reference for distinguishing shared and mixed values across a selection; this signal inspector is original."
    },
    {
      "title": "tldraw · Inspector panel example",
      "url": "https://tldraw.dev/examples/inspector-panel",
      "note": "A public example of exposing properties for the current selection."
    }
  ],
  "tokens": [
    "selection.border",
    "inspector.field",
    "value.mixed"
  ],
  "related": [
    "atlas-templates.track-settings",
    "atlas-templates.signal-track-actions"
  ],
  "code": "const values = widths.filter((_, i) => selected[i]);\nconst mixed = new Set(values).size > 1;\nconst shared = values.length && !mixed ? values[0] : null;",
  states,
  elements: parts,
};
