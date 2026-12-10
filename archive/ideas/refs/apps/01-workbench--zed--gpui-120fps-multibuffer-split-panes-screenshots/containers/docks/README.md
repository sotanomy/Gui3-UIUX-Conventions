# Zed · Workspace docks

**Card** `zed/docks` · [Issue #44](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/44) · Wave 1 of iteration 0023.

**Evidence mode.** Source inspection only at Zed v1.31.0, commit [`2664a0aa1eae5dabf8f8273c03f88d53061ca7dc`](https://github.com/zed-industries/zed/commit/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc) (`crates/zed/Cargo.toml` version `1.31.0`, `crates/workspace/Cargo.toml` version `0.1.0`, committed 2026-11-24). No GPUI binary was built or run and no screenshot was captured for this card.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Zed 1.31.0 at [`2664a0aa1eae5dabf8f8273c03f88d53061ca7dc`](https://github.com/zed-industries/zed/tree/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc) |
| Upstream names | `Dock` (`crates/workspace/src/dock.rs`), parameterized by `DockPosition::{Left, Bottom, Right}`. `Workspace` holds `left_dock`, `bottom_dock` and `right_dock`, rendered inside wrapper elements `#left-dock` ("Left dock"), `#bottom-dock` ("Bottom dock") and `#right-dock` ("Right dock") with inner container `#dock-panel` and GPUI key context `"Dock"`. |
| Parent container | `Workspace` (`crates/workspace/src/workspace.rs`), which arranges the three docks around the central `PaneGroup` under four configurable `BottomDockLayout` arrangements (`Full`, `LeftAligned`, `RightAligned`, `Contained`). |
| Child content | Registered `Panel` entities (`PanelEntry` items sorted by unique `activation_priority`). At most one panel (`active_panel_index`) is rendered inside `#dock-panel` while `is_open` is `true` (`Dock::visible_entry`). |
| Aliases and prior records | Left / Bottom / Right Dock (`ToggleLeftDock`, `ToggleBottomDock`, `ToggleRightDock`), workspace panel dock. Prior GUI3 atlas reconstruction: [`zed.panel-dock`](../../../../../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/workspaces/zed-open/zed-panel-dock.ts) (documented bottom terminal dock, pattern `panel`). |
| Nearest excluded surfaces | Individual panel contents such as Project Panel file-tree operations or Terminal session scrollback, central editor-pane splits (`PaneGroup` and `Pane`, `zed.pane-group`), and status-bar items outside `PanelButtons`. |

## Behavior

All behaviors below were verified in pinned Rust source; none was exercised in a live Zed window.

| User action | Before → after | Focus, selection and sizing | Source |
| --- | --- | --- | --- |
| Toggle a dock edge (`ToggleLeftDock` / `ToggleBottomDock` / `ToggleRightDock`, or click the active panel's status-bar button) | `Workspace::toggle_dock` flips `is_open` via `Dock::set_open(!was_visible)`. If no active panel is set yet, it activates `first_enabled_panel_idx`. `Dock::set_open_internal` calls `set_active(open)` on the active panel while retaining `active_panel_index`. | Opening focuses `active_panel.activation_focus_handle(cx)` and dismisses obscuring zoomed items. Closing saves `last_open_dock_positions` and returns focus to `Workspace::active_pane` only if focus was inside the closing panel's `panel_focus_handle`; otherwise current focus is untouched. | [`Dock::set_open` L568–L584](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L568-L584) · [`Workspace::toggle_dock` L4729–L4793](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/workspace.rs#L4729-L4793) · [`PanelButtons::render` L1416–L1429](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L1416-L1429) |
| Activate or toggle a panel (`Dock::activate_panel`, `Workspace::toggle_panel_focus`, or click an inactive panel button) | `activate_panel_internal` calls `set_active(false)` on the outgoing active panel, sets `active_panel_index = Some(panel_ix)` and calls `set_active(true)` on the incoming panel. | If the target panel does not contain focus, `focus_or_unfocus_panel` opens its dock and focuses `activation_focus_handle`. If it already contains focus, focus moves to `active_pane` and the dock stays open unless `close_panel_on_toggle` is enabled. | [`Dock::activate_panel` L922–L947](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L922-L947) · [`toggle_panel_focus` L4900–L4922](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/workspace.rs#L4900-L4922) · [`focus_or_unfocus_panel` L4959–L5002](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/workspace.rs#L4959-L5002) |
| Toggle all docks (`ToggleAllDocks`) | When any dock is open, `close_all_docks` records open dock edges in `last_open_dock_positions` and calls `set_open(false)` on all three docks. When all three are closed, `restore_last_open_docks` reopens the remembered edges, keeping each dock's `active_panel_index`. | Both transitions focus the `Workspace` root (`cx.focus_self(window)`). | [`close_all_docks` & `toggle_all_docks` L4812–L4884](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/workspace.rs#L4812-L4884) |
| Move a panel to another dock edge (button right-click menu `Dock Left / Right / Bottom` or settings change) | `remove_panel` removes the entry from the old dock (clearing `active_panel_index` and closing that dock if it was the active entry) and `add_panel` inserts it into the target dock by `activation_priority`. If the panel was visible, the target dock opens and activates it. | `PanelSizeState` is preserved across same-axis moves (`Left` ↔ `Right`) and reset to `default()` across perpendicular moves (`Left`/`Right` ↔ `Bottom`). | [Position observer L628–L695](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L628-L695) · [`remove_panel` L885–L916](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L885-L916) · [Context menu L1436–L1462](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L1436-L1462) |
| Drag or double-click the 6 px `#resize-handle` | Dragging `DraggedDock(position)` updates the active panel's `PanelSizeState` (or all matching-mode panels in that dock when `resize_all_panels_in_dock` contains its position) and persists it under `dock_panel_size`. Double-clicking calls `reset_panel_sizes`, clearing custom size back to `panel.default_size`. | Minimum size is clamped to `RESIZE_HANDLE_SIZE` (`6 px`) plus any `panel.min_size`; horizontal docks also clamp against workspace width minus the opposite dock's active size, and `flex_shrink = 1.0` lets fixed-width horizontal docks compress without overwriting stored size. Handle is omitted while a modal or zoom layer is open. | [`resize_panel_entry` L397–L414](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L397-L414) · [`resize_active_panel` & `reset_panel_sizes` L1086–L1155](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L1086-L1155) · [`Dock::render` L1267–L1361](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L1267-L1361) · [`resize_left/right/bottom_dock` L9386–L9427](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/workspace.rs#L9386-L9427) |
| Zoom or unzoom a panel (`PanelEvent::ZoomIn` / `ZoomOut`) | `set_panel_zoomed` marks only the target panel zoomed and clears sibling zoomed flags; `render_dock` returns `None` for `zoomed_position == Some(position)` while `Workspace` renders the panel in its zoom layer. | `ZoomIn` focuses `activation_focus_handle` if focus is outside the panel; `panel_button_focus_handle` targets the zoomed panel directly so status-bar clicks are not dropped while the dock element is unmounted. By contrast, a merely closed dock stays mounted at zero size in `render_dock` so `toggle_panel_focus` can focus its panel handle. | [`set_panel_zoomed` L586–L609](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L586-L609) · [Zoom events L723–L750](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L723-L750) · [`panel_button_focus_handle` L976–L982](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L976-L982) · [`render_dock` L9045–L9138](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/workspace.rs#L9045-L9138) |

## Evidence

`Dock::set_open` and `Dock::set_open_internal` in `crates/workspace/src/dock.rs`, lines 568–584 at `2664a0aa1eae5dabf8f8273c03f88d53061ca7dc`:

```rust
pub fn set_open(&mut self, open: bool, window: &mut Window, cx: &mut Context<Self>) {
    if open != self.is_open {
        self.restoration.discard_pending();
    }
    self.set_open_internal(open, window, cx);
}

fn set_open_internal(&mut self, open: bool, window: &mut Window, cx: &mut Context<Self>) {
    if open != self.is_open {
        self.is_open = open;
        if let Some(active_panel) = self.active_panel_entry() {
            active_panel.panel.set_active(open, window, cx);
        }

        cx.notify();
    }
}
```

Source excerpt © Zed Industries, Inc., licensed under `GPL-3.0-or-later`. [Excerpt L568–L584](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L568-L584) · [Crate manifest `Cargo.toml` L6](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/Cargo.toml#L6) · [Crate license `LICENSE-GPL`](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/LICENSE-GPL)

**Compared with prior GUI3 documentation and evidence limits.** The earlier [`zed.panel-dock`](../../../../../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/workspaces/zed-open/zed-panel-dock.ts) atlas entry reconstructed the bottom terminal dock and left focus transfer on toggle/zoom unverified. Source inspection here resolves the code-level focus contract (`activation_focus_handle` on open/zoom-in, conditional return to `active_pane` on close only when focus was inside the dock, and keeping closed docks mounted for focus handles while unmounting zoomed docks). Still unmeasured at runtime: rendered pixel dimensions across `BottomDockLayout` modes, narrow-viewport `flex_shrink` compression, OS screen-reader landmark traversal (`Role::Complementary`), and live screenshots.

## Interpretation

**GUI3 takeaway.** Parameterizing left, bottom and right edge docks with one container type—while keeping `active_panel_index` orthogonal to `is_open` and storing sizes per panel (preserving width only across same-axis moves)—lets panels relocate across edges and reopen cleanly without losing selection or focus routing.

**Candidate family.** Edge-docked switchable panel host, paired with `code-oss/primary-sidebar`, `code-oss/secondary-sidebar` and `code-oss/panel` in [container-families.md](../../../../container-families.md).

**Evidence class.** Source inspection only; runtime geometry, accessibility announcements and screenshots remain open.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#44](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/44) |
| Claim | Slot 04 · session `s04-zed-docks-858a26d3` · [board commit `1d34799`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/1d34799770988729c2e7560c5d77d1906a47754f) |
| Canonical path | `ideas/refs/apps/01-workbench--zed--gpui-120fps-multibuffer-split-panes-screenshots/containers/docks/README.md` |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 04's output](../../../../../../control/iterations/0023/outputs/04.md). |
| Curator receipt | Pending review by Slot 01. |
