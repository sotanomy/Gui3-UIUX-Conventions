# SoundCraft · Separate Mix window

**Card** `soundcraft/separate-mix-window` · Wave 2 · [Card Issue #80](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/80) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | SoundCraft, `storytold/soundcraft` at [`bf69b6aa25984460d6535f02c8ce14b3164f6040`](https://github.com/storytold/soundcraft/tree/bf69b6aa25984460d6535f02c8ce14b3164f6040) (workspace version `0.21.0`), egui front end in `crates/ui-egui` |
| Upstream name | `mix_window::show_separate` and `mix_window::separate_closed` in `crates/ui-egui/src/mix_window.rs`, hosting immediate viewport `egui::ViewportId::from_hash_of("soundcraft.mix")` |
| Parent container | Secondary immediate viewport spawned from `SoundApp::ui` via `ctx.show_viewport_immediate` whenever `app.ui.mix_separate` is `true` (a native OS window on multi-window backends, or a floating egui window on single-window backends). While detached, the root window stays on `MainWindow::Edit`. |
| Child content | Calls `mix_window::show(app, ui)`, which mounts `docking::show(app, ui, MainWindow::Mix)` over `app.ui.mix_docking`. Its protected `Panel::Canvas` (`group_view`) renders `mix_window::content` (the horizontal scroll area of per-track channel strips), alongside Mix-eligible dock or floating panels (`Tracks`, `Memory`, `History`; `validate_mix` excludes `Clips` and `Midi`). |
| Aliases | Mix in Separate Window (Window menu checkbox), Separate Mix window. Commands `window.mix_separate`, `window.mix`, `window.toggle_mix_edit` (`Cmd+=` / `Ctrl+=`). State `UiState.mix_separate` (persisted, default `false`) and `SoundApp.focus_mix` (one-shot focus flag). |
| Nearest excluded surfaces | Per-track channel strip internals in `mix_window::content` and `strip` (inserts, sends, panner, fader, meters, routing popups), the `DockArea` split/tab engine in `docking.rs`, and the root `Edit` timeline surface (`edit_window::show`). |

`show_separate` builds an `egui::ViewportBuilder` titled `"{session.name}  —  {Mix}"` with initial inner size `1100 × 720` pt and minimum inner size `480 × 320` pt, copies `global_style()` into the child UI, renders the Mix dock, and watches `viewport().close_requested()`. [`show_separate` and `separate_closed` L37-L59](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/mix_window.rs#L37-L59) · [`SoundApp::ui` dispatch L350-L357](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/app.rs#L350-L357) · [`mix_docking` host L747-L780](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/docking.rs#L747-L780) · [`validate_mix` L190-L196](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/docking.rs#L190-L196)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Enable `Window › Mix in Separate Window` (`window.mix_separate`) | `app.ui.mix_separate` flips from `false` to `true` and `app.focus_mix` becomes `true`. On the next UI pass, the root window forces `MainWindow::Edit` (and labels its menu bar `"Edit"`), while `show_separate` opens the `"soundcraft.mix"` immediate viewport at `1100 × 720` pt (min `480 × 320` pt) with the Mix dock and channel strips. | `std::mem::take(&mut app.focus_mix)` consumes the flag inside `show_separate` and sends `ViewportCommand::Focus` to bring the detached Mix viewport forward. Track selection is shared on `Session`. | [`Window` menu checkbox L322-L347](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/menus.rs#L322-L347) · [`window.mix_separate` L667-L670](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/menus.rs#L667-L670) · [`SoundApp::ui` L350-L357](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/app.rs#L350-L357) · [`show_separate` L40-L48](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/mix_window.rs#L40-L48) |
| Run `Toggle Mix/Edit` (`Cmd+=` / `Ctrl+=`) or `Window › Mix` while detached | When `mix_separate` is `false`, `window.toggle_mix_edit` swaps `app.ui.window` between `Edit` and `Mix` in the single window. When `mix_separate` is `true`, both surfaces are already open, so `window.toggle_mix_edit` leaves `app.ui.window` unchanged and sets `app.focus_mix = true`. `window.mix` sets `app.ui.window = MainWindow::Mix` and sets `app.focus_mix = app.ui.mix_separate`. | On the next frame `show_separate` drains `app.focus_mix` and issues `ViewportCommand::Focus` on the detached Mix viewport. | [`Cmd+=` binding L193-L196](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/shortcuts.rs#L193-L196) · [`window.mix` and `window.toggle_mix_edit` L662-L684](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/menus.rs#L662-L684) · [`focus_mix` field L372-L373](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/lib.rs#L372-L373) |
| Close the separate Mix window via OS close button (`close_requested`) | `show_separate` detects `ui.ctx().input(\|i\| i.viewport().close_requested())` and calls `separate_closed(app)`, setting `app.ui.mix_separate = false` and `app.ui.window = MainWindow::Mix`. Closing the secondary window re-docks Mix as the active view in the root window rather than hiding Mix. | Focus returns to the root window under OS window management; widget focus inside the re-hosted Mix view was not traced. | [`close_requested` and `separate_closed` L49-L59](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/mix_window.rs#L49-L59) |
| Uncheck `Window › Mix in Separate Window` | `window.mix_separate` toggles `app.ui.mix_separate` to `false` and sets `app.focus_mix = false` without calling `separate_closed`. The secondary viewport stops being shown on subsequent passes, and the root window renders whichever `MainWindow` variant `app.ui.window` already holds. | `focus_mix` stays `false`; no viewport focus command is sent. | [`window.mix_separate` L667-L670](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/menus.rs#L667-L670) · [`SoundApp::ui` L351-L357](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/app.rs#L351-L357) |
| Press `Tab` or `Delete` / `Backspace` while Mix is detached | In `Panels::group_view`, `shortcuts_run` is `ui.ctx().viewport_id() == ViewportId::ROOT`, so root transient-Tab capture does not claim `Tab` inside the `"soundcraft.mix"` viewport and leaves `Tab` to egui focus traversal. Meanwhile, root `shortcuts::handle` enables plain `Delete` / `Backspace` (`edit.clear`) whenever `app.ui.mix_separate \|\| app.ui.window == MainWindow::Edit`, because Edit remains drawn in the root window. | `Tab` advances widget focus inside the separate Mix viewport; how OS focus switches back to the root Edit window via `Cmd+=` was not traced. | [`shortcuts_run` viewport check L723-L730](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/docking.rs#L723-L730) · [`Delete` Edit guard L201-L214](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/shortcuts.rs#L201-L214) |

## Evidence

`show_separate` and `separate_closed`, `crates/ui-egui/src/mix_window.rs`, lines 40–59 at `bf69b6a`:

```rust
pub fn show_separate(app: &mut SoundApp, ctx: &egui::Context) {
    let title = format!("{}  —  {}", app.engine.session().name, crate::localization::text("Mix"));
    let builder = egui::ViewportBuilder::default().with_title(title).with_inner_size([1100.0, 720.0]).with_min_inner_size([480.0, 320.0]);
    ctx.show_viewport_immediate(egui::ViewportId::from_hash_of("soundcraft.mix"), builder, |ui, _class| {
        ui.set_style(ui.ctx().global_style());
        if std::mem::take(&mut app.focus_mix) {
            ui.ctx().send_viewport_cmd(egui::ViewportCommand::Focus);
        }
        show(app, ui);
        if ui.ctx().input(|i| i.viewport().close_requested()) {
            separate_closed(app);
        }
    });
}

/// The separate Mix window was closed: Mix goes back into the main window.
pub fn separate_closed(app: &mut SoundApp) {
    app.ui.mix_separate = false;
    app.ui.window = crate::MainWindow::Mix;
}
```

Source excerpt. Copyright (c) 2026 ArtCraft Team and the SoundCraft contributors, dual-licensed MIT or Apache-2.0. [Excerpt](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/crates/ui-egui/src/mix_window.rs#L40-L59) · [LICENSE-MIT](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/LICENSE-MIT) · [LICENSE-APACHE](https://github.com/storytold/soundcraft/blob/bf69b6aa25984460d6535f02c8ce14b3164f6040/LICENSE-APACHE)

`show_separate` wraps the same `show(app, ui)` entry point used by the single-window Mix mode. Detaching changes only the viewport host and main-window fallback (`MainWindow::Edit`), while `app.ui.mix_docking` and the mixer strips remain owned by the shared `SoundApp` state. Closing the secondary OS window calls `separate_closed`, which clears `mix_separate` and promotes `MainWindow::Mix` in the root window so the user does not lose the surface they just closed.

**Evidence limits.** This card is source inspection of one pinned revision. No SoundCraft binary was compiled or run, so native multi-viewport window placement across monitors, single-window fallback rendering (`ViewportClass::Embedded`), OS window focus stealing rules for `ViewportCommand::Focus`, and screenshots were not captured. Notice also that `SoundApp::ui` paces live meter repaints at 60 Hz only when `self.ui.window == MainWindow::Mix` (falling back to 30 Hz when `self.ui.window == MainWindow::Edit`, even if `mix_separate` is `true`, `app.rs` L416–L418), and `window.toggle_mix_edit` while detached always focuses Mix rather than cycling back to Edit; neither behavior was exercised at runtime. Window position/size persistence across detach-reattach cycles was not found in `show_separate` beyond egui's viewport memory for `"soundcraft.mix"`. A runtime follow-up should detach Mix via `Window › Mix in Separate Window`, press `Cmd+=` from Edit, close the detached OS window to verify Mix replaces Edit in the main window, uncheck the menu item while `app.ui.window` is `Edit` to compare return states, and capture both windows under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A primary peer workspace (Mix beside Edit) can detach into a secondary OS viewport by calling the exact same dock-and-content function inside `show_viewport_immediate` while pinning the root window to its sibling surface. A one-shot boolean bridges menu/shortcut commands to `ViewportCommand::Focus`, and closing the secondary OS window returns the surface into the main window instead of discarding it.

**Candidate family.** Detachable secondary-viewport host that re-hosts an existing workspace surface without duplicating its content tree or state. Peers: Code-OSS auxiliary editor windows, Blender's Duplicate Area into New Window (`WM_window_open`), and floating/undocked tool windows in DAW and spreadsheet hosts (to be contrasted with docked edge panes in `#89`).

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#80](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/80) |
| Canonical path | `ideas/refs/apps/46-audio-daw--soundcraft--detachable-mix-window-screenshots/containers/separate-mix-window/README.md` |
| Claim | Slot 03 · session `86ff40206f0c44da80e6572865c04328` · [queue commit `4fed1e6`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/4fed1e6813e5f35a6b2fd90f874fbf1790d0b9cf) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 03 output](../../../../../../control/iterations/0024/outputs/03.md). |
| Curator receipt | Pending Slot 04 review. |
