import { record, part, state, flexibleGuide, penpotSource } from "./record";
export default record({
  id:"penpot.grid-layout",title:"Grid tracks & named areas",pattern:"canvas",
  description:"Grid editing separates track dimensions from cell placement. Selecting Area exposes a field for the name of the selected region.",
  purpose:"Make track editing, explicit placement and semantic area naming visible as different operations.",
  placement:"Tracks surround the board. The contextual cell panel shows controls for the selected cell.",
  sizing:"The fixture uses a two-column, two-row grid. A merged region spans both upper cells.",
  keyboard:"The guide documents entering Edit grid by double-clicking the board. The atlas state selector is the keyboard alternative for these specimens.",
  implementation:"The pinned cell editor provides Auto, Manual and Area modes. Only Area renders the name input. The source also disables Area for invalid selections.",
  sources:[flexibleGuide,{title:"Penpot Guide · Create, name and undo areas",url:"https://help.penpot.app/user-guide/designing/flexible-layouts/#areas",note:"Merge selected cells through their context menu. Choosing Auto returns the area to regular cells."},penpotSource("workspace/sidebar/options/menus/grid_cell.cljs","on-area-name-change and set-cell-mode",167,181,"Changing the name updates selected cells immediately; clearing the field removes their area name."),penpotSource("workspace/sidebar/options/menus/grid_cell.cljs","options*",198,222,"The cell-mode selector contains Auto, Manual and Area. The Area branch renders the grid-area-name text field.")],
  states:[
    state("tracks","Track editing","Open Edit grid on the board.","Two column tracks and two rows gain edit guides.","Tracks are outlined and their sizes can be identified."),
    state("manual","Manual cell","Select a cell and choose Manual placement.","The selected cell has explicit row and column coordinates.","The sidebar shows row 2 and column 1 for the selected example."),
    state("area","Named area","Ctrl-click the two top cells, right-click and choose Merge cells, then choose Area and enter header.","A single named region spans the top row.","The area label on the board agrees with the sidebar name.")
  ],
  elements:[
    part("tracks","Track headers","group","Identify the editable grid columns.","Above the board.","Two column headers aligned to the board.","Inspect track units and boundaries."),
    part("cells","Grid cells","grid","Represent rows, columns and merged regions.","Design canvas.","A two-dimensional selection surface.","Read the current cell span or coordinates."),
    part("mode","Cell placement","radiogroup","Chooses auto, manual or named placement.","Grid cell inspector.","A compact three-choice mode group.","Change the semantics of the selected cell."),
    part("area-name","Area name","textbox","Labels a named grid region.","Below the cell mode.","Single line input with the area identifier.","Name the region after entering Area mode.")
  ]
});
