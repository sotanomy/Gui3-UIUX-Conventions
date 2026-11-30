import type { ContainerNode } from "../../types";

export const container: ContainerNode = {
  "id": "illustrator.tool-flyout",
  "app": "illustrator",
  "title": "Grouped tool flyout",
  "group": "Toolbars",
  "pattern": "menu",
  "description": "A corner triangle identifies tools with hidden alternatives. Press and hold reveals the group. Hover exposes the shortcut. Repeated Alt-click (Windows) or Option-click (macOS) cycles through hidden tools.",
  "purpose": "Discover related tools in an existing slot and switch the current tool.",
  "states": [
    {
      "id": "rest",
      "label": "Group available",
      "description": "A small triangle marks its lower-right corner.",
      "trigger": "Look at a grouped tool.",
      "acceptance": "A corner marker is visible on the grouped slot."
    },
    {
      "id": "tooltip",
      "label": "Shortcut tooltip",
      "description": "Show a tooltip naming the tool and its keyboard shortcut.",
      "trigger": "Hover over a tool with a shortcut.",
      "acceptance": "The name and shortcut appear together beside the rail."
    },
    {
      "id": "flyout",
      "label": "Group open",
      "description": "Show related tools beside the toolbar.",
      "trigger": "Press and hold the tool.",
      "acceptance": "Related tools are visible as separate choices."
    },
    {
      "id": "selected",
      "label": "Tool selected",
      "description": "Use the chosen tool in the document.",
      "trigger": "Choose a hidden tool.",
      "acceptance": "The current cell or status reflects the chosen alternative."
    }
  ],
  "elements": [
    {
      "id": "toolbar-slot",
      "name": "Toolbar slot",
      "role": "button",
      "description": "Press and hold to open grouped alternatives.",
      "placement": "In the left toolbar",
      "geometry": "Reference geometry: One persistent tool cell.",
      "interaction": "Press and hold to open grouped alternatives.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Toolbar slot” in its owning Grouped tool flyout context."
    },
    {
      "id": "triangle-indicator",
      "name": "Triangle indicator",
      "role": "img",
      "description": "Signal that additional tools share this cell.",
      "placement": "Lower-right corner of the tool icon",
      "geometry": "Reference geometry: Small triangular marker inside the existing slot.",
      "interaction": "Signal that additional tools share this cell.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Triangle indicator” in its owning Grouped tool flyout context."
    },
    {
      "id": "tooltip",
      "name": "Tooltip",
      "role": "tooltip",
      "description": "Identify the tool and show its shortcut.",
      "placement": "Near the hovered toolbar slot",
      "geometry": "Reference geometry: Short content-sized label.",
      "interaction": "Identify the tool and show its shortcut.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Tooltip” in its owning Grouped tool flyout context."
    },
    {
      "id": "tool-row",
      "name": "Tool row",
      "role": "menuitem",
      "description": "Choose a tool from the group.",
      "placement": "Within the grouped flyout",
      "geometry": "Reference geometry: One named row per alternative.",
      "interaction": "Choose a tool from the group.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Tool row” in its owning Grouped tool flyout context."
    },
    {
      "id": "current-tool",
      "name": "Current tool",
      "role": "status",
      "description": "Confirm which tool is ready for use.",
      "placement": "In the active tool slot or its contextual readout",
      "geometry": "Reference geometry: Compact current-tool indicator.",
      "interaction": "Confirm which tool is ready for use.",
      "keyboard": "In the desktop atlas, focus the visible target and press Enter to pin its design details.",
      "accessibility": "Name this target “Current tool” in its owning Grouped tool flyout context."
    }
  ],
  "sources": [
    {
      "title": "Select and use tools in the toolbar",
      "url": "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/select-and-use-tools-in-the-toolbar.html",
      "note": "Adobe documentation · Select a tool"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Attached to the active tool slot along the workspace rail.",
    "sizing": "Show one toolbar cell when closed. Let the tool list expand into the canvas.",
    "overflow": "The reference keeps focal controls inside the available canvas. Long inspector content scrolls inside its panel.",
    "keyboard": "Hover shows a tool shortcut. On the desktop, Alt/Option-click cycles alternatives; the atlas offers keyboard inspection.",
    "accessibility": "Identify the current selection and name each control in context. Provide a keyboard equivalent to pointer inspection.",
    "implementation": "Hover delay and flyout placement are specimen choices. State names and design geometry belong to the atlas; linked Adobe guides describe the product behavior."
  },
  "tokens": [
    "illustration.surface",
    "illustration.selection",
    "illustration.focus"
  ],
  "related": [
    "illustrator.contextual-task-bar"
  ]
};
