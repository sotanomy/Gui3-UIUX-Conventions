import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "illustrator.contextual-task-bar",
  "app": "illustrator",
  "title": "Contextual Task Bar",
  "group": "Canvas actions",
  "pattern": "toolbar",
  "description": "The floating bar responds to selection and tool. Open paths, groups and linked images each offer different next steps. Its overflow can pin, reset or hide the bar. Window > Contextual Task Bar brings it back.",
  "purpose": "Bring the next relevant vector-editing commands to the current selection.",
  "states": [
    {
      "id": "blank",
      "label": "Blank artboard",
      "description": "Offer drawing and image placement actions.",
      "trigger": "Create a blank document.",
      "acceptance": "Drawing and placing commands appear without selection bounds."
    },
    {
      "id": "path",
      "label": "Open path",
      "description": "Offer joining the endpoints and editing the path.",
      "trigger": "Select an open path.",
      "acceptance": "The open path has a joining command."
    },
    {
      "id": "group",
      "label": "Group selected",
      "description": "Offer ungrouping, isolation and recoloring.",
      "trigger": "Select a grouped set of objects.",
      "acceptance": "The group exposes ungroup and isolation actions."
    },
    {
      "id": "linked-image",
      "label": "Linked image",
      "description": "Offer embedding, relinking, and image editing.",
      "trigger": "Select a linked image.",
      "acceptance": "The placed image exposes embed and relink actions."
    },
    {
      "id": "options",
      "label": "Bar options",
      "description": "Show bar placement and visibility commands.",
      "trigger": "Open More options.",
      "acceptance": "The overflow visibly exposes placement choices."
    }
  ],
  "elements": [
    {
      "id": "selection-bounds",
      "name": "Selection bounds",
      "role": "img",
      "description": "Identify which objects supply the context for available actions.",
      "placement": "Around selected objects on the artboard",
      "geometry": "Reference geometry: Bounds follow artwork in the specimen.",
      "interaction": "Identify which objects supply the context for available actions.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Selection bounds” in its owning Contextual Task Bar context."
    },
    {
      "id": "floating-bar",
      "name": "Floating bar",
      "role": "toolbar",
      "description": "Keep selection-dependent actions close to their owner.",
      "placement": "Over the active artboard",
      "geometry": "Reference geometry: A compact horizontal strip near the selection.",
      "interaction": "Keep selection-dependent actions close to their owner.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Floating bar” in its owning Contextual Task Bar context."
    },
    {
      "id": "primary-actions",
      "name": "Primary actions",
      "role": "group",
      "description": "Change the available commands with the selected object type.",
      "placement": "Center of the floating toolbar",
      "geometry": "Reference geometry: Flexible cells sized for current action names.",
      "interaction": "Change the available commands with the selected object type.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Primary actions” in its owning Contextual Task Bar context."
    },
    {
      "id": "overflow-control",
      "name": "Overflow control",
      "role": "button",
      "description": "Open placement and visibility commands.",
      "placement": "Trailing edge of the bar",
      "geometry": "Reference geometry: Single compact ellipsis target.",
      "interaction": "Open placement and visibility commands.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Overflow control” in its owning Contextual Task Bar context."
    },
    {
      "id": "placement-commands",
      "name": "Placement commands",
      "role": "menu",
      "description": "Pin, reset or hide the contextual toolbar.",
      "placement": "Next to the overflow button",
      "geometry": "Reference geometry: Popup sized to its command names.",
      "interaction": "Pin, reset or hide the contextual toolbar.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Placement commands” in its owning Contextual Task Bar context."
    }
  ],
  "sources": [
    {
      "title": "Contextual Task Bar overview",
      "url": "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/contextual-task-bar-overview.html",
      "note": "Adobe documentation · Options shown for different objects and tools"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Within the document canvas near the selected artwork.",
    "sizing": "Keep related commands together. Give placement options a separate menu anchored to the overflow control.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "The atlas exposes each visible command to keyboard focus and Enter for inspection.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "Sample art and exact overflow positioning are authored. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "illustrator.properties",
    "photoshop.contextual-task-bar"
  ]
};
