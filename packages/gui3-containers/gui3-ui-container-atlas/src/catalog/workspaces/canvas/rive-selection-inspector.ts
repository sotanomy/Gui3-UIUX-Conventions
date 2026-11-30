import { page, part, source, state } from "./contracts";
export const selection = page({
  id:"rive.selection-inspector",title:"Selection property inspector",group:"Design workspace",pattern:"panel",description:"The right Inspector follows selection. In this reconstructed dial, expanding Computed Transform reveals the resolved position after parent transforms and constraints.",purpose:"Explain which position can be edited and which positions describe the resolved object.",
  placement:"Persistent right-hand pane beside the stage.",sizing:"Use grouped name/value rows and disclosure for the extra coordinate systems.",overflow:"Keep the active selection visible while the inspector scrolls.",keyboard:"Atlas Tab navigates the drawn property groups. Enter pins a field contract.",
  states:[
    state("stage","Nothing selected","Deselect the objects on the stage.","The selection outline clears and stage background settings appear.","The panel no longer presents an object's Transform fields."),
    state("shape","Shape selected","Select the foreground dial shape.","A bounding box marks the shape, and the inspector shows local position, scale and rotation.","The selected shape name appears above the editable properties."),
    state("computed","Computed transform","Expand Computed Transform for the selected shape.","Read-only World, Artboard and Local coordinates appear below Transform.","Resolved values are visually distinct from editable transform fields.")
  ],elements:[
    part("target","Dial shape","graphic","Inside the center artboard.","A vector object with a rectangular selection boundary.","Select this object to reveal its properties."),
    part("background","Stage background settings","group","Inspector with the stage deselected.","Separate color swatches for the two authoring modes.","Choose the background used by each editor mode.", ["stage"]),
    part("transform","Transform properties","group","Inspector below the shape name.","Paired X/Y fields plus scale and rotation.","Adjust position relative to the object's parent.", ["shape", "computed"]),
    part("computed","Computed Transform disclosure","group","Below the editable position fields.","An expandable section of read-only coordinate rows.","Inspect the resolved coordinate systems after parent transformations.", ["shape", "computed"])
  ],sources:[source("Rive · Inspector","https://rive.app/docs/editor/interface-overview/inspector","Selection properties, Transform properties, Computed Transform and File properties."),source("Rive · Hierarchy","https://rive.app/docs/editor/interface-overview/hierarchy#lock-isolate-and-hide-items","Hovering a hierarchy item exposes lock, isolate and hide controls."),source("Rive · Viewport","https://rive.app/docs/editor/interface-overview/stage","Stage background colors: separate Design and Animate colors belong to the active space and affect only the editor.")],related:["rive.layout-inspector"]
});
