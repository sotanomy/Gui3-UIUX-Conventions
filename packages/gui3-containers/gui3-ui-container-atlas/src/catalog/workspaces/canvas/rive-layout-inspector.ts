import { page, part, source, state } from "./contracts";
export const layout = page({
  id:"rive.layout-inspector", title:"Responsive layout inspector", group:"Design workspace", pattern:"panel",
  description:"Reconstruction of Rive parent direction and child sizing. Relative children follow the parent arrangement. A child with Fill takes available space, shared with any other Fill children.", purpose:"Assign the layout decision to the right level of the hierarchy.",
  placement:"The stage shows the selected layout alongside its property inspector.", sizing:"Rows and columns follow the parent bounds. Each child chooses its own size mode.", overflow:"Keep the property panel independent of artboard resizing.",keyboard:"In the atlas, use Tab to reach the parent, child and property sections.",
  states:[
    state("row","Parent row","Select the rack layout and set its child direction to Row.","Three module tiles run horizontally inside one selection outline.","The gap is between siblings."),
    state("column","Parent column","Change the selected rack direction to Column.","The same modules stack vertically with the same sibling order.","The first and last labels keep their reading order."),
    state("fill","Child sizing","Return to Row, select the middle child and give it Fill width.","The outer rack stays fixed while the middle tile takes the remaining width. The inspector switches to child sizing.","Only the middle tile owns the Fill width setting.")
  ],
  elements:[
    part("artboard","Artboard bounds","region","Around the sample module rack.","The root available area on the stage.","Supply the parent size for all nested layouts."),
    part("parent","Rack layout","group","Inside the artboard.","One outlined container around three children.","Arrange the modules and set their gap."),
    part("child","Drive module","group","Second item in the rack.","A fixed or flexible tile in this fixture.","Assign sizing to this child without editing sibling settings."),
    part("controls","Layout controls","group","Inside the right inspector.","Related settings appear beneath the selected object name.","Edit the parent's direction or the selected child's width mode.")
  ],
  sources:[source("Rive · Responsive Design","https://rive.app/docs/editor/layouts/layouts-overview","How Layouts work: Fixed, Hug and Fill, and absolute versus relative positioning.")],related:["rive.selection-inspector","framer.stack-grid"]
});
