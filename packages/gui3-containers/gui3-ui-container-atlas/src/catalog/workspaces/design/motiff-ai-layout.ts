import { record, part, state, historical } from "./record";
export default record({
  id:"motiff.ai-layout",title:"AI Layout structure mode",pattern:"canvas",
  description:"Motiff’s historical AI Layout tool inferred temporary groups for mobile screens. Exiting could discard the temporary structure or keep it for subsequent edits.",
  purpose:"Show the difference between temporary editing assistance and a saved layer hierarchy.",
  placement:"The mode command belongs to the design toolbar. Selecting a layer scopes inference to its containing mobile screen. A colored line in Layers marks the affected range.",
  sizing:"Keep the underlying mobile board dimensions stable when entering or leaving structure mode.",
  keyboard:"The original guide documents Shift+M for entering or leaving and Alt/Option+Shift+M for leaving with the inferred structure saved.",
  implementation:"Represent temporary inferred groups separately from saved containers. The specimen depicts an original mobile reading list. It performs no inference.",
  sources:[{title:"Motiff / 妙多 · AI Layout editor guide",url:"https://miaoduo.com/help/others/102543704738048",note:"Describes the original mobile design workflow, temporary groups, ordinary exit and exit with the inferred layout retained."}, historical],
  states:[
    state("freeform","Freeform","Select a layer within a mobile screen.","Independent text and rule layers appear in the layer tree.","No inferred row groups are present."),
    state("temporary","Temporary structure","Enter AI Layout for the mobile screen.","The example shows inferred row groups and bounds for structural editing.","The mode is active and inferred groups are visually distinct."),
    state("saved","Structure retained","Exit using the option that saves the inferred layout.","The mode closes while the row groups remain in the hierarchy.","The toolbar returns to design and both row groups remain present.")
  ],
  elements:[
    part("mode","AI Layout command","button","Enters the temporary structure workflow.","Above the board.","Single labeled command in the toolbar.","Identify whether structure mode is active."),
    part("scope","Mobile screen","group","Bounds the screen whose structure is being examined.","Center of the canvas.","A narrow artboard framing two rows.","Select the screen or one of its layers."),
    part("structure","Layer structure","tree","Distinguishes loose layers from generated grouping.","Alongside the artboard.","Indented compact hierarchy.","Read the parent of each sample row."),
    part("exit","Exit options","menu","Exposes a way to retain the generated structure.","Beside the active mode command in this fixture.","The historical guide places Exit and save AI Layout under the arrow beside the toolbar command. Exact menu geometry is reconstructed.","Choose the save-on-exit workflow if the structure should persist.")
  ]
});
