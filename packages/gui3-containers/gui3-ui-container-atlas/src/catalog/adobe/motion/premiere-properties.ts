import type { ContainerNode } from "../../types";

export const premiereProperties: ContainerNode = {
  "id": "premiere.properties",
  "app": "premiere",
  "title": "Properties panel",
  "group": "Selection & properties",
  "pattern": "panel",
  "description": "Adjust the common properties of a timeline selection in one place. A multiple selection can include different values for the same property.",
  "purpose": "Video selections expose transform and opacity. Audio selections expose pan and volume.",
  "states": [
    {
      "id": "mixed",
      "label": "Mixed values",
      "description": "Show a dash in the scale field and keep the field adjustable.",
      "trigger": "Select clips with different scale values.",
      "acceptance": "Only unequal shared values use a dash."
    },
    {
      "id": "video",
      "label": "Video clip",
      "description": "Show position, scale, rotation and opacity.",
      "trigger": "Select one video clip.",
      "acceptance": "One video, its clip name and transform values appear together."
    },
    {
      "id": "audio",
      "label": "Audio clip",
      "description": "Replace transform fields with volume and pan.",
      "trigger": "Switch selection to an audio clip.",
      "acceptance": "The panel identifies an audio clip and shows its pan and level."
    },
    {
      "id": "shared",
      "label": "Matching clips",
      "description": "Show their shared scale value.",
      "trigger": "Select clips with equal scale.",
      "acceptance": "The shared scale field shows a number for multiple clips."
    }
  ],
  "elements": [
    {
      "id": "selection-context",
      "name": "Selection context",
      "role": "status",
      "description": "Distinguish one clip from a multi-selection above the controls.",
      "placement": "Above parameter rows.",
      "geometry": "Atlas fixture: Bound clip name.",
      "interaction": "Distinguish one clip from a multi-selection above the controls.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Read the currently selected clip names or selection count.",
      "accessibility": "Expose Selection context with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "transform-group",
      "name": "Transform group",
      "role": "group",
      "description": "Keep the related position, scale and rotation fields together.",
      "placement": "Below selected clip name.",
      "geometry": "Atlas fixture: Collapsible section header.",
      "interaction": "Keep the related position, scale and rotation fields together.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Inspect the video group before its numeric fields.",
      "accessibility": "Expose Transform group with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "scale-value",
      "name": "Scale value",
      "role": "spinbutton",
      "description": "Represent disagreement with a dash and preserve relative adjustments.",
      "placement": "Right of Scale.",
      "geometry": "Atlas fixture: Numeric value field.",
      "interaction": "Represent disagreement with a dash and preserve relative adjustments.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Include the mixed-value indication in the focused field name or value.",
      "accessibility": "Expose Scale value with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "volume",
      "name": "Volume",
      "role": "slider",
      "description": "Show audio level when the selection changes to audio.",
      "placement": "In the audio group.",
      "geometry": "Atlas fixture: Horizontal track and value.",
      "interaction": "Show audio level when the selection changes to audio.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Expose the numeric audio level alongside the slider.",
      "accessibility": "Expose Volume with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "pan",
      "name": "Pan",
      "role": "slider",
      "description": "Place the horizontal audio balance control with the audio level.",
      "placement": "Beside Volume.",
      "geometry": "Atlas fixture: Horizontal track and value.",
      "interaction": "Place the horizontal audio balance control with the audio level.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Expose the balance value and identify its audio owner.",
      "accessibility": "Expose Pan with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "About Properties panel",
      "url": "https://helpx.adobe.com/premiere/desktop/add-text-images/stylize-text/about-properties-panel.html",
      "note": "About Properties panel"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Dock beside the sequence viewer and connect it to the timeline selection.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Atlas keyboard model: focus the selection context before its fields. Tab reaches the visible property controls. Enter on an inspected value pins that value’s design text.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "Video selections expose transform and opacity. Audio selections expose pan and volume. When selected clips agree, a shared field shows the value. When values differ, a dash permits relative adjustments across the selection. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "premiere.markers"
  ]
};
