import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "photoshop.filter-gallery",
  "app": "photoshop",
  "title": "Filter Gallery",
  "group": "Dialogs",
  "pattern": "dialog",
  "description": "Choose a target layer and open Filter Gallery from Filter. Preview is at left, filter thumbnails in the middle and settings at right. Effects can be stacked, reordered and bypassed before confirmation.",
  "purpose": "Compare combinations of filter effects before accepting the result for the active layer.",
  "states": [
    {
      "id": "preview",
      "label": "Filter preview",
      "description": "Show the filter preview and its matching settings.",
      "trigger": "Choose a filter thumbnail.",
      "acceptance": "A selected filter has matching controls and a visible preview."
    },
    {
      "id": "stacked",
      "label": "Effects stacked",
      "description": "Two entries contribute to the combined preview.",
      "trigger": "Add a new effect layer and choose a second filter.",
      "acceptance": "Two independently identified effects appear in the stack."
    },
    {
      "id": "bypassed",
      "label": "Effect bypassed",
      "description": "Keep both rows while the preview excludes the bypassed effect.",
      "trigger": "Toggle an effect's visibility eye.",
      "acceptance": "The eye is cleared on one effect while both entries remain listed."
    },
    {
      "id": "applied",
      "label": "Applied to layer",
      "description": "Return to the document with the chosen combination applied.",
      "trigger": "Accept with OK.",
      "acceptance": "The dialog closes and the specimen shows the resulting artwork."
    }
  ],
  "elements": [
    {
      "id": "preview-surface",
      "name": "Preview surface",
      "role": "img",
      "description": "Compare the effect of current filter settings on the sample image.",
      "placement": "Left side of the Filter Gallery",
      "geometry": "Reference geometry: Largest flexible region in the dialog.",
      "interaction": "Compare the effect of current filter settings on the sample image.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Preview surface” in its owning Filter Gallery context."
    },
    {
      "id": "category-folder",
      "name": "Category folder",
      "role": "button",
      "description": "Expand the category to see its filters.",
      "placement": "Middle thumbnail browser",
      "geometry": "Reference geometry: A row above the filters in its category.",
      "interaction": "Expand the category to see its filters.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Category folder” in its owning Filter Gallery context."
    },
    {
      "id": "filter-thumbnail",
      "name": "Filter thumbnail",
      "role": "option",
      "description": "Choose which filter to preview for the current effect layer.",
      "placement": "Within the expanded filter category",
      "geometry": "Reference geometry: A named preview tile.",
      "interaction": "Choose which filter to preview for the current effect layer.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Filter thumbnail” in its owning Filter Gallery context."
    },
    {
      "id": "filter-settings",
      "name": "Filter settings",
      "role": "group",
      "description": "Adjust filter-specific settings and evaluate the preview.",
      "placement": "Right-side settings column",
      "geometry": "Reference geometry: A vertical group for the selected filter.",
      "interaction": "Adjust filter-specific settings and evaluate the preview.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Filter settings” in its owning Filter Gallery context."
    },
    {
      "id": "effect-stack",
      "name": "Effect stack",
      "role": "list",
      "description": "Check effect order and which effect is currently selected.",
      "placement": "Below the settings in the dialog",
      "geometry": "Reference geometry: Stacked rows with one entry per effect.",
      "interaction": "Check effect order and which effect is currently selected.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Effect stack” in its owning Filter Gallery context."
    },
    {
      "id": "visibility-eye",
      "name": "Visibility eye",
      "role": "button",
      "description": "Temporarily bypass or restore that filter in the preview.",
      "placement": "Leading column on an effect row",
      "geometry": "Reference geometry: Separate eye target on each effect row.",
      "interaction": "Temporarily bypass or restore that filter in the preview.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Visibility eye” in its owning Filter Gallery context."
    },
    {
      "id": "ok",
      "name": "OK",
      "role": "button",
      "description": "Apply the combined enabled effects to the selected layer.",
      "placement": "At the top of the dialog action column",
      "geometry": "Reference geometry: A single confirmation button.",
      "interaction": "Apply the combined enabled effects to the selected layer.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “OK” in its owning Filter Gallery context."
    },
    {
      "id": "result-layer",
      "name": "Result layer",
      "role": "treeitem",
      "description": "The layer to which the accepted filter stack was applied.",
      "placement": "Layers dock in the document workspace.",
      "geometry": "A single highlighted layer row.",
      "interaction": "Verify the target after confirming the filter dialog.",
      "keyboard": "In the atlas, focus this row and press Enter to inspect.",
      "accessibility": "Give the layer a descriptive name and expose its selected state."
    }
  ],
  "sources": [
    {
      "title": "Apply filters from the filter gallery",
      "url": "https://helpx.adobe.com/photoshop/desktop/effects-filters/get-started-with-filters/apply-filters-from-the-filter-gallery.html",
      "note": "Adobe documentation · Apply filters from the filter gallery"
    },
    {
      "title": "Apply filters",
      "url": "https://www.adobe.com/learn/photoshop/web/applying-filters-basics",
      "note": "Adobe documentation · Browse the Filter Gallery • desktop video transcript, 00:21–03:06"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Over the active document, with preview, filter categories and effect settings side by side.",
    "sizing": "Allocate most space to the preview. Preserve access to the filter list, stack and confirmation on narrower screens.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "A proposed keyboard implementation should let the user inspect and confirm the pending filter stack.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "Preview artwork and filter rendering are illustrative. The sample assumes a regular pixel layer. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "illustrator.appearance"
  ]
};
