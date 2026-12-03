# MaterialCraft · Graph editor panel

**Card** `materialcraft/graph-editor-panel` · Wave 2 · [Card Issue #86](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/86) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | MaterialCraft, `storytold/materialcraft` at [`41cdc4edb311366d5baf7e554cdc92d983b1e1b4`](https://github.com/storytold/materialcraft/tree/41cdc4edb311366d5baf7e554cdc92d983b1e1b4) (workspace version `0.4.1`), egui front end in `crates/ui-egui` |
| Upstream name | `graph::canvas::show` (re-exported as `graph::show`) in `crates/ui-egui/src/graph/canvas.rs`, rendered edge-to-edge as the `group_view` of `Panel::Graph` in `crates/ui-egui/src/docking.rs` |
| Parent container | `Panel::Graph` inside `craft-ui`'s `DockArea` (`docking.rs`), the protected central workspace panel that stays docked, accepts no sibling tabs, and cannot be closed or floated |
| Child content | One shared top `graph::toolbar::show` strip above a mutually exclusive body chosen per frame in priority order: (1) the **function editor** (`function::show_graph`), (2) the **pattern editor** (`pattern::show` for `"fx_map"` nodes), or (3) the **material graph canvas** (`graph::canvas::canvas`, accessible `Role::Canvas` named `"Node graph"`). |
| Aliases | Graph (dock panel title), Graph editor panel, Node graph (canvas accessibility label). State `MaterialCraftApp.function_editor: Option<FunctionEditor>`, `MaterialCraftApp.pattern_editor: Option<PatternEditor>`, `MaterialCraftApp.graph_parents: Vec<GraphParent>`. Command `ui.graph.parent` ("Return to parent graph"). |
| Nearest excluded surfaces | Node layout, port hit-testing, wire routing, pan/zoom gestures and context menus inside `canvas`, `function::canvas` and `pattern::canvas`; the surrounding `DockArea` splits and sibling panels (`Explorer`, `Library`, `Properties`, `View3d`, `View2d`, `Console`, `History`). |

`Panel::Graph` bypasses the padded `body` wrapper used by side panels and renders `graph::show` across the full group rectangle (`group_view`). Inside `graph::show`, `toolbar::show` always renders first, and early returns hand the remaining vertical space to `function::show_graph`, `pattern::show`, or `canvas`. [`DockPanels::group_view` L385-L393](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/docking.rs#L385-L393) · [`Panel::Graph` close guard L459-L464](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/docking.rs#L459-L464) · [`graph::canvas::show` L16-L49](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/canvas.rs#L16-L49) · [`EditorTarget::resolve` L15-L25](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/editor_target.rs#L15-L25)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Open a standalone function graph vs. a material graph in the session | When `!pattern::active(app)` and the active session graph has `graph.function.is_some()`, `graph::canvas::show` creates or retains `FunctionEditor::standalone(app.session.graph)` (`FunctionTarget::Graph`) and routes the body to `function::show_graph` (including any function warning banner). Switching to a material graph (`graph.function.is_none()`) clears a standalone `FunctionTarget::Graph` editor so `canvas` renders the material graph and auto-frames on graph change. | For `FunctionTarget::Graph`, `function::show_graph` mirrors `app.session.selection` into `editor.selection`. Material `canvas` clears `selected_wires` and re-frames when `framed_graph != Some(app.session.graph)`. | [`canvas::show` standalone sync L24-L49](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/canvas.rs#L24-L49) · [`function::show_graph` L5-L19](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/function/panel.rs#L5-L19) · [Auto-frame on graph switch L58-L63](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/canvas.rs#L58-L63) |
| Enter an FX-Map pattern editor, or open a parameter/pattern function inside it | Setting `app.pattern_editor` on an `"fx_map"` node makes `pattern::active(app)` true and swaps the body to `pattern::show`. Calling `subgraph_navigation::open_function` sets `app.function_editor` (`FunctionTarget::Parameter`, `Dynamic`, `Base`, or `Pattern`); for `FunctionTarget::Pattern` it preserves `app.pattern_editor` underneath while `app.function_editor.is_some()` takes display priority. Both `open_function` and `open_instance` focus `Panel::Graph` in the dock. | Each embedded editor holds its own `selection` set (`PatternEditor.selection` / `FunctionEditor.selection`), which `toolbar::show` reads when dispatching common and frame actions. | [`pattern::active` L4-L8](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/pattern/actions.rs#L4-L8) · [`open_function` and `open_instance` L44-L59](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/subgraph_navigation.rs#L44-L59) · [Toolbar selection routing L9-L34](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/toolbar.rs#L9-L34) |
| Click `Return to parent graph` (`ui.graph.parent`) in the shared toolbar | Appears on the right of toolbar row 1 alongside `breadcrumb(app)` whenever `can_return(app)` is true. `subgraph_navigation::parent` peels one layer at a time: first a non-standalone `function_editor`, else an active `pattern_editor` (revealing the material graph, or revealing `pattern_editor` if returning from a `FunctionTarget::Pattern` function), else pops `GraphParent` from `app.graph_parents` and restores parent graph, camera and embedded editors. | Restores saved `parent.selection` (filtered to surviving nodes) when popping `graph_parents`, and calls `app.ui.dock.focus(Panel::Graph)`. | [Toolbar return button L51-L56](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/toolbar.rs#L51-L56) · [`can_return` and `parent` L10-L42](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/subgraph_navigation.rs#L10-L42) |
| Shared toolbar adapts across Material, Function and Pattern modes | Row 1 keeps common actions and annotation buttons (`Add frame`, `Add comment`, `Add navigation pin`) in all three modes, tagging command parameters with `"pattern"` or `"function"` targets; on the right, Pattern mode replaces `thumbnails` and `parent_size` with `"Set a node as the root"` when `graph.root.is_none()`, while Function mode keeps `thumbnails` and hides `parent_size`. Row 2 (`quick_nodes`) renders `ATOMIC_QUICK` material buttons in Material mode, `function::library::QUICK` operation buttons in Function mode, and omits row 2 entirely in Pattern mode (`!pattern`). | Clicking a quick-node button inserts near the current selection in the active material or function graph. | [`toolbar::show` and `quick_nodes` L8-L107](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/toolbar.rs#L8-L107) |
| Delete/undo target node, switch files/graphs, or click inside the panel | `app.reconcile_editors()` runs at the top of every `graph::canvas::show` pass and clears `function_editor` or `pattern_editor` if `editor.current(self)` is `None`, falling back automatically to the parent surface. Document/graph-switching commands (`file.open`, `graph.open`, `graph.delete`, etc.) clear `graph_parents`, `pattern_editor` and `function_editor` in `close_subgraph_after`. Pressing primary or secondary pointer button inside the panel commits `GraphPropertyDraft` and clears `inspected_graph` / `inspected_folder`. | Clearing `inspected_graph` and `inspected_folder` returns property inspection from package/folder metadata to the graph canvas context. | [Pointer commit and `reconcile_editors` call L17-L25](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/canvas.rs#L17-L25) · [`close_subgraph_after` and `reconcile_editors` L366-L410](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/material_craft_app.rs#L366-L410) |

## Evidence

`graph::canvas::show`, `crates/ui-egui/src/graph/canvas.rs`, lines 23–49 at `41cdc4e`:

```rust
app.reconcile_editors();
if !crate::pattern::active(app) {
    app.pattern_editor = None;
    if app.session.graph().is_ok_and(|graph| graph.function.is_some()) {
        let target = crate::function::FunctionTarget::Graph;
        if app.function_editor.as_ref().is_none_or(|editor| editor.target != target) {
            app.function_editor = Some(crate::function::FunctionEditor::standalone(app.session.graph));
        }
    } else if app.function_editor.as_ref().is_some_and(|editor| matches!(editor.target, crate::function::FunctionTarget::Graph)) {
        app.function_editor = None;
    }
}

crate::annotation::activate(app, crate::annotation::target(app));
super::toolbar::show(app, ui);
if app.function_editor.is_some() {
    crate::function::show_graph(app, ui);
    return;
}

if crate::pattern::active(app) {
    crate::pattern::show(app, ui);
    return;
}

canvas(app, ui);
```

Source excerpt (outer indentation removed). Copyright (c) 2026 ArtCraft Team and the MaterialCraft contributors, dual-licensed MIT or Apache-2.0. [Excerpt](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/crates/ui-egui/src/graph/canvas.rs#L23-L49) · [LICENSE-MIT](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/LICENSE-MIT) · [LICENSE-APACHE](https://github.com/storytold/materialcraft/blob/41cdc4edb311366d5baf7e554cdc92d983b1e1b4/LICENSE-APACHE)

The panel container keeps one permanent dock slot (`Panel::Graph`) and one shared header (`toolbar::show`), then dispatches the remaining `Ui` rectangle to whichever graph domain is active. Stacking is implicit in state (`graph_parents` -> `pattern_editor` -> `function_editor`) rather than nested child windows or extra tab strips, and `reconcile_editors()` prevents dangling sub-editor state if an underlying node or graph disappears.

**Evidence limits.** This card is source inspection of one pinned revision. No MaterialCraft desktop or web (`wasm32`) build was compiled or run, so toolbar wrapping at narrow widths, breadcrumb elision, canvas focus ring rendering (`canvas_focus`), and screenshots were not captured. Entry gestures in the Properties panel or node double-click handlers that invoke `open_function`, `open_instance`, or initialize `PatternEditor` were read only from `subgraph_navigation.rs` and `pattern/actions.rs`, not from every caller in `property/` or `graph/input.rs`. Notice that dropping toolbar row 2 (`quick_nodes`) when `pattern` is true changes the header height by one toolbar row between Material/Function and Pattern modes; the visual jump on the canvas below was not observed at runtime. A runtime follow-up should open a material graph, drill into an FX-Map pattern and then into a pattern parameter function, step back twice via `Return to parent graph`, delete a sub-edited node via undo to confirm `reconcile_editors()` fallback, and capture all three modes under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A central spatial-editor panel can host nested domain sub-editors (material graph, FX-Map pattern graph, parameter/standalone function graph) in place beneath one shared toolbar instead of spawning tabs or modal windows. The toolbar adapts its quick-insert strip and right-hand status controls to the active mode while providing a single breadcrumb-and-return exit path up the editor stack.

**Candidate family.** In-place multi-mode canvas host with a mode-adaptive shared toolbar and breadcrumb stack return. Peers: Blender's Shader/Geometry Node Editor (`SpaceNode` subgraph tree path and parent return), Unreal Material/Blueprint graph editors, and Figma's in-place component/vector edit mode banner.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#86](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/86) |
| Canonical path | `ideas/refs/apps/48-spatial-graph--materialcraft--graph-editor-panel-screenshots/containers/graph-editor-panel/README.md` |
| Claim | Slot 03 · session `c6bc591033544bbe931d93702fd17737` · [queue commit `defa75b`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/defa75b4c2367a66a265510cad6bc110e692da26) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 03 output](../../../../../../control/iterations/0024/outputs/03.md). |
| Curator receipt | Pending Slot 04 review. |
