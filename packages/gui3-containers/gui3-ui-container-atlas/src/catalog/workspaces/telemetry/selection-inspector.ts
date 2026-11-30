import type { ContainerNode } from "../../types";
import { guide, part, state, traced } from "./parts";

export const selectionInspector: ContainerNode = {
  id:"rerun.selection-inspector",app:"rerun",title:"Selection inspector and history",group:"Selection & inspection",pattern:"sidebar",evidence:"documented",
  description:"The selection inspector shows the selected item in context. Logged data follows the current time, while blueprint settings belong to the item's view.",
  purpose:"Move from an entity to one instance or recall a previous selection without losing its view context.",
  states:[
    state("entity","Entity selected","Click a point in an unselected cloud.","The inspector identifies its entity, logged data and view-scoped settings.","The entity path has no individual instance index."),
    state("instance","Instance selected","Click a point again after selecting its entity.","A specific point is identified within the cloud.","Both the entity path and example point index are visible."),
    state("multiple","Ordered multi-selection","Use Ctrl-click or Cmd-click to add another entity.","The inspector lists the selected objects in their addition order.","Both selection identities are visible."),
    state("history","Selection history","Right-click a history arrow.","Past selections appear as separate navigation targets.","Targets name the selections they will restore.")
  ],
  elements:[
    part("identity","Selection identity","heading","Top of the selection panel.","Path and optional instance index.","Identify the current target and its scope.","Include the instance index only for an instance selection."),
    part("raw","Data at cursor","group","Below the identity in the right inspector.","Rows of logged component data.","Read values for the selected time.","State the current example frame next to its values."),
    part("blueprint","Blueprint settings","group","Below the selected object's context.","A separate group of view settings.","Change display configuration for this view.","Make the owning view explicit."),
    part("history-buttons","History navigation","toolbar","In the inspector header.","Two adjacent arrow actions.","Recall earlier or later selections.","Provide Previous selection and Next selection names."),
    part("history-menu","Selection history menu","menu","Beside the history arrows.","A list of named selection targets.","Choose a specific entry from selection history.","Use distinguishable names for entity and instance entries.")
  ],
  sources:[guide("Rerun · Selection","https://rerun.io/docs/reference/viewer/selection","Covers entity-to-instance clicks, ordered multiselection, inspection scopes and navigable history."),traced("crates/panels/re_selection_panel/src/selection_history_ui.rs","L53-L95","history_button_ui","Determines whether a prior or next entry exists and labels and tints the history button accordingly.")],
  contract:{placement:"The right-side inspector follows the active viewer selection.",sizing:"Keep identity and history actions visible above data and blueprint sections.",overflow:"Scroll detail values within the panel.",keyboard:"Rerun documents Ctrl+Shift+Left/Right to navigate past selections.",accessibility:"Expose row order for multiple selections and the owner view for blueprint values.",implementation:"Track data time, selection identity and view context independently."},
  tokens:["inspector.section","selection.path","history.disabled"],related:["rerun.blueprint-tree","rerun.time-panel"]
};
