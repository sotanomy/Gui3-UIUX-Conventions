import { page, part, source, state } from "./contracts";
export const guides = page({
  id:"framer.layout-guides",title:"Breakpoint layout guides",group:"Layout inspector",pattern:"canvas",description:"A selected breakpoint owns its layout-grid settings. This reconstruction shows columns or rows over the same page design.",purpose:"Use alignment guides while preserving the actual page layout.",
  placement:"An overlay sits inside the selected breakpoint, with settings in the right panel.",sizing:"Guide margins and gaps divide the frame into rows or columns.",overflow:"Guides end at the chosen frame boundary.",keyboard:"In the atlas, focus the overlay and guide controls to read how they relate.",
  states:[
    state("hidden","Guides hidden","Select a breakpoint with guides hidden.","The selected feature frame is shown with its authored page elements.","No grid bands obscure the artwork."),
    state("columns","Column guides","Select the breakpoint, open the Framer logo menu, hover View, choose Show Guides, then choose columns in the right panel.","Vertical bands span the selected frame between its side margins.","The design beneath the guides keeps its original layout."),
    state("rows","Row guides","Set the guide type to rows.","Horizontal bands replace the columns while the same feature stays in place.","The inspector shows a row-based guide configuration.")
  ],elements:[
    part("frame","Selected breakpoint frame","group","On the canvas.","A single bounded page beneath its breakpoint label.","Choose the breakpoint whose guide settings will be edited."),
    part("overlay","Guide overlay","presentation","Over the page content.","Translucent bands clipped to the selected frame.","Visualize a row or column alignment grid in the editor.", ["columns", "rows"]),
    part("guide-type","Guide type","group","In the Guides settings.","A rows or columns selection.","Choose which axis the overlay divides."),
    part("spacing","Guide spacing","group","Below guide type.","Labeled gap and margin values.","Change guide geometry without moving content elements.", ["columns", "rows"])
  ],sources:[source("Framer Help · Adding a layout grid","https://www.framer.com/help/articles/layout-grids/","Show layout guides and Adjust grid properties: Show Guides is absent without a selected breakpoint. The grid overlay is editor-only.")],related:["framer.breakpoint-canvas","framer.stack-grid"]
});
