import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "photoshop.contextual-task-bar",
  "app": "photoshop",
  "title": "Contextual Task Bar",
  "group": "Canvas actions",
  "pattern": "toolbar",
  "description": "An on-canvas bar follows the current operation. The Adjustment Brush offers type, brush size and hardness at setup. After applying an adjustment, the bar exposes mask refinement and a choice to replace or add an adjustment.",
  "purpose": "Change the adjustment brush from setting up a stroke to refining its resulting mask without leaving the canvas.",
  "states": [
    {
      "id": "setup",
      "label": "Brush setup",
      "description": "Present adjustment type, size and hardness with Apply to object.",
      "trigger": "Select the Adjustment Brush.",
      "acceptance": "Setup actions and brush values share the same compact strip."
    },
    {
      "id": "refine",
      "label": "Refine mask",
      "description": "Replace the setup group with add/subtract, overlay, invert and adjustment commands.",
      "trigger": "Apply the adjustment to an object.",
      "acceptance": "Mask controls replace the initial brush setup."
    },
    {
      "id": "overlay",
      "label": "Mask overlay",
      "description": "Keep refinement actions visible over a colored mask preview.",
      "trigger": "Choose the overlay view.",
      "acceptance": "The visible tint identifies the mask coverage."
    },
    {
      "id": "new-adjustment",
      "label": "Additional adjustment",
      "description": "The document gains another adjustment layer with its own mask.",
      "trigger": "Choose Add new adjustment.",
      "acceptance": "A second adjustment target is visible in the stack."
    }
  ],
  "elements": [
    {
      "id": "brush-setting-buttons",
      "name": "Brush setting buttons",
      "role": "group",
      "description": "Set the stroke parameters before applying an adjustment.",
      "placement": "Leading section of the setup bar",
      "geometry": "Reference geometry: Content-sized group of compact fields.",
      "interaction": "Set the stroke parameters before applying an adjustment.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Brush setting buttons” in its owning Contextual Task Bar context."
    },
    {
      "id": "apply-to-object-action",
      "name": "Apply to object action",
      "role": "button",
      "description": "Apply the adjustment across the chosen object.",
      "placement": "End of the setup commands",
      "geometry": "Reference geometry: Text button sized to its action label.",
      "interaction": "Apply the adjustment across the chosen object.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Apply to object action” in its owning Contextual Task Bar context."
    },
    {
      "id": "mask-refinement-group",
      "name": "Mask refinement group",
      "role": "toolbar",
      "description": "Change the region covered by the new mask.",
      "placement": "Action row over the canvas",
      "geometry": "Reference geometry: Horizontal group of add, subtract and invert actions.",
      "interaction": "Change the region covered by the new mask.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Mask refinement group” in its owning Contextual Task Bar context."
    },
    {
      "id": "overlay-control",
      "name": "Overlay control",
      "role": "button",
      "description": "Show the affected mask area over the image.",
      "placement": "Beside the mask refinement commands",
      "geometry": "Reference geometry: Toggle sized for an icon and short text.",
      "interaction": "Show the affected mask area over the image.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Overlay control” in its owning Contextual Task Bar context."
    },
    {
      "id": "add-new-adjustment",
      "name": "Add new adjustment",
      "role": "button",
      "description": "Add another adjustment and its associated mask.",
      "placement": "At the trailing edge of the refinement bar",
      "geometry": "Reference geometry: Independent action target.",
      "interaction": "Add another adjustment and its associated mask.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Add new adjustment” in its owning Contextual Task Bar context."
    }
  ],
  "sources": [
    {
      "title": "Boost workflows with the Contextual Task Bar",
      "url": "https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/boost-workflows-with-the-contextual-task-bar.html",
      "note": "Adobe documentation · On-canvas interface"
    },
    {
      "title": "Apply Adjustments with Adjustment Brush tool",
      "url": "https://helpx.adobe.com/photoshop/using/tool-techniques/adjustment-brush-tool.html",
      "note": "Adobe documentation · Steps 1–4"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Above the artwork, within reach of the operation it modifies.",
    "sizing": "Let the active command set determine the width. Test the longer refinement group in a narrow canvas.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "The Adjustment Brush shortcut is K. In the atlas, Tab and Enter inspect the currently visible controls.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "Brush values, overlay color and sample image are authored examples. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "illustrator.contextual-task-bar",
    "photoshop.layers-panel"
  ]
};
