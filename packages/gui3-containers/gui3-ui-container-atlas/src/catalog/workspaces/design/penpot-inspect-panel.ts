import { record, part, state, penpotSource } from "./record";
export default record({
  id:"penpot.inspect-panel",title:"Inspect sidebar & measurements",pattern:"sidebar",
  description:"A selected layer anchors Penpot’s inspector. Hovering another layer reveals distance, while the Code tab exposes styles and markup for the selection.",
  purpose:"Keep an inspection target stable while the comparison target or representation changes.",
  placement:"The right sidebar follows the selected layer. Measurements appear between the selected object and its hovered neighbor.",
  sizing:"The fixture reserves a stable view for the selected title and its adjacent tag. Code stays inside the sidebar.",
  keyboard:"The guide documents layer selection and pointer measurement. In the atlas the state selector makes the measurement available to keyboard users.",
  implementation:"The reconstruction uses the Info/Code branch. Builds with the inspect-styles flag use Styles, Computed and Code instead. Both branches receive the same selected shapes.",
  sources:[penpotSource("inspect/right_sidebar.cljs","right-sidebar* / inspect-styles",181,208,"Styles, Computed and Code render distinct components in the feature-flagged branch."),{title:"Penpot Guide · Dev tools",url:"https://help.penpot.app/user-guide/dev-tools/",note:"Describes selection, hover measurements, property copying and code for CSS, SVG and HTML."},penpotSource("inspect/right_sidebar.cljs","right-sidebar*",209,228,"In the Info/Code tab switcher, Info receives shapes in attributes* and Code receives the same shapes in code*.")],
  states:[
    state("info","Layer properties","Select the document title in Inspect mode.","The sidebar shows its size and type properties.","The title is outlined and the Info surface names the layer."),
    state("distance","Distance to sibling","Keep the title selected and hover the adjacent tag.","A measure appears between the selected title and the tag.","The title retains its selection while the tag is the hover target."),
    state("code","CSS and markup","Switch the sidebar to Code for the selected title.","The sidebar shows example CSS and HTML for that selection.","The selected title remains visible beside its example snippets.")
  ],
  elements:[
    part("selection","Inspected title","text","The selected layer remains the reference for measurements and code.","On the sample board.","A label with a persistent selection frame.","Inspect or retain the title."),
    part("neighbor","Neighbor tag","group","Provides a second boundary when measuring.","To the right of the title.","An inline tag with a separate box.","Hover to compare distances."),
    part("measure","Distance annotation","status","Displays the sample space between the two objects.","Within the horizontal gap.","A dimension line with an adjacent number.","Read the measured separation while keeping the first selection."),
    part("inspector","Inspect representation","tablist","Switches from layer properties to generated representations.","Top of the inspector.","Tabs remain above the detail panel.","Choose Info or Code for the same selection."),
    part("code","Code output","code","Shows an example representation of the selected title.","Inside the Code view.","Bounded monospaced block.","Review the CSS and markup for handoff.")
  ]
});
