import type { ContainerNode } from "../../types";
import { guide, part, state } from "./parts";

export const panelLayout: ContainerNode = {
  id: "foxglove.panel-layout", app: "foxglove", title: "Split layout and panel settings", group: "Panel layout", pattern: "panel", evidence: "documented",
  description: "Panel titles own local actions. A single settings sidebar follows the selected panel across a split workspace.",
  purpose: "Inspect a particular visualization while keeping its surrounding spatial context.",
  states: [
    state("split", "Split menu", "Open the menu in the Plot title bar.", "Panel operations appear above the selected tile.", "The menu is attached to Plot and the adjacent 3D panel remains visible."),
    state("settings", "Panel settings", "Open settings on the Plot panel.", "Its border is highlighted and the left sidebar shows Plot settings.", "The sidebar title and highlighted tile name agree."),
    state("expanded", "Expanded panel", "Double-click the Plot title or use its expand control.", "Plot temporarily fills the panel area.", "One title bar remains visible with a restore action."),
    state("restored", "Restored split", "Collapse the expanded Plot.", "The Plot and 3D panels again share the layout.", "Both panels have their own title and controls.")
  ],
  elements: [
    part("panel-header","Plot title bar","toolbar","Top of the plot tile.","One row spanning its owner.","Drag the title to reposition the panel. Double-click to expand or collapse.","Provide distinct names for title and expansion."),
    part("panel-menu","Panel menu","menu","Attached to the plot title.","Short menu drawn above the plot.","Choose an action for this tile, including a split.","Identify the panel receiving the command."),
    part("settings-sidebar","Selected panel settings","complementary","Left edge beside the tiles.","An independent column with grouped fields.","Show the settings of the currently selected tile.","Name the selection in the sidebar heading."),
    part("plot","Plot surface","region","Inside the plot tile.","Fills the remaining local tile.","Render the assigned numeric series within this panel's allocation.","Label the quantity and displayed units."),
    part("spatial","3D surface","region","Neighboring tile in the split.","Independent viewport with its own title.","Keep spatial context available next to the plot.","Give the second visualization its own name.")
  ],
  sources: [guide("Foxglove · Panels","https://docs.foxglove.dev/docs/visualization/panels","Title actions, double-click expansion, sidebar ownership and selected-panel outline."),guide("Foxglove · Visualization layouts / Create","https://docs.foxglove.dev/docs/visualization/layouts#create","The current commercial visualization guide describes adding and positioning panels and configuring their settings."),guide("Historical Foxglove Studio · PanelToolbarControls.openSettings","https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelToolbar/PanelToolbarControls.tsx#L57-L74","This historical 1.x mirror sets selectedPanelIds before opening the sidebar. The current commercial handler is unverified.")],
  contract: {placement:"Title bar belongs to the panel. Settings belong to the shared left sidebar.",sizing:"Share the parent span between siblings. Expanded mode allocates the entire panel area to one child.",overflow:"Clip drawings to the tile and scroll long sidebar fields independently.",keyboard:"Foxglove documents comma for panel settings. Atlas Tab targets inspect each part.",accessibility:"Identify selected and expanded panels by text and outline.",implementation:"Atlas reconstruction tracks each tile and the active settings target separately. Historical Studio selected one panel ID before opening settings."},
  tokens:["panel.title.height","layout.gutter","panel.selectedBorder"],related:["foxglove.tab-panel","rerun.viewport-container"]
};
