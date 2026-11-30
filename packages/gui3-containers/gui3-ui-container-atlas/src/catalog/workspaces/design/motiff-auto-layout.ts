import { record, part, state, autoLayoutGuide, historical } from "./record";
export default record({
  id: "motiff.auto-layout", title: "Auto-layout sizing inspector", pattern: "panel",
  description: "The historical Motiff editor exposed different size policies for a parent and its children. Width and height could follow separate rules.",
  purpose: "Specify which object owns an axis before assigning hug, fill or fixed sizing.",
  placement: "Parent and child layers share a canvas. The Design sidebar reports the width policy of the current selection.",
  sizing: "The fixture keeps padding constant so the selected width policy accounts for the changing boundary.",
  keyboard: "Motiff documented Shift+A to add auto layout to a selection. Tab inspects each named target in the atlas.",
  implementation: "A hug parent sizes around its contents. A fill child receives available room. The historical guide describes a hug parent switching to fixed when a child is set to fill.",
  sources: [autoLayoutGuide, historical],
  states: [
    state("hug","Hug contents","Select the row and set width to Hug contents.","The row contracts around its icon and label.","The selection encloses the short content and both padding edges."),
    state("fill","Fill container","Select the inner label and set its width to Fill container.","When a child becomes Fill on an axis, a Hug parent switches to Fixed on that axis. The child uses remaining space after padding and gaps.","The child boundary reaches the row’s inner right edge."),
    state("fixed","Fixed width","Set the selected label width to a fixed value.","The label keeps a fixed allocation within the wider row.","The inspector displays a numeric width and spare room remains to its right."),
  ],
  elements: [
    part("row","Parent layout row","group","Owns direction and inner padding.","On the canvas around both children.","A selected or outlined horizontal strip.","Read the parent policy before changing a child."),
    part("label","Text child","text","Receives the width policy within the row.","After the square icon.","One line inside a resizable child boundary.","Select the label to expose fill or fixed sizing."),
    part("policy","Width policy","combobox","Identifies the sizing relationship for the selected axis.","Sizing section of the right inspector.","A compact value row with a mode name.","Choose a policy matching the selected layer."),
    part("width","Width readout","spinbutton","Shows the specimen selection width.","Under the width policy.","A labeled numeric cell.","Inspect the number alongside the active policy.")
  ]
});
