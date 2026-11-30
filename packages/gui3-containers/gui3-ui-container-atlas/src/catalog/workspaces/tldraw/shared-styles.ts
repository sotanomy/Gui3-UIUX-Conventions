import type { ContainerNode } from "../../types";
import { base, part } from "./parts";

export const sharedStyles: ContainerNode = {
  id:"tldraw.shared-styles", app:"tldraw",title:"Shared styles inspector",group:"Selection & properties",pattern:"panel",
  description:"A style can have one shared value or mixed values across the selected shapes.",
  purpose:"Tell the designer which property is consistent across a selection and where an edit would affect several objects.",
  states:[
    {id:"single",label:"One shape",trigger:"Select the violet shape.",description:"A single selection exposes its violet color.",acceptance:"One selection frame is visible and one color is identified."},
    {id:"mixed",label:"Mixed colors",trigger:"Extend the selection to the coral shape.",description:"The selection spans two differently colored shapes and the specimen marks their color as mixed.",acceptance:"The inspector avoids naming either swatch as the common value."},
    {id:"shared",label:"Shared color",trigger:"Apply the same violet color to the two selected shapes.",description:"Both shapes share the same color and the inspector marks the common swatch.",acceptance:"The same two shapes remain selected and their common value is explicit."}
  ],
  elements:[
    part("selection","Shape selection","group","Defines which world objects contribute to style aggregation.","On the dotted canvas.","Bounds enclose the selected shape or shapes.","Changing membership recomputes shared styles."),
    part("style-panel","Style panel","region","Receives the style information relevant to the current selection.","In the desktop top-right zone. The mobile toolbar opens the style panel in an anchored popover.","Compact panel with a property label, reported value and swatches.","Read the value exposed for the active property."),
    part("color-value","Color value","status","Distinguishes a common color from multiple values.","Beside the Color label.","Text and a color indicator.","Update on selection or style change."),
    part("swatches","Color choices","group","Represents the available color choices for the selected shapes.","Within the style panel.","Evenly spaced round targets.","Apply a common color across selected shapes.")
  ],
  sources:[
    {title:"DefaultStylePanel · handleKeyDown",url:base+"tldraw/src/lib/ui/components/StylePanel/DefaultStylePanel.tsx#L51-L65",note:"Escape focuses the editor container only when focus is inside the style panel."},
    {title:"MobileStylePanel · popover trigger and placement",url:base+"tldraw/src/lib/ui/components/MobileStylePanel.tsx#L61-L79",note:"The mobile trigger uses a mixed icon for mixed colors. Content placement follows toolbar orientation."},
    {title:"SharedStyle",url:"https://tldraw.dev/reference/editor/SharedStyle",note:"A shared style has a value. Mixed represents different values among selected shapes."},
    {title:"SharedStyle declaration · lines 5–16",url:base+"editor/src/lib/utils/SharedStylesMap.ts#L5-L16",note:"SharedStyle<T> encodes a mixed tag or a shared tag carrying the value."},
    {title:"DefaultStylePanel · lines 34–37",url:base+"tldraw/src/lib/ui/components/StylePanel/DefaultStylePanel.tsx#L34-L37",note:"DefaultStylePanel falls back to useRelevantStyles when no explicit style map is supplied."}
  ],
  evidence:"documented",contract:{placement:"Keep style editing beside the drawing.",sizing:"Reserve a legible property label and swatch area.",overflow:"Let the world-space selection grow independently of the panel.",keyboard:"In the default editor, Escape with focus inside the style panel returns focus to the editor container. Atlas targets accept Tab and Enter.",accessibility:"State the common or mixed value in words.",implementation:"Use a shared-or-mixed property model. The colors and value readout are sample UI."},
  tokens:["panel.background","color.swatch","selection.outline"],related:["tldraw.camera","premiere.properties"]
};
