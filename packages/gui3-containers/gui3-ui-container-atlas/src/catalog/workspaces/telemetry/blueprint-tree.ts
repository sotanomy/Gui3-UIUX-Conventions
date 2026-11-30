import type { ContainerNode } from "../../types";
import { guide, part, state, traced } from "./parts";

export const blueprintTree: ContainerNode = {
  id:"rerun.blueprint-tree",app:"rerun",title:"Blueprint hierarchy and visibility",group:"Blueprint & viewport",pattern:"tree",evidence:"documented",
  description:"The left tree describes the viewport, its containers, views and data results. An entity can have different visibility in different views.",
  purpose:"Change one view's representation of a recorded entity while retaining the underlying recording.",
  states:[
    state("expanded","Expanded hierarchy","Expand the example viewport, container and two views.","The same entity path is shown under two distinct view owners.","Each entity row can be traced back to its containing view."),
    state("hover","Row actions","Hover the entity under Scene A.","Visibility and removal controls appear next to that row.","The controls are attached to the Scene A occurrence."),
    state("hidden","Hidden in one view","Choose the eye control for the Scene A entity.","Its row is muted. Scene B still draws the entity.","The entity remains present under both view owners."),
    state("reset","Reset choices","Open the header reset control with a default blueprint available.","A choice between the default blueprint and heuristic layout appears.","The two reset targets have explicit names.")
  ],
  elements:[
    part("root","Viewport root","treeitem","Top of the blueprint tree.","Root row above nested children.","Expand the viewport's layout structure.","Keep the root distinguishable from each view."),
    part("view","View branch","treeitem","Nested inside its parent container.","Indented row with entity children.","Identify the view that owns an entity's display settings.","Include the view name when describing an entity path."),
    part("entity","Entity occurrence","treeitem","Under the owning view.","Indented row aligned with sibling entities.","Select this data result in the context of its view.","Distinguish equal paths under different views."),
    part("visibility","Entity visibility","button","Trailing side of the hovered row.","Inline eye action.","Update visibility for this view's data result.","Name the affected entity and its view."),
    part("reset","Reset choices","menu","At the blueprint header.","Short menu with the two reset destinations.","Restore the supplied default or generate a heuristic blueprint.","Label the reset destination before activation.")
  ],
  sources:[guide("Rerun · Blueprint panel","https://rerun.io/docs/reference/viewer/blueprints","Tree levels, hover controls, view-specific data blueprints and the two reset destinations."),traced("crates/panels/re_blueprint_tree/src/blueprint_tree.rs","L581-L601","Blueprint tree · data result row actions","The Viewer subdues invisible rows, dispatches update_visibility on change and handles removal separately."),traced("crates/panels/re_blueprint_tree/src/data.rs","L594-L611","DataResultData::update_visibility and removal","The method first looks up the query result through the view ID, then applies visibility at the entity path. Removal resolves the same owning view.")],
  contract:{placement:"Keep hierarchy on the left, separate from the central views.",sizing:"Indent nested groups while preserving room for trailing actions.",overflow:"Allow tree scrolling without moving the viewport.",keyboard:"Atlas Tab inspection exposes each named part and Enter pins its contract.",accessibility:"Expose ownership and hidden state in text as well as an eye glyph.",implementation:"The Viewer at 0aabbd5 resolves data-result visibility in its owning view. Hiding an entire view uses a different viewport-blueprint command."},
  tokens:["tree.depth","row.action","entity.visibility"],related:["rerun.viewport-container","rerun.selection-inspector"]
};
