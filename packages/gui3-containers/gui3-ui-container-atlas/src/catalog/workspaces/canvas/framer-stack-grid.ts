import { page, part, source, state } from "./contracts";
export const flow = page({
  id:"framer.stack-grid",title:"Stack and grid layout",group:"Layout inspector",pattern:"panel",description:"Framer Stacks arrange content along an axis and Grids align content in tracks. The reconstructed edition tiles show how the same items reflow.",purpose:"Choose the right container for content that repeats, wraps or changes orientation.",
  placement:"Selected parent on the page canvas and layout properties at the right.",sizing:"The sample switches between a horizontal Stack, a vertical Stack and two shared grid columns.",overflow:"Preserve content order when changing parent layout.",keyboard:"In the atlas, focus a child, the parent layout or the inspector to review its design text.",
  states:[
    state("row","Horizontal Stack","Set the Stack direction to horizontal.","Three edition tiles sit on one horizontal line.","Sibling order is Field, Ridge, then Coast."),
    state("column","Vertical Stack","Change the Stack direction to vertical.","The same tiles form a single vertical list.","The labels and order survive the axis change."),
    state("grid","Two-column grid","Choose Grid and set two columns.","The first two tiles occupy shared columns; the third starts the next row.","Column tracks stay aligned across rows.")
  ],elements:[
    part("layout","Selected layout parent","group","Inside the canvas.","One outline encloses the edition collection.","Set the arrangement for all children."),
    part("tile","Edition tile","group","Inside the selected layout.","A repeated artwork block with one name.","Move with sibling order when the layout changes."),
    part("mode","Layout type","group","In the contextual inspector.","A Stack or Grid choice.","Choose one-dimensional flow or shared tracks."),
    part("geometry","Arrangement controls","group","Below layout type.","Direction or column controls and a shared gap field.","Specify the geometry appropriate to the selected layout type.")
  ],sources:[source("Framer Academy · Choose between Stacks and grids","https://www.framer.com/academy/lessons/framer-fundamentals-stacks-vs-grids","February 5, 2025 Academy lesson on axes, tracks and parent spacing. Framer flags UI changes after the June 2026 update.")],related:["framer.breakpoint-canvas","rive.layout-inspector"]
});
