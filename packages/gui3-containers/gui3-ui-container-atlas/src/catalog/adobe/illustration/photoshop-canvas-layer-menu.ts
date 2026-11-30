import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "photoshop.canvas-layer-menu",
  "app": "photoshop",
  "title": "Canvas layer selection menu",
  "group": "Canvas actions",
  "pattern": "menu",
  "description": "With the Move tool active, right-click in the image on Windows or Control-click on macOS to choose a layer through the context menu. Auto Select can instead pick the uppermost layer or group under the pointer.",
  "purpose": "Resolve which layer should receive the next editing command directly from artwork.",
  "states": [
    {
      "id": "ready",
      "label": "Move tool active",
      "description": "The canvas and Layers panel show the current editing target.",
      "trigger": "Activate the Move tool.",
      "acceptance": "The document is unobscured and its active layer can be identified."
    },
    {
      "id": "menu",
      "label": "Layer choices",
      "description": "A menu offers layer choices at the invocation point.",
      "trigger": "Right-click or Control-click the artwork.",
      "acceptance": "Layer choices are displayed over the clicked canvas area."
    },
    {
      "id": "chosen",
      "label": "Layer selected",
      "description": "The chosen layer becomes selected.",
      "trigger": "Choose a layer name.",
      "acceptance": "The menu closes and the chosen layer is identified in the panel."
    }
  ],
  "elements": [
    {
      "id": "canvas-invocation-point",
      "name": "Canvas invocation point",
      "role": "region",
      "description": "Invoke layer selection from the image.",
      "placement": "Within the document image",
      "geometry": "Reference geometry: Local hit region at the chosen image point.",
      "interaction": "Invoke layer selection from the image.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Canvas invocation point” in its owning Canvas layer selection menu context."
    },
    {
      "id": "move-tool",
      "name": "Move tool",
      "role": "button",
      "description": "Set the tool used to pick layers directly on the canvas.",
      "placement": "In the tools rail",
      "geometry": "Reference geometry: A single tool slot.",
      "interaction": "Set the tool used to pick layers directly on the canvas.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Move tool” in its owning Canvas layer selection menu context."
    },
    {
      "id": "layer-name-entry",
      "name": "Layer-name entry",
      "role": "menuitem",
      "description": "Choose this layer as the next editing target.",
      "placement": "In the context menu over the artwork",
      "geometry": "Reference geometry: One text row per candidate layer.",
      "interaction": "Choose this layer as the next editing target.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Layer-name entry” in its owning Canvas layer selection menu context."
    },
    {
      "id": "selected-layer-row",
      "name": "Selected layer row",
      "role": "treeitem",
      "description": "Verify the layer targeted by the menu action.",
      "placement": "In the Layers panel",
      "geometry": "Reference geometry: A highlighted full-width layer row.",
      "interaction": "Verify the layer targeted by the menu action.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Selected layer row” in its owning Canvas layer selection menu context."
    }
  ],
  "sources": [
    {
      "title": "Select layers",
      "url": "https://helpx.adobe.com/photoshop/desktop/create-manage-layers/transform-manipulate-layers/select-layers.html",
      "note": "Adobe documentation · Select layers in the document window"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "At the point of secondary-click invocation in the image.",
    "sizing": "Size the list to readable layer names. Keep the selected artwork visible around the list.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "Adobe documents right-click on Windows and Control-click on macOS. Atlas inspection also supports focus and Enter.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "Candidate names, ordering, hover treatment and menu geometry are local examples. Adobe documents the selection gesture and result. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "photoshop.layers-panel"
  ]
};
