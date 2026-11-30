import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "illustrator.properties",
  "app": "illustrator",
  "title": "Properties panel",
  "group": "Panels",
  "pattern": "panel",
  "description": "With nothing selected the inspector offers document options. A text selection exposes character and paragraph settings; a multi-selection exposes shared properties. Section ellipses and underlined options reveal further controls.",
  "purpose": "Keep common operations for the current selection discoverable in a consistent inspector.",
  "states": [
    {
      "id": "document",
      "label": "Document",
      "description": "Display artboard and document controls.",
      "trigger": "Deselect art.",
      "acceptance": "The panel exposes artboard or document controls."
    },
    {
      "id": "text",
      "label": "Text selected",
      "description": "Display typeface, size and alignment controls.",
      "trigger": "Select a text object.",
      "acceptance": "Character or paragraph controls appear for the selected text."
    },
    {
      "id": "multiple",
      "label": "Multiple objects",
      "description": "Expose their common editable properties.",
      "trigger": "Select multiple art objects.",
      "acceptance": "The panel describes a multiple selection and its common controls."
    },
    {
      "id": "expanded",
      "label": "More controls",
      "description": "Show the additional controls for that section.",
      "trigger": "Open a section's ellipsis.",
      "acceptance": "Additional fields are visible in the owning section."
    }
  ],
  "elements": [
    {
      "id": "current-context",
      "name": "Current context",
      "role": "heading",
      "description": "Identify which selection determines this inspector.",
      "placement": "Top of the Properties dock",
      "geometry": "Reference geometry: A single context line for the selected content type.",
      "interaction": "Identify which selection determines this inspector.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Current context” in its owning Properties panel context."
    },
    {
      "id": "section-heading",
      "name": "Section heading",
      "role": "heading",
      "description": "Separate document settings, appearance or typography.",
      "placement": "Above each control group",
      "geometry": "Reference geometry: A full-width section divider.",
      "interaction": "Separate document settings, appearance or typography.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Section heading” in its owning Properties panel context."
    },
    {
      "id": "value-field",
      "name": "Value field",
      "role": "group",
      "description": "Inspect settings that apply to the active selection.",
      "placement": "Inside the relevant property section",
      "geometry": "Reference geometry: Labeled value cells aligned in a grid.",
      "interaction": "Inspect settings that apply to the active selection.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Value field” in its owning Properties panel context."
    },
    {
      "id": "quick-action",
      "name": "Quick action",
      "role": "button",
      "description": "Offer a shortcut tied to the current selection.",
      "placement": "In the Quick Actions section",
      "geometry": "Reference geometry: Compact named action target.",
      "interaction": "Offer a shortcut tied to the current selection.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Quick action” in its owning Properties panel context."
    },
    {
      "id": "more-options",
      "name": "More options",
      "role": "button",
      "description": "Reveal more controls for that section.",
      "placement": "At the edge of a property section",
      "geometry": "Reference geometry: Small ellipsis or underlined disclosure target.",
      "interaction": "Reveal more controls for that section.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “More options” in its owning Properties panel context."
    }
  ],
  "sources": [
    {
      "title": "Properties panel overview",
      "url": "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/properties-panel-overview.html",
      "note": "Adobe documentation · Organization of controls; Common categories; Additional controls"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "In the dock adjacent to the active artboard.",
    "sizing": "Keep section labels and main values readable. Additional controls expand from the owning section.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "The atlas exposes each contextual value and disclosure to keyboard focus.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "The sample values and dimensions are design fixtures. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "illustrator.contextual-task-bar",
    "illustrator.appearance"
  ]
};
