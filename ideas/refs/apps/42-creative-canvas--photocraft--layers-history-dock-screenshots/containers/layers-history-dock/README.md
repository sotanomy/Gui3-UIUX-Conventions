# PhotoCraft — Layers and History end dock

**Card** `photocraft/layers-history-dock` · Wave 1, iteration 0023 · [Card Issue #41](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/41)

**Evidence type.** Source inspection of PhotoCraft at commit [`70065d7`](https://github.com/storytold/photocraft/tree/70065d791cb29a4a512195513898015e95d8a8ce) (committed 3 December 2026) and of its pinned dock framework, `storytold/craft-libs` at [`fc3262f`](https://github.com/storytold/craft-libs/tree/fc3262f68babdb19a98a89c415c84c6b327073d3). The upstream unit tests that assert this layout were read but not run. No PhotoCraft build was compiled or launched for this card, so no runtime geometry, focus or screenshot was captured here. One upstream-published screenshot is linked below as context. It is older than the pinned layout and does not exactly match it.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | PhotoCraft, `storytold/photocraft` at `70065d791cb29a4a512195513898015e95d8a8ce`. Dock model from `storytold/craft-libs` at `fc3262f68babdb19a98a89c415c84c6b327073d3`, as pinned in the workspace `Cargo.toml`. |
| Upstream name | The **end dock**: `Node::dock(DockEdge::End, vec![expanded, icons])` in `full_layout()`, `crates/ui-egui/src/panels/registry.rs`. |
| Parent container | The root horizontal split. The start dock holds the toolbar at a fixed 60 pt (`TOOLBAR_DOCK_WIDTH`). The rest is split 0.8 : 0.2 between the canvas, with the Timeline below it, and this end dock. |
| Child content | Two columns, from the window edge inward. **Expanded column**: groups Color (Color, Swatches, Gradients, Patterns), Properties (Properties, Adjustments), Character (Character, Paragraph) and Layers (Layers, Channels, Paths), top to bottom. **Icon column** (`Column::iconic = true`), beside the canvas: groups Navigator (Navigator, Histogram, Info), History (History, Actions, Layer Comps) and Brushes. Each group is a tab group whose first panel is active. |
| Nearest excluded surfaces | The canvas tab node and the Timeline below it. The toolbar's start dock. The default floating windows, such as the Measurement Log and Notes. Each panel body, including the layer list, layer edits and history replay. |

The card's boundary text says Layers is in the expanded column and History in the icon column. The pinned source confirms both.

## Behavior

| What the user does | Before → after | Source-read or checked |
| --- | --- | --- |
| First launch or **Reset** | `default_workspace()` applies the Essentials preset to `full_layout()`. Every panel that is not shown is closed in place, so it reopens at the same place later. Essentials shows Color, Properties and Layers at the front of the expanded column. Navigator, History and Brushes are open but appear only as icons. Character is closed. | Source-read. Upstream test `essentials_keeps_navigator_history_and_brushes_as_icons` asserts this. The test was read, not run. |
| Choose another built-in workspace | `preset_panels` selects which groups stay open. For example, Photography keeps Navigator, History, Properties and Layers, and Painting keeps Color and Layers. The layout skeleton is the same, so each closed panel keeps its column and group. | Source-read. |
| Choose **Window → History**, or click its icon, while its column is iconic | `show_panel` sees `opens_in_flyout` and sets `app.ui.flyout = Some("history")`. It does not change the layout. The panel opens in a flyout popup beside the icon column, on the canvas side. Choosing it again closes the flyout. The Window menu row is checked only while the flyout is open. | Source-read. The upstream test `the_window_menu_opens_and_closes_the_flyout_of_an_icon_panel` exercises the same path for Navigator and asserts that the saved layout is unchanged. The test was read, not run. |
| Dismiss the flyout | Escape closes it. With **Auto-Collapse Iconic Panels** enabled, a press outside the flyout or focus leaving it also closes it. Otherwise it stays open after outside presses. A flyout also closes when its panel leaves an iconic column. | Source-read from the `Flyout` overlay's `Dismiss` settings and the cleanup in `panel_docking::show`. The focus destination after dismissal was not checked. |
| Resize the flyout | The top edge, bottom edge and the edge away from the column can be dragged. The edge against the column stays fixed. A flyout taller than the space below its top moves up. A flyout taller than the bounds starts at the top and scrolls. | Source-read from the `Flyout` doc comment. Not measured. |
| Collapse or expand a column (`window.panel.iconic`) | `Action::set_iconic(panel, on)` toggles `Column::iconic` for the column that holds the panel. That changes the column between full width and one icon per panel. The toolbar refuses this action. | Source-read. Upstream tests cover the floating Properties case and the toolbar refusal. |
| Bring Layers to the front (`window.panel.layers`) | A hidden panel opens at its remembered place. A panel behind another tab, or in a minimized group, comes to the front, and its group expands. Calling it again while Layers is in front closes it. | Source-read from `show_panel`. Not checked. |
| Resize the end dock | `width_actions` scales the end dock's columns, within their bounds, to a requested total width. Divider drags apply at each step and are saved once, when the drag ends, if Remember Workspace Changes is enabled. | Source-read. Not measured. |

Not checked: rendered widths, keyboard traversal into and out of the dock, focus after a flyout closes, narrow window behavior, and right-to-left mirroring. The source mirrors the flyout's free edge in right-to-left layouts, but that was not checked at runtime either.

## Evidence

The end dock is built from two columns. The second column is marked iconic and placed as a sibling of the canvas.

```rust
let expanded = Column::new(EXPANDED_GROUPS.iter().map(|key| legacy_group(key)).collect());
let icons =
    Column::new(LEGACY_GROUPS.iter().map(|(key, _)| *key).filter(|key| !EXPANDED_GROUPS.contains(key)).map(legacy_group).collect()).with_iconic(true);
// …
let beside = Node::split(Axis::X, SplitSize::Ratio(0.8), canvas, Node::dock(DockEdge::End, vec![expanded, icons]));
```

Source excerpt from `full_layout()` in `crates/ui-egui/src/panels/registry.rs`, lines 390–392 and 395. Copyright (c) 2026 ArtCraft Team and the PhotoCraft contributors, dual-licensed MIT or Apache-2.0. [Excerpt](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/registry.rs#L384-L396) · [Group table `LEGACY_GROUPS`](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/registry.rs#L340-L352) · [`EXPANDED_GROUPS`](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/registry.rs#L372-L373) · [`preset_panels`](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/registry.rs#L407-L425) · [LICENSE-MIT](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/LICENSE-MIT) · [LICENSE-APACHE](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/LICENSE-APACHE)

```rust
if app.ui.docking.layout().opens_in_flyout(&owned) {
    app.ui.flyout = show.then_some(owned);
    return Ok(show);
}
```

The excerpt above is from `show_panel` in `crates/ui-egui/src/panels/panel_docking.rs`, lines 68–71, under the same copyright and license. A panel in an iconic column opens as a flyout, and the layout does not change. [`show_panel`](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/panel_docking.rs#L60-L82) · [Flyout cleanup in `show`](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/panel_docking.rs#L292-L300) · [Essentials test](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/panel_docking/tests.rs#L360-L373) · [Flyout toggle test](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/crates/ui-egui/src/panels/panel_docking/tests.rs#L375-L390)

The dock framework defines `Column::iconic` as "the one collapsed state of every column, docked or floating" and `Layout::opens_in_flyout` as that column test. The `Flyout` overlay is a popover with `Dismiss` set by the auto-collapse preference. craft-libs is Apache-2.0. [`Column`](https://github.com/storytold/craft-libs/blob/fc3262f68babdb19a98a89c415c84c6b327073d3/crates/behavior/src/dock/groups.rs#L58-L80) · [`opens_in_flyout`](https://github.com/storytold/craft-libs/blob/fc3262f68babdb19a98a89c415c84c6b327073d3/crates/behavior/src/dock/edit.rs#L276-L279) · [`Flyout` doc and dismissal](https://github.com/storytold/craft-libs/blob/fc3262f68babdb19a98a89c415c84c6b327073d3/crates/ui-panels/src/docking/flyout.rs#L52-L127)

### Upstream screenshot, context only

The PhotoCraft README publishes [`docs/images/photocraft-demo.jpg`](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/docs/images/photocraft-demo.jpg). It is 2400 × 1500 px and was rendered offscreen with `cargo run -p photocraft-ui-egui --example snapshot`. The workspace switcher reads Essentials, and Hokusai's *The Great Wave* is open. On the right, a Properties | Adjustments group with Curves active sits above a Layers | Channels | Paths group, with a narrow strip of icons between them and the canvas. The image was last changed in [`a517477`](https://github.com/storytold/photocraft/commit/a517477da802da50666adf486398954c715aea70) on 30 September 2026. `registry.rs` was last changed in [`c351969`](https://github.com/storytold/photocraft/commit/c35196905f007e1045d3ed18504db50946a71579) on 2 December 2026. The screenshot predates the pinned layout and does not show the Color group that the pinned Essentials preset opens. Use it only to illustrate the expanded column plus icon strip arrangement. The image is linked rather than copied. Its UI is the project's own work, and its artwork is public domain according to [`docs/images/SOURCES.md`](https://github.com/storytold/photocraft/blob/70065d791cb29a4a512195513898015e95d8a8ce/docs/images/SOURCES.md).

## Interpretation

**GUI3 takeaway.** A side dock can hold an expanded column and a collapsed icon column side by side as one container. Opening a panel from the icon column shows a transient flyout, which Escape dismisses, instead of changing the saved layout. The panel keeps its group and position while it is iconic or closed.

**Candidate family.** *Side dock with collapsed icon column and flyout.* The closest wave comparisons are the Zed workspace docks (#44), the Code-OSS primary and secondary sidebars (#36, #39), and the Theia application shell (#45). The curator decides the family after a second accepted observation.

| Evidence class | Covered here |
| --- | --- |
| Source inspection | Layout composition, default groups, presets, flyout open and close, dismissal rules and the iconic toggle. |
| Upstream tests | Names and assertions read. Not executed. |
| Documentation | The README screenshot and its provenance only. |
| Runtime observation | None. |

**Next capture.** Build `70065d7` with Rust 1.100.0 from `rust-toolchain.toml`. Run `cargo test -p photocraft-ui-egui essentials_keeps_navigator_history_and_brushes_as_icons the_window_menu_opens_and_closes_the_flyout_of_an_icon_panel`. Then use the `snapshot` example to capture the Essentials end dock with the History flyout closed and open, following the catalog's viewport naming. Record the focused element after Escape.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#41](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/41) |
| Claim | Slot 03, session `s03-photocraft-layers-1df8412b`, board commit [`cb86102`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/cb861026a8b84810ae2d8ac97aedf15b1ee9231c) |
| Canonical path | `ideas/refs/apps/42-creative-canvas--photocraft--layers-history-dock-screenshots/containers/layers-history-dock/README.md` |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 03 output](../../../../../../control/iterations/0023/outputs/03.md) |
| Curator receipt | Pending the Slot 01 review |
