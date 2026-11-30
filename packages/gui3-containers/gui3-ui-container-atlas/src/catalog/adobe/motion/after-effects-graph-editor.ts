import type { ContainerNode } from "../../types";

export const afterEffectsGraphEditor: ContainerNode = {
  "id": "after-effects.graph-editor",
  "app": "after-effects",
  "title": "Graph Editor options",
  "group": "Timeline & keyframes",
  "pattern": "menu",
  "description": "Choose both which animated properties to display and how to graph them in the Timeline.",
  "purpose": "Auto chooses speed for spatial properties such as Position, and value for other properties.",
  "states": [
    {
      "id": "options",
      "label": "Options menu",
      "description": "Show automatic, value, speed and reference settings.",
      "trigger": "Open Graph Type and Options.",
      "acceptance": "Graph mode commands are visible above their invoker."
    },
    {
      "id": "value",
      "label": "Value graph",
      "description": "Show property value over time.",
      "trigger": "Choose Edit Value Graph.",
      "acceptance": "The y-axis expresses a property value."
    },
    {
      "id": "speed",
      "label": "Speed graph",
      "description": "Use speed units on the vertical axis and show the rate of change over time.",
      "trigger": "Choose Edit Speed Graph.",
      "acceptance": "The y-axis expresses change per second."
    },
    {
      "id": "reference",
      "label": "Reference overlaid",
      "description": "Show the alternate graph in the background as read-only with a gray right scale.",
      "trigger": "Turn on Show Reference Graph.",
      "acceptance": "The alternate plot remains visually secondary and has a separate scale."
    }
  ],
  "elements": [
    {
      "id": "graph-type-menu",
      "name": "Graph type menu",
      "role": "button",
      "description": "Keep representation settings distinct from property selection.",
      "placement": "Below chart.",
      "geometry": "Atlas fixture: Compact icon.",
      "interaction": "Keep representation settings distinct from property selection.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Announce the graph type options control.",
      "accessibility": "Expose Graph type menu with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "graph-type-choices",
      "name": "Graph Type choices",
      "role": "menuitemradio",
      "description": "Expose value and speed as alternate representations.",
      "placement": "Inside graph type menu.",
      "geometry": "Atlas fixture: Stacked menu rows.",
      "interaction": "Expose value and speed as alternate representations.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Expose the selected value or speed mode.",
      "accessibility": "Expose Graph Type choices with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "show-reference-graph",
      "name": "Show reference graph",
      "role": "menuitemcheckbox",
      "description": "Allow a second, read-only comparison layer.",
      "placement": "In graph type menu.",
      "geometry": "Atlas fixture: Checkable menu row.",
      "interaction": "Allow a second, read-only comparison layer.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Announce whether the secondary graph is enabled.",
      "accessibility": "Expose Show reference graph with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "editable-keyframe",
      "name": "Editable keyframe",
      "role": "slider",
      "description": "Mark the points of the foreground curve that can be adjusted.",
      "placement": "On editable curve.",
      "geometry": "Atlas fixture: Keyframe glyph.",
      "interaction": "Mark the points of the foreground curve that can be adjusted.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Name the foreground keyframe and its represented quantity.",
      "accessibility": "Expose Editable keyframe with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "reference-axis",
      "name": "Reference axis",
      "role": "img",
      "description": "Associate the gray right axis with the read-only plot.",
      "placement": "Right of graph.",
      "geometry": "Atlas fixture: Vertical numeric scale.",
      "interaction": "Associate the gray right axis with the read-only plot.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Describe the right scale as read-only comparison data.",
      "accessibility": "Expose Reference axis with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "Animation basics",
      "url": "https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/animation-basics/animation-basics.html",
      "note": "Graph options in the Graph Editor"
    },
    {
      "title": "Speed",
      "url": "https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/speed-between-keyframes/speed.html",
      "note": "Control speed with the speed graph"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Open the graph type menu from the Graph Editor’s bottom toolbar.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Atlas keyboard model: Tab reaches the graph type trigger, illustrated choices and keyframe target. Enter pins the current choice or point for review.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "Auto chooses speed for spatial properties such as Position, and value for other properties. A secondary reference graph can be displayed behind the editable graph and has its own gray scale. Show Properties selects the property set. Graph Type and Options controls the representation. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "after-effects.composition-mini-flowchart"
  ]
};
