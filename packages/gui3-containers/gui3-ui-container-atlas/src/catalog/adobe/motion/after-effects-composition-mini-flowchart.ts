import type { ContainerNode } from "../../types";

export const afterEffectsCompositionMiniFlowchart: ContainerNode = {
  "id": "after-effects.composition-mini-flowchart",
  "app": "after-effects",
  "title": "Composition Mini-Flowchart",
  "group": "Composition navigation",
  "pattern": "quickpick",
  "description": "Navigate the compositions that feed or consume the current composition without leaving the editing workspace.",
  "purpose": "Tab in the Composition, Layer or Timeline panel opens the immediate upstream/downstream neighborhood.",
  "states": [
    {
      "id": "open",
      "label": "Current neighborhood",
      "description": "Show the current composition and its immediate neighbors.",
      "trigger": "Press Tab with a relevant panel active.",
      "acceptance": "The active item and its direct inputs and outputs are identifiable."
    },
    {
      "id": "closed",
      "label": "Closed",
      "description": "The navigator releases the canvas.",
      "trigger": "Dismiss with Escape or click outside.",
      "acceptance": "The composition workspace is unobstructed."
    },
    {
      "id": "candidate",
      "label": "Neighbor selected",
      "description": "Distinguish the selection from the currently active composition.",
      "trigger": "Move by arrow key to a neighboring composition.",
      "acceptance": "Moving the selection does not activate another composition."
    },
    {
      "id": "reordered",
      "label": "Layer order",
      "description": "Reorder upstream entries by layer order or name; downstream entries retain alphabetical order.",
      "trigger": "Press S while the navigator is open.",
      "acceptance": "The displayed sort sequence changes, preserving active composition."
    }
  ],
  "elements": [
    {
      "id": "current-composition",
      "name": "Current composition",
      "role": "button",
      "description": "Mark the active composition separately from keyboard selection.",
      "placement": "At the active composition.",
      "geometry": "Atlas fixture: Labeled node.",
      "interaction": "Mark the active composition separately from keyboard selection.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Adobe documents Enter or Space to activate the selected composition.",
      "accessibility": "Expose Current composition with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "upstream-entry",
      "name": "Upstream entry",
      "role": "button",
      "description": "Identify a nested input with its project label color.",
      "placement": "On the input side.",
      "geometry": "Atlas fixture: Labeled node.",
      "interaction": "Identify a nested input with its project label color.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Adobe documents arrow keys for moving between compositions.",
      "accessibility": "Expose Upstream entry with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "instance-count",
      "name": "Instance count",
      "role": "text",
      "description": "Use one parenthesized count when a child is reused.",
      "placement": "Beside reused input name.",
      "geometry": "Atlas fixture: Inline instance numeral.",
      "interaction": "Use one parenthesized count when a child is reused.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Include the instance count when reading an upstream entry.",
      "accessibility": "Expose Instance count with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "flow-direction",
      "name": "Flow direction",
      "role": "img",
      "description": "Show the direction pixel information travels.",
      "placement": "Between composition entries.",
      "geometry": "Atlas fixture: Directional connector.",
      "interaction": "Show the direction pixel information travels.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Read the flow direction with the adjacent composition names.",
      "accessibility": "Expose Flow direction with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "downstream-entry",
      "name": "Downstream entry",
      "role": "button",
      "description": "Navigate to a containing composition.",
      "placement": "On the output side.",
      "geometry": "Atlas fixture: Labeled node.",
      "interaction": "Navigate to a containing composition.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Adobe documents arrow-key browsing before activation.",
      "accessibility": "Expose Downstream entry with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "Precomposing, nesting, and pre-rendering",
      "url": "https://helpx.adobe.com/after-effects/desktop/work-with-compositions/precomposing-and-nesting/precomposing-nesting-pre-rendering.html",
      "note": "The Composition Mini-Flowchart"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Display a transient local neighborhood over the Composition, Layer or Timeline panel.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Adobe documents Tab to open from the active Composition, Layer or Timeline panel. Arrow keys browse, Enter or Space activates, S changes upstream sorting and Escape dismisses.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "Tab in the Composition, Layer or Timeline panel opens the immediate upstream/downstream neighborhood. Repeated instances of the same nested composition share one entry with an instance count. Colors follow Project panel labels. Arrow keys navigate; Enter or Space activates the selection. Escape or a click outside dismisses it. S changes the upstream sorting order. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "after-effects.graph-editor"
  ]
};
