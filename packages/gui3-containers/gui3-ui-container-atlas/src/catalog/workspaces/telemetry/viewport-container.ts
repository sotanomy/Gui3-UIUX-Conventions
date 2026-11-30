import type { ContainerNode } from "../../types";
import { guide, part, state, traced } from "./parts";

export const viewportContainer: ContainerNode = {
  id:"rerun.viewport-container",app:"rerun",title:"Blueprint viewport container",group:"Blueprint & viewport",pattern:"canvas",evidence:"documented",
  description:"A blueprint container arranges its children horizontally, vertically, in a grid, or behind tabs.",
  purpose:"Compare simultaneous visualizations with a layout that preserves child identities as allocation changes.",
  states:[
    state("horizontal","Horizontal","Choose a horizontal container for three example views.","The spatial view, plot and log occupy neighboring columns.","Each view has its own title and horizontal allocation."),
    state("vertical","Vertical","Change the container kind to Vertical.","Three views stack down the viewport.","The ordered view names persist and their available heights change."),
    state("grid","Grid","Change the container kind to Grid.","Three children occupy cells in the example two-column grid.","Both rows and columns are visible."),
    state("tabs","Tabs","Switch the container to Tabs and select Velocity.","All three view names remain in the tab strip while the plot fills the viewport.","A single plot is rendered in the shared body.")
  ],
  elements:[
    part("kind","Container kind","combobox","Beside the container name in the fixture inspector.","One current-kind field.","Choose the allocation policy for this parent.","Announce Horizontal, Vertical, Grid or Tabs."),
    part("children","Child allocation","group","Central viewport under the container header.","Owns all child rectangles.","Arrange child content according to its container kind.","Give each region its own heading."),
    part("view-title","View identity","heading","At the top of a view or on its tab.","Compact persistent title.","Keep the view name stable across arrangement changes.","Name the content even in narrow cells."),
    part("tabs","Active view selector","tablist","Across the top of a tab container.","One row with one selected child.","Choose which child owns the shared body.","Expose selected state and related tab panel.")
  ],
  sources:[guide("Rerun · Navigating the Viewer","https://rerun.io/docs/getting-started/configure-the-viewer/navigating-the-viewer","Explains the four container types and hierarchy editing."),traced("crates/viewer_support/re_viewport_blueprint/src/container.rs","L404-L458","ContainerBlueprint::to_tile","Builds an egui_tiles container from the children. It restores the active tab, row or column shares for linear arrangements, and configured or automatic grid columns.")],
  contract:{placement:"The blueprint owns view arrangement in the central viewport.",sizing:"Horizontal uses column shares and Vertical uses row shares. Grid restores both, with an optional explicit column count.",overflow:"Clip each example visualization to its allocated viewport.",keyboard:"Atlas Tab inspection exposes the parent kind, child allocation and selected tab.",accessibility:"Expose the active tab and persistent view names across each arrangement.",implementation:"The linked Rust implementation converts blueprint child IDs to tile IDs before applying the container kind."},
  tokens:["viewport.gutter","container.shares","tabs.active"],related:["rerun.blueprint-tree","foxglove.tab-panel"]
};
