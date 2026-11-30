import { record, part, state, autoLayoutGuide, historical } from "./record";
export default record({
  id:"motiff.spacing-inspector",title:"Gap & padding inspector",pattern:"panel",
  description:"The historical auto-layout inspector paired numeric spacing fields with on-canvas handles. A disclosure let designers enter four padding edges independently.",
  purpose:"Distinguish the space between siblings from the inset owned by the parent.",
  placement:"The layout section stays beside the selected frame. Hover handles belong to the frame’s interior.",
  sizing:"A value can affect a single gap, an opposite pair or four edges. The sample keeps the outer frame stable.",
  keyboard:"The editor guide documents arrow keys on the numeric gap field and Tab between on-canvas padding inputs. Atlas inspection uses Tab and Enter.",
  implementation:"The regional guide describes hover handles on the selected container. Shift-drag adjusts the gap in 10 px steps. Option/Alt links opposite padding edges. Atlas design proposal: store gap and four edge values independently.",
  sources:[autoLayoutGuide,historical],
  states:[
    state("numeric","Paired padding","Select the auto-layout board.","The inspector shows a gap and paired horizontal and vertical padding.","The controls identify the two padding axes."),
    state("hover","Canvas gap handle","Hover the spacing between two child rows.","A pink measurement handle marks the gap on the selected board.","The mark occupies the inter-row space and shows its fixture value."),
    state("independent","Independent edges","Open independent padding and change the left edge.","Four labeled inputs appear and the left inset widens.","Top, right, bottom and left have individual values.")
  ],
  elements:[
    part("frame","Selected frame","group","Owns the contents and the insets.","On the canvas.","A bordered card with two children.","Inspect the bounds within which padding is applied."),
    part("gap","Gap field","spinbutton","Reports the distance between children.","Right inspector above Padding.","One numeric value row.","Input or inspect sibling spacing."),
    part("handle","Gap handle","slider","Exposes the editable gap in place.","Between the two children.","A thin pink band with a numeric readout.","Drag or enter a measured spacing value."),
    part("padding","Padding controls","group","Controls paired or per-edge insets.","Below Gap.","Two axis entries or a four-field group.","Expand independent padding to address one edge.")
  ]
});
