# LightCraft · Photo filmstrip

**Card** `lightcraft/photo-filmstrip` · Wave 2 · [Card Issue #77](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/77) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | LightCraft, `storytold/lightcraft` at [`10b363c536e9966c9cfe870a9922748d1e959f57`](https://github.com/storytold/lightcraft/tree/10b363c536e9966c9cfe870a9922748d1e959f57) (workspace version `0.22.0`), egui front end in `crates/ui-egui` |
| Upstream name | `filmstrip` in `crates/ui-egui/src/panels/detail/filmstrip.rs`, an accessible region named "Filmstrip" with the automation ID `filmstrip`. Each cell is registered as `film:<photo id>`. |
| Parent container | The bottom band of the photo view. The Detail (loupe) view and the Compare views reserve `film_h` (142 pt) below the canvas while `app.ui.filmstrip` is on. The loupe also drops it in full-screen preview. |
| Child content | One 120 pt wide cell per photo in the current library view, ordered as `session.visible_cloned()` returns them. A cell holds the file name and format (with film names on), the thumbnail or a placeholder, the selection ring, and badges and stack count (with film badges on). With no photos the strip shows "No photos" or "No photos match the filters (View → Clear Filters)" as a label. |
| Aliases | Filmstrip (product UI). Command `view.filmstrip`, bound to F6 like Lightroom Classic. State `UiState.filmstrip` (default `true`), settings `film_names` and `film_badges`. Last scroll offset `film_scroll`. |
| Nearest excluded surfaces | The photo grid (`panels::grid`), which shares the follow, wheel and thumbnail helpers but scrolls vertically. Thumbnail decoding and caching belong to the renderer: the strip only requests a size and draws the returned texture. The Navigator mini-map in the same file and the loupe canvas above are also outside this card. |

The strip is laid out as a fixed-width row inside a horizontal `ScrollArea`. The content width is the photo count times 120 pt, and the cells are `r.height() - 16` pt tall. [`filmstrip` L53-L101](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L53-L101) · [Loupe host L152-L162](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail.rs#L152-L162) · [Compare host L196-L206](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/compare.rs#L196-L206) · [`film_h` token L171-L173](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/theme.rs#L171-L173)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Make another photo active, or show the strip again | When the active photo changed since the last pass, the library source changed, or the strip was not drawn on the previous pass, the strip follows the active photo. If the active cell lies wholly or partly outside the viewport, the strip scrolls it to the center. A fully visible active cell does not move the strip. Otherwise the scroll position stays where the user left it, and finished renders or edits do not move it. | Selection is unchanged. The scroll follows the active photo. | [Follow and center L78-L97](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L78-L97) · [`follow_active` L470-L496](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/grid.rs#L470-L496) |
| Scroll with the mouse wheel or trackpad | A vertical wheel scrolls the strip sideways. A line-based notch moves a third of the strip's visible width at once, without animation. Trackpad point deltas scroll those points. A wheel with Cmd, Ctrl or Alt held is ignored here. The scroll bar and touch drags still scroll. | Unchanged. | [Wheel and scroll area L76-L90](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L76-L90) · [`wheel_step` and `WHEEL_OFF` L498-L531](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/grid.rs#L498-L531) · [`WHEEL_STRIP_SHARE` L427-L429](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/theme.rs#L427-L429) |
| Click a cell | Outside Compare, a plain click runs `library.select` with `replace`, Command with `toggle` and Shift with `range`. In Compare, a plain click runs `compare.set` so the photo replaces the active side, and Command or Shift changes the selection while the pair on screen stays. A failed Compare command shows a toast. | The selection ring and cell tint follow each photo's selection state. Hover tints an unselected cell. The command handlers that set the active photo were not read. | [Click handling L154-L176](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L154-L176) · [Cell tint L105-L116](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L105-L116) |
| Drag a cell or open its context menu | A primary-button drag starts a photo drag to a sidebar row, as from the grid. In Compare an unselected photo is dragged alone. The context menu offers the grid's photo actions. | A plain click never starts a drag, and a right-button drag does not replace the selection. | [Drag and menu L177-L190](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L177-L190) |
| Press F6 | The `view.filmstrip` command is bound to F6. The loupe and Compare hosts read `app.ui.filmstrip` and either reserve the 142 pt band or give that height back to the canvas. In the Remove tool with a spot selected, the key runs `spot.refreshSource` instead. | Not inspected. | [F6 binding L219-L221](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/shortcuts.rs#L219-L221) · [Remove tool override L1018-L1022](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/shortcuts.rs#L1018-L1022) · [Default on L569](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/state.rs#L569) |

Cells more than four cell widths outside the viewport are skipped before they register or request a thumbnail. Each visible cell asks the renderer for a thumbnail 256 px across times the display scale, capped at 2×, and paints a placeholder until it arrives. [Thumbnail request and placeholder L123-L139](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L123-L139)

## Evidence

`filmstrip`, `crates/ui-egui/src/panels/detail/filmstrip.rs`, lines 89–100 at `10b363c`:

```rust
let (area, _) = ui.allocate_exact_size(vec2(ids.len() as f32 * cell_w, r.height() - 16.0), Sense::hover());
app.film_scroll = Some(vp.left());
for (i, id) in ids.iter().enumerate() {
    let cr = Rect::from_min_size(pos2(area.left() + i as f32 * cell_w, area.top()), vec2(cell_w, area.height()));
    let local = Rect::from_min_size(pos2(i as f32 * cell_w, 0.0), cr.size());
    // centred when it is (partly) off screen; a click on a visible thumbnail leaves the strip alone
    if follow && Some(*id) == active && !(local.left() >= vp.left() && local.right() <= vp.right()) {
        ui.scroll_to_rect(cr, Some(egui::Align::Center));
    }
    if !local.intersects(vp.expand2(vec2(cell_w * 4.0, 0.0))) {
        continue;
    }
```

Source excerpt (outer indentation removed). Copyright (c) 2026 ArtCraft Team and the LightCraft contributors, dual-licensed MIT or Apache-2.0. [Excerpt](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/crates/ui-egui/src/panels/detail/filmstrip.rs#L89-L100) · [LICENSE-MIT](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/LICENSE-MIT) · [LICENSE-APACHE](https://github.com/storytold/lightcraft/blob/10b363c536e9966c9cfe870a9922748d1e959f57/LICENSE-APACHE)

The centering check uses positions local to the scroll content (`local`) against the viewport `vp`, then scrolls the screen rectangle `cr`. Because `follow` is true only on the pass where the active photo or source changed, a click on a visible cell changes the selection without moving the strip.

**Evidence limits.** This card is source inspection of one pinned revision. No LightCraft build was compiled or launched, so no rendered strip, scroll position, focus ring or screenshot was recorded. The handlers behind `view.filmstrip`, `library.select` and `compare.set` were not located in the files read. The F6 row therefore rests on the binding, the default state and the two hosts that read the flag. Keyboard focus inside the strip and arrow-key stepping were not traced. Thumbnail sizes, failure badges and stack overlays were read only as far as the strip calls into the renderer and `thumb` helpers. A runtime follow-up should step the active photo past both edges of the strip, click a fully visible cell to confirm that the strip stays put, scroll one wheel notch at two window widths, toggle F6 in the loupe and in Compare, and capture the strip under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A horizontal photo strip can follow the active item only when that item changes and lies outside the viewport, and center it when it does. User scrolling, renders and clicks on visible items then leave the scroll position alone.

**Candidate family.** Linear thumbnail strip that follows an active item under a detail view. Peers: the LightCraft photo grid (same follow and wheel helpers, vertical). Other horizontal strips that reveal their active item, such as editor tab bars, are candidates to compare.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#77](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/77) |
| Canonical path | `ideas/refs/apps/45-creative-canvas--lightcraft--scrolling-photo-filmstrip-screenshots/containers/photo-filmstrip/README.md` |
| Claim | Slot 02 · session `fdb3739a3b324e1596ad47bc99bc7080` · [queue commit `c24b0d9`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/c24b0d9f974bb29ed045b7b217b25f159e957cd4) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
