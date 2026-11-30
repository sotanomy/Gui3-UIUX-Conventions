import type { ContainerNode } from "../../types";
import { guide, part, state } from "./parts";

export const tabPanel: ContainerNode = {
  id:"foxglove.tab-panel",app:"foxglove",title:"Grouping panels into tabs",group:"Panel layout",pattern:"tabs",evidence:"documented",
  description:"One grouping action keeps selected panels together on a tab. A second creates one tab for each panel.",
  purpose:"Choose between keeping related views visible together and assigning the same space to alternative views.",
  states:[
    state("selected-panels","Panels selected","Select two panels with the Panel settings sidebar closed, then hover a selected tile.","Grouping actions appear over the outlined tiles.","The two actions describe different group structures."),
    state("grouped","One tab, two panels","Choose Group in tab.","One active tab contains the existing side-by-side panels.","Both visualizations are visible under the same tab name."),
    state("separate","One tab per panel","Choose Create 2 tabs for the original selection.","Two tabs share one content region. The first shows the plot.","The inactive 3D tab has no visible content tile."),
    state("switched","Second tab active","Activate 3D in the two-tab version.","The spatial view replaces the plot beneath the strip.","The active indicator belongs to 3D.")
  ],
  elements:[
    part("selection","Selected panel set","group","In the workspace before grouping.","Multiple outlined tiles.","Collect the panels that will move into the tab panel.","Show a visible selection marker on each member."),
    part("commands","Grouping commands","toolbar","Above a selected panel.","Compact action strip.","Offer grouping together or creating a tab per selected panel.","Include the number of destination tabs in the second action."),
    part("strip","Tab strip","tablist","Above the active content region.","One row of tab titles.","Select a tab or drag it within or between tab panels.","Expose the current tab in both text and styling."),
    part("content","Active tab contents","tabpanel","Below the tab strip.","May contain a group of panels or one panel.","Render the subtree of the current tab.","Tie the region name to the active tab."),
    part("add","Add tab","button","End of the tab strip.","Compact plus action.","Add a further tab to this Tab panel.","Provide the explicit label Add tab.")
  ],
  sources:[guide("Foxglove · Tab panel","https://docs.foxglove.dev/docs/visualization/panels/tab","Describes grouping together, separate tabs per panel, multiselection constraint, renaming, adding and rearranging tabs.")],
  contract:{placement:"The Tab panel owns its strip and selected content subtree.",sizing:"Preserve nested split allocation within a grouped tab. Give a solitary panel the full body.",overflow:"Allow a long strip to scroll while its content retains its allocation.",keyboard:"The guide documents Cmd-click for selecting multiple panels. The atlas supports keyboard inspection.",accessibility:"Name the two operations separately and expose active tab state.",implementation:"Represent each tab as a title plus a nested layout subtree. Track a selected tab per container."},
  tokens:["tab.activeIndicator","tabs.rowHeight","selection.outline"],related:["foxglove.panel-layout","rerun.viewport-container"]
};
