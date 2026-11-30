import { record, part, state, flexibleGuide, penpotSource } from "./record";
export default record({
  id:"penpot.flex-layout",title:"Flex board & child positioning",pattern:"canvas",
  description:"A Penpot board can arrange children in a line or wrap them across lines. An absolutely positioned child leaves that flow.",
  purpose:"Show which controls belong to a board and which belong to an individual child.",
  placement:"Board behavior appears in the Design sidebar. Selecting a child exposes child positioning.",
  sizing:"In the specimen, a narrower board wraps the third item. An absolute item occupies an independent position.",
  keyboard:"Penpot documents Shift+A for adding flex layout. In the atlas, Tab and Enter inspect the displayed controls.",
  implementation:"The source toggles layout-wrap-type for selected IDs. Absolute positioning belongs to a selected child, as described by the flex guide.",
  sources:[flexibleGuide,penpotSource("workspace/sidebar/options/menus/layout_container.cljs","wrap-row",193,201,"The button exposes its current pressed state and accessible name Wrap."),penpotSource("workspace/sidebar/options/menus/layout_container.cljs","layout-container-menu / toggle-wrap",1158,1167,"The toggle reads the current wrap type and emits update-layout for the selected IDs with wrap or nowrap.")],
  states:[
    state("row","Single row","Select a horizontal flex board.","The three modules occupy one line.","Wrap is off and the order is A, B, C."),
    state("wrap","Wrapped rows","Enable wrap and narrow the board.","The last child moves to the next line.","The inspector reports wrap and the board contains a visible second row."),
    state("absolute","Absolute child","Select the third child and enable absolute positioning.","Two children remain in flow. The third moves independently.","The child owns the position control and its selection boundary is visible.")
  ],
  elements:[
    part("board","Flex board","group","Owns the flow and inner space.","Canvas center.","Outlined container with a constrained inline size.","Select the board to edit layout."),
    part("wrap","Wrap toggle","switch","Switches between a single line and wrapping.","Beside the flex direction.","One named toggle with an on/off value.","Enable wrap on the parent."),
    part("child","Third flex child","group","Can occupy a flow slot or an absolute position.","Within the parent board.","A compact module with its own label.","Select C to inspect its positioning."),
    part("position","Child position","radiogroup","Determines whether the selected child participates in flow.","Child properties section.","A row displaying the selected mode.","Enable absolute positioning for the selected child.")
  ]
});
