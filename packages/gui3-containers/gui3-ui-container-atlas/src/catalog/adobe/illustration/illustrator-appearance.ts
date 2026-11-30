import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "illustrator.appearance",
  "app": "illustrator",
  "title": "Appearance panel",
  "group": "Panels",
  "pattern": "panel",
  "description": "The panel lists appearance attributes for the current target. The eye toggles a single attribute. Double-click Contents to drill into a group. Clicking an underlined attribute opens its settings dialog. Attributes can be dragged to reorder the rendering stack.",
  "purpose": "Trace which visual attribute belongs to a selected object, group, or layer and edit it in place.",
  "states": [
    {
      "id": "stack",
      "label": "Appearance stack",
      "description": "Display its fills, strokes and effects in a hierarchy.",
      "trigger": "Select the target object.",
      "acceptance": "The selected target and its attribute hierarchy are identifiable."
    },
    {
      "id": "hidden",
      "label": "Attribute hidden",
      "description": "Its entry remains in the list with the eye off.",
      "trigger": "Toggle an attribute's visibility.",
      "acceptance": "One attribute is disabled while its entry remains in the stack."
    },
    {
      "id": "nested",
      "label": "Nested contents",
      "description": "Show attributes for nested artwork.",
      "trigger": "Double-click Contents of a group.",
      "acceptance": "Nested artwork is identified instead of showing only the parent stack."
    },
    {
      "id": "settings",
      "label": "Effect settings",
      "description": "Open that effect's settings with an OK action.",
      "trigger": "Click an underlined effect name.",
      "acceptance": "The effect editor is visually associated with the selected effect."
    }
  ],
  "elements": [
    {
      "id": "target-header",
      "name": "Target header",
      "role": "heading",
      "description": "Identify the object or group whose appearance is being edited.",
      "placement": "At the top of the Appearance stack",
      "geometry": "Reference geometry: Heading sized to the selected artwork type.",
      "interaction": "Identify the object or group whose appearance is being edited.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Target header” in its owning Appearance panel context."
    },
    {
      "id": "attribute-row",
      "name": "Attribute row",
      "role": "listitem",
      "description": "Select the fill, stroke or effect to inspect.",
      "placement": "Within the ordered appearance stack",
      "geometry": "Reference geometry: One indented row per attribute.",
      "interaction": "Select the fill, stroke or effect to inspect.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Attribute row” in its owning Appearance panel context."
    },
    {
      "id": "visibility-eye",
      "name": "Visibility eye",
      "role": "button",
      "description": "Toggle only this appearance attribute.",
      "placement": "Leading column on an attribute row",
      "geometry": "Reference geometry: Small target aligned across the list.",
      "interaction": "Toggle only this appearance attribute.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Visibility eye” in its owning Appearance panel context."
    },
    {
      "id": "contents-row",
      "name": "Contents row",
      "role": "button",
      "description": "Open the group’s nested artwork appearance.",
      "placement": "Inside the stack of a group",
      "geometry": "Reference geometry: One hierarchy row.",
      "interaction": "Open the group’s nested artwork appearance.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Contents row” in its owning Appearance panel context."
    },
    {
      "id": "underlined-effect-link",
      "name": "Underlined effect link",
      "role": "button",
      "description": "Open effect-specific settings.",
      "placement": "Inline with the effect name",
      "geometry": "Reference geometry: Underlined text inside its effect row.",
      "interaction": "Open effect-specific settings.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Underlined effect link” in its owning Appearance panel context."
    },
    {
      "id": "settings-dialog",
      "name": "Settings dialog",
      "role": "dialog",
      "description": "Review the effect and accept changes with OK.",
      "placement": "Above the owning workspace",
      "geometry": "Reference geometry: Compact form with settings and its confirmation.",
      "interaction": "Review the effect and accept changes with OK.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Settings dialog” in its owning Appearance panel context."
    }
  ],
  "sources": [
    {
      "title": "Edit appearance attributes",
      "url": "https://helpx.adobe.com/illustrator/desktop/special-effects-styles/apply-graphic-styles/edit-appearance-attributes.html",
      "note": "Adobe documentation · View nested contents; Show or hide attributes; Edit attribute values"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "In the panel dock alongside the selected artwork.",
    "sizing": "Align the eye, disclosure and attribute labels in independent columns.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "The atlas exposes each visible attribute and its settings target to keyboard focus.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "The example stack and exact dialog geometry are authored. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "illustrator.properties",
    "photoshop.filter-gallery"
  ]
};
