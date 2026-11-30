import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "photoshop.layers-panel",
  "app": "photoshop",
  "title": "Layers panel",
  "group": "Panels",
  "pattern": "layers",
  "description": "The disclosure triangle changes the visible tree. The eye column separately changes document visibility. The active image or mask thumbnail carries a border. Option/Alt-clicking an eye isolates its layer. Repeating that gesture restores earlier visibility if other rows were left alone.",
  "purpose": "Identify precisely which layer or mask receives an edit, with independent controls for hierarchy and visibility.",
  "states": [
    {
      "id": "layer",
      "label": "Layer targeted",
      "description": "The border encloses the image target.",
      "trigger": "Select a layer's image thumbnail.",
      "acceptance": "The content thumbnail alone carries the active border."
    },
    {
      "id": "mask",
      "label": "Mask targeted",
      "description": "The border moves to the grayscale mask.",
      "trigger": "Select its neighboring mask thumbnail.",
      "acceptance": "The border belongs to the mask thumbnail."
    },
    {
      "id": "collapsed",
      "label": "Group collapsed",
      "description": "The group's child rows disappear while the artwork remains visible.",
      "trigger": "Collapse a layer group.",
      "acceptance": "The canvas still shows the composition after child rows disappear."
    },
    {
      "id": "solo",
      "label": "Layer isolated",
      "description": "Other eye indicators switch off and the canvas isolates the selected layer.",
      "trigger": "Alt/Option-click one eye.",
      "acceptance": "Only the foreground remains visible in the sample artwork."
    }
  ],
  "elements": [
    {
      "id": "disclosure-triangle",
      "name": "Disclosure triangle",
      "role": "button",
      "description": "Expand or collapse child rows while preserving document visibility.",
      "placement": "Before the group folder in the layer stack",
      "geometry": "Reference geometry: Single disclosure cell on the group row.",
      "interaction": "Expand or collapse child rows while preserving document visibility.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Disclosure triangle” in its owning Layers panel context."
    },
    {
      "id": "visibility-column",
      "name": "Visibility column",
      "role": "button",
      "description": "Toggle visibility; Alt/Option-click to isolate a layer.",
      "placement": "Leftmost column of each layer row",
      "geometry": "Reference geometry: One aligned eye target per displayed layer.",
      "interaction": "Toggle visibility; Alt/Option-click to isolate a layer.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Visibility column” in its owning Layers panel context."
    },
    {
      "id": "image-thumbnail",
      "name": "Image thumbnail",
      "role": "button",
      "description": "Select the layer content as the paint or edit target.",
      "placement": "Immediately before the mask in the active layer row",
      "geometry": "Reference geometry: A compact image tile with its own selection outline.",
      "interaction": "Select the layer content as the paint or edit target.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Image thumbnail” in its owning Layers panel context."
    },
    {
      "id": "mask-thumbnail",
      "name": "Mask thumbnail",
      "role": "button",
      "description": "Select the mask as the editing target.",
      "placement": "Beside the image thumbnail of a masked layer",
      "geometry": "Reference geometry: An independent grayscale tile with an active border.",
      "interaction": "Select the mask as the editing target.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Mask thumbnail” in its owning Layers panel context."
    },
    {
      "id": "layer-name",
      "name": "Layer name",
      "role": "treeitem",
      "description": "Select a layer for subsequent editing.",
      "placement": "After thumbnails in a layer row",
      "geometry": "Reference geometry: Remaining row width, with space for the layer name.",
      "interaction": "Select a layer for subsequent editing.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Layer name” in its owning Layers panel context."
    }
  ],
  "sources": [
    {
      "title": "Show and hide layers and groups",
      "url": "https://helpx.adobe.com/photoshop/desktop/create-manage-layers/create-layer-compositions/show-and-hide-layers-and-groups.html",
      "note": "Adobe documentation · Solo mode; Expand or collapse layer groups"
    },
    {
      "title": "Edit and refine existing layer masks",
      "url": "https://helpx.adobe.com/photoshop/desktop/create-masks/layer-masks/edit-and-refine-layer-masks.html",
      "note": "Adobe documentation · Switch between editing the mask and the layer"
    },
    {
      "title": "Select layers",
      "url": "https://helpx.adobe.com/photoshop/desktop/create-manage-layers/transform-manipulate-layers/select-layers.html",
      "note": "Adobe documentation · Select layers in the document window"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "In the dock next to the active document.",
    "sizing": "Reserve separate columns for visibility, content and mask thumbnails. Layer labels absorb remaining width.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "In Photoshop, Ctrl/Cmd-click a layer row outside its thumbnail to add a noncontiguous layer. Atlas targets support focus and pinning.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "Sample layer names and composition belong to the fixture. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "photoshop.canvas-layer-menu",
    "photoshop.contextual-task-bar"
  ]
};
