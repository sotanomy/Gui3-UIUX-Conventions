# WordCraft — Document page canvas

**Card** `wordcraft/page-canvas` · Wave 1, iteration 0023 · [Card Issue #43](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/43)

**Evidence type.** Source inspection of WordCraft at commit [`c8c78e0`](https://github.com/storytold/wordcraft/tree/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2) (committed 3 December 2026) and its pinned page-view dependency `storytold/craft-libs` (`craft` crate) at [`d73e274`](https://github.com/storytold/craft-libs/tree/d73e274a01408ef433a291a667e6014937d72165). Upstream `egui_kittest` and unit tests in `crates/ui-egui/src/canvas/tests.rs` and `crates/ui-egui/src/window_ui.rs` were read for layout, focus and viewport invariants, not executed. No WordCraft binary was compiled or launched for this card, so no live window geometry or runtime screenshot was captured here. Upstream README screenshots are linked below for visual context only.

## Identity and boundary

| Field | Value |
| --- | --- |
| Card key | `wordcraft/page-canvas` |
| App and revision | WordCraft, `storytold/wordcraft` at `c8c78e0fab4a7585e62e3f34911bdf60095e5ac2` (`craft` UI/pages framework from `storytold/craft-libs` at `d73e274a01408ef433a291a667e6014937d72165` in `Cargo.toml`). |
| Upstream name | Document canvas: `canvas::show` and per-window `CanvasState` in `crates/ui-egui/src/canvas.rs` (instantiating `PageView::new(tl!("Document"), ...)` or `ReadingView::new(tl!("Document"), ...)`). |
| Parent container | The central body callback inside `panes::show` (`crates/ui-egui/src/panes.rs`), hosted in the window shell `.body(...)` (`crates/ui-egui/src/app/frame.rs`, lines 118–139) below the top `ribbon` and optional `languagePack` slots, above `chrome::status_bar`, and between `Start`/`End` docked task panes (`Navigation`, `Clipboard`, `SmartArtText` on `Start`; `Styles`, `Comments`, `Proofing`, etc. on `End`). Replaced by `canvas::empty_state` when no document is open and by `md_source::show` when Markdown source editing is active. |
| Child content | Consumes `full = ui.available_rect_before_wrap()` and switches between two viewport representations over `DocLayout`: (1) **Paginated / continuous page view (`show_pages`)** — `PageView` placing single or multi-column pages (`PageDisplay::Single` or `PageDisplay::Columns`, optional `216 pt` margin balloon track from `markup_width`, optional Print rulers), layered with `TextMarks`, gridlines, content controls, equation/crop/object frames, table mouse/resize handles, ink, `ToolHost` (`PageTextTool`), caret, floating `mini_toolbar`, comment `balloons`, and context menu; or (2) **Read Mode (`show_reading`)** — `ReadingView` multi-column reading area (`full.height() - metrics.nav_bar`) above a bottom-end `ReadingNav` footer strip (`position` indicator and `"Edit Document"` action). |
| Nearest excluded surfaces | Top `ribbon` tabs, galleries, Quick Access Toolbar and KeyTips; `Backstage` (`File` view); `Start`/`End` task panes (`Navigation`, `Styles`, `Comments`, `Proofing`, `RestrictEditing`, etc.); raw Markdown editor (`md_source`); `read_aloud` bar; bottom `status_bar`; and document text-formatting command implementations. |

## Behavior

| What the user does | Before → after | Source-read or checked |
| --- | --- | --- |
| Switch between Print/Web editing and Read Mode (`view.readMode` / `"Edit Document"`) | `canvas::show` measures `full = ui.available_rect_before_wrap()`, settles layout parameters in `prepare_layout`, and dispatches to `show_reading` when `app.session.view.read_mode` is true or `show_pages` otherwise. In `show_reading`, clicking `"Edit Document"` in the bottom-far `ReadingNav` bar (bottom-right in LTR, bottom-left in RTL) dispatches `"view.printLayout"` to return to `show_pages`. | Source-read in `canvas.rs` lines 748–799. Upstream kittest assertions `read_mode_lays_out_several_columns_at_1440` and `read_mode_pager_is_at_the_bottom_right` in `canvas/tests.rs` read, not run. |
| Resize the available area or change column/zoom settings in Read Mode | `update_viewport` computes `(w, h) = reading_size(full.size(), scale, metrics, read_column_width)` with `read_zoom` clamped to `0.75 ..= 1.5`. When `w` or `h` changes by `> 0.5` (or `read_force_reflow` is set), it updates `read_width`/`read_height` immediately and resolves `read_first_visible` (`reading_anchor_page`) back into `app.canvas.reading.column` so reflow keeps the reader's leading visible text in place rather than jumping to an off-screen caret; on initial Read Mode entry (`reflow_anchor.is_none()`), `scroll_to_caret` starts at the caret. | Source-read in `canvas.rs` (`update_viewport`, `prepare_layout`) and `canvas/reading.rs` (`reading_page_start`, `reading_anchor_page`). |
| Resize or configure Print Layout vs Web Layout in `show_pages` | In **Print Layout** (`ViewMode::Print`), `sync_view_state` enables `page_gaps`, maps `v.fit` (`"pageWidth"` → `Fit::Width`, `"onePage"`/`"multiplePages"` → `Fit::Page`, else `Fit::None`), selects `PageDisplay::Columns` (`min_columns: 2` when `v.multi_page` is true) unless `"onePage"`, `"pageWidth"` or `single_column` forces `PageDisplay::Single`, reserves `markup: 216.0 pt` when margin comment/revision balloons apply (`markup_width`), and honors `hide_white_space` outside header/footer/part editing. In **Web Layout** (`ViewMode::Web`), `page_gaps` is off, `PageDisplay::Single` is forced, and `web_layout_width` fits `(full.width() - 2.0 * side) / scale` clamped to `144.0 ..= 20_000.0 pt`, debouncing live window drags until `RESIZE_SETTLE = 0.16 s` (`Settle::apply`) before reflowing and setting `scroll_to_caret = true`. | Source-read in `canvas.rs` (`update_viewport`, `sync_view_state`, `show_pages`), `canvas/reading.rs` (`Settle`, `web_layout_width`), and `canvas/geometry.rs` (`markup_width`). Upstream test `a_deletion_alone_opens_the_markup_area_when_revisions_go_in_balloons` read, not run. |
| Open a window, click a ribbon tab/menu, or switch documents (keyboard focus) | `CanvasState::default()` initializes `focus_pending = true`, so the first non-modal pass calls `focus_page` (`focus::request(ctx, FocusTarget::Id(id))`) so typing lands immediately without clicking. `focus_page_after_pass` and `focus_page_after_menu` restore focus to the canvas between passes after ribbon tab presses or closed menus unless focus moved into an input field. `show_other_document` resets transient drags/menus while keeping `shown.canvas` so IME and keyboard focus survive a document switch in the same window. | Source-read in `canvas.rs` lines 299–356, 422, and 1038–1041; `swap_window_round_trip` in `window_ui.rs` read, not run. |
| Scroll, type, or hover live formatting previews (selection & scroll stability) | Caret movement with `scroll_to_caret` expands the caret box by `(40.0, 60.0)` screen points and shifts `state.offset` by `overshoot` (or sets `GoTo::Top` for unplaced pages) once `body_rect` has settled. Plain viewport scrolling leaves document selection unchanged and updates `viewed_page` to the caret's page while visible or the topmost visible page otherwise. While hovering ribbon/mini-toolbar formatting previews (`command_previewed`), `hold_scroll_for_preview` locks `state.offset` against preview reflow and anchors `mini_toolbar` to `live_selection_screen_rects`. | Source-read in `canvas.rs` lines 562–613, 904–992, and 1020–1032. Upstream tests `the_status_bar_names_the_page_in_view_not_only_the_caret_page` and `the_page_in_view_follows_the_caret_while_it_is_on_screen` read, not run. |
| Zoom or scroll synchronously across windows | Wheel/pinch zoom (`10%–500%`) anchors under the pointer and writes rounded whole-percent `view.zoom` back when `Fit::None`, while fit modes mirror their computed scale via `sync_fit_zoom`. User vertical scroll deltas (excluding zoom changes) accumulate in document points on `sync_out` and apply to a partner window via `sync_in`. | Source-read in `canvas.rs` lines 682–688, 820–822, and 1009–1019, and `canvas/geometry.rs` (`sync_fit_zoom`). |

Not checked: runtime frame rendering, measured pixel column counts across narrow viewports, screen-reader announcements from `DocumentDescriber`, and platform-specific middle-button pan vs autoscroll feel.

## Evidence

`canvas::show` measures the available work area inside the surrounding shell/task panes, settles viewport-dependent layout parameters (`prepare_layout`), and chooses between Read Mode's column viewer and the paginated `PageView`:

```rust
pub fn show(app: &mut WordApp, ui: &mut Ui) {
    let full = ui.available_rect_before_wrap();
    let Some(metrics) = reading_metrics::read(ui) else { return };
    let side = app.canvas.page_side.unwrap_or(0.0);
    let layout = prepare_layout(app, full, &metrics, side, ui.ctx());
    if app.session.view.read_mode {
        show_reading(app, ui, &layout, full, &metrics);
    } else {
        show_pages(app, ui, &layout, full);
    }
}
```

Source excerpt from `show` in `crates/ui-egui/src/canvas.rs`, lines 789–799. Copyright (c) 2026 ArtCraft Team and the WordCraft contributors, dual-licensed MIT or Apache-2.0. [Excerpt](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas.rs#L788-L799) · [Viewport sizing `update_viewport`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas.rs#L498-L551) · [Read Mode `show_reading`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas.rs#L748-L786) · [Paginated `show_pages`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas.rs#L802-L875) · [Shell host `app/frame.rs`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/app/frame.rs#L118-L139) · [LICENSE-MIT](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/LICENSE-MIT) · [LICENSE-APACHE](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/LICENSE-APACHE)

```rust
state.page_gaps = !web;
state.fit = if web {
    Fit::None
} else {
    match v.fit.as_str() {
        "pageWidth" => Fit::Width,
        "onePage" | "multiplePages" => Fit::Page,
        _ => Fit::None,
    }
};
// …
state.display = if web || v.fit == "onePage" || v.fit == "pageWidth" || v.single_column { PageDisplay::Single } else { PageDisplay::Columns };
state.hide_white_space = v.hide_white_space && v.mode == wordcraft_layout::ViewMode::Print && !editing_part;
```

Source excerpt from `sync_view_state` in `crates/ui-egui/src/canvas.rs`, lines 672–690 (zoom-rounding lines 682–688 elided), under the same copyright and license. [`sync_view_state`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas.rs#L666-L691) · [`Settle` & `reading_anchor_page`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas/reading.rs#L3-L57) · [`markup_width` & `sync_fit_zoom`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas/geometry.rs#L21-L55) · [Canvas tests](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/crates/ui-egui/src/canvas/tests.rs#L314-L520)

### Upstream screenshots, context only

WordCraft's README links [`docs/images/hero.png`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/docs/images/hero.png) (committed in [`f3dbc31`](https://github.com/storytold/wordcraft/commit/f3dbc31a57e29a981eb8de2d9406c0eb789ff8e7) on 6 October 2026), [`docs/images/references.png`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/docs/images/references.png) (two-page `PageDisplay::Columns` spread), and [`docs/images/review.png`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/docs/images/review.png) (page beside the `216 pt` margin markup column). Because `canvas.rs` was subsequently updated through [`1a05479`](https://github.com/storytold/wordcraft/commit/1a05479d99f8e40c8357f7fd3feccb9bf5a7f347) on 3 December 2026, these images are linked for layout context only rather than copied as pinned-build captures. Project UI and sample documents are dual-licensed MIT/Apache-2.0, with third-party font/asset provenance documented in [`ATTRIBUTION.md`](https://github.com/storytold/wordcraft/blob/c8c78e0fab4a7585e62e3f34911bdf60095e5ac2/ATTRIBUTION.md).

## Interpretation

**GUI3 takeaway.** A mode-switching document viewport can adapt one underlying document model to the remaining central work area—switching between paginated spreads (`PageDisplay::Single`/`Columns` plus optional margin markup track), debounced Web-width reflow (`0.16 s` settle), and multi-column Read Mode—while preserving visible reading anchors across resizes, holding scroll offsets steady during live formatting previews, and reclaiming keyboard focus automatically after chrome interactions.

**Candidate family.** *Adaptive multi-mode document viewport* (central workspace canvas). Within Wave 1, it occupies the central document/canvas role alongside `code-oss/editor-groups` (#38), `eclipse-theia/application-shell-dock` (#45), and `artcraft-studio/layer-container` (#40), distinct from peripheral panel hosts while sharing focus-return discipline with workbench editors.

| Evidence class | Covered here |
| --- | --- |
| Source inspection | Shell/pane boundary, `show` dispatch (`show_pages` vs `show_reading`), `update_viewport` / `Settle` reflow rules, `sync_view_state` fit/column/markup modes, focus retention (`focus_pending`, `focus_page_after_pass`), preview scroll lock, and `viewed_page` calculation. |
| Upstream tests | `read_mode_lays_out_several_columns_at_1440`, `read_mode_pager_is_at_the_bottom_right`, `a_deletion_alone_opens_the_markup_area_when_revisions_go_in_balloons`, and `the_status_bar_names_the_page_in_view_not_only_the_caret_page` read; not executed. |
| Documentation | Upstream `README.md` and `ATTRIBUTION.md` inspected for screenshot context and licensing. |
| Runtime observation | None. |

**Next capture.** Build `storytold/wordcraft` at `c8c78e0` and run `cargo test -p wordcraft-ui-egui read_mode_lays_out_several_columns_at_1440 read_mode_pager_is_at_the_bottom_right the_status_bar_names_the_page_in_view_not_only_the_caret_page`. Capture a multi-page document at `1440 × 900` in Print Layout (`Multiple Pages`), Web Layout, and Read Mode (`view.readMode`) to verify column reflow and focus retention after clicking `"Edit Document"`.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#43](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/43) |
| Claim | Slot 03, session `s03-wordcraft-page-canvas-94a55d60`, board commit [`a5bc03b`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/a5bc03b2c8c101f94e005fcc4eb6666120e8a8ed) |
| Canonical path | `ideas/refs/apps/44-workbench--wordcraft--paginated-document-canvas-screenshots/containers/page-canvas/README.md` |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 03 output](../../../../../../control/iterations/0023/outputs/03.md) |
| Curator receipt | Pending the Slot 01 review |
