# FilmCraft — Multi-track Timeline panel

**Card** `filmcraft/timeline` · Wave 1, iteration 0023 · [Card Issue #42](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/42)

**Evidence type.** Source inspection of FilmCraft at commit [`8f6514c`](https://github.com/storytold/filmcraft/tree/8f6514c47114243a64eff5850ad9809413f6e850) (committed 3 December 2026) and its pinned workspace UI dependency `storytold/craft-libs` at [`a4db799`](https://github.com/storytold/craft-libs/tree/a4db799563c9ccd7217e1731ec34c58f6ba57248). Upstream unit tests in `crates/ui-egui/src/panels/timeline.rs` were read for layout and hit-test invariants but were not executed. No FilmCraft binary was compiled or launched for this card, so no live window geometry, focus transition or runtime screenshot was captured here. One upstream README screenshot is linked below for visual context only.

## Identity and boundary

| Field | Value |
| --- | --- |
| Card key | `filmcraft/timeline` |
| App and revision | FilmCraft, `storytold/filmcraft` at `8f6514c47114243a64eff5850ad9809413f6e850` (dock model from `storytold/craft-libs` at `a4db799563c9ccd7217e1731ec34c58f6ba57248` in `Cargo.toml`). |
| Upstream name | `PanelKind::Timeline` (`"Timeline"`, shortcut `Shift+3`), rendered by `panels::timeline::show` in `crates/ui-egui/src/panels/timeline.rs`. |
| Parent container | `bottom_editing()` in `crates/ui-egui/src/dock.rs`: a horizontal split inside the workspace's lower region (`Ratio(0.57)` vertical split in the default `Editing` workspace) placing `Tools` at a fixed `64 pt` (`TOOLS_WIDTH`) on the left, `Timeline` in the flexible center, and `AudioMeters` at a fixed `116 pt` (`METERS_WIDTH`) on the right. |
| Child content | A `58 pt` (`TOP_H`) top band pairing sequence document tabs, playhead timecode and toggles over the `204 pt` (`header_w`) left column with a `44 pt` (`RULER_H`) time ruler over the right canvas; an optional `caption_area` plus `5 pt` divider when `caption_tracks` is non-empty; `tracks_area` split at `split_y` (`split` default `0.5`) across a `5 pt` (`DIVIDER_H`) draggable horizontal divider into `video_area` above (`V1` at the bottom stacking upward, `video_track_h = 60 pt` default, inverted vertical scrollbar `"vs"`) and `audio_area` below (`A1` at the top stacking downward, `audio_track_h = 56 pt` default, vertical scrollbar `"as"`); a pinned `34 pt` (`MASTER_H`) `"Mix"` master fader row below `audio_area`; left track headers; and a `17 pt` (`SCROLLBAR_H`) bottom `zoom_scrollbar` sharing horizontal `scroll` and `pps` across ruler, captions and all tracks. |
| Nearest excluded surfaces | Sibling `Tools` and `AudioMeters` panels; `Source`, `Program`, `Trim` and `Slip` playback monitors; `Effect Controls` and `Audio Track Mixer`; media decoding, waveform peak extraction and GPU frame compositing; and per-clip trim/keyframe editing semantics. |

## Behavior

| What the user does | Before → after | Source-read or checked |
| --- | --- | --- |
| Open Timeline with no active sequence, or switch sequence tabs | When `active_sequence` is `None` (or missing), `empty_state` renders `"Drop media here to create sequence."`, an `"Open Demo Project"` action, and media drop handlers instead of tracks. With open sequences, `dock::sequence_tabs` renders reorderable tabs (with `»` overflow and wheel stepping); each sequence preserves its own playhead so switching tabs does not trigger stopped-jump auto-scroll. | Source-read in `timeline.rs` (`show`, `animate_view`, `empty_state`) and `dock.rs` (`sequence_tabs`). |
| Stack video and audio rows around `split_y` | `tracks_area` divides into `video_area` (`tracks_area.min.y .. split_y`) and `audio_area` (`split_y + 5.0 .. tracks_area.max.y - 34.0`). `video_row_tops` places `V1` flush with the bottom of `video_area` when unscrolled and stacks `V2..Vn` upward, reserving `(nv + 1) * vh` total height so full upward scroll leaves one empty track height above the top video track for drag-to-create-track drops. Audio tracks `A1..An` stack downward from `audio_area.min.y`. | Source-read in `timeline.rs` and `timeline/layout.rs`. Upstream tests `empty_space_past_the_tracks_adds_a_track` and `a_full_video_area_scrolls_to_space_for_a_new_track` assert these bounds (read, not run). |
| Drag the horizontal video/audio divider (`tl-divider`) | Hovering or dragging the `5 pt` divider sets `CursorIcon::ResizeVertical`. Dragging updates `app.ui.timeline.split` by `drag_delta().y / (tracks_area.height() - DIVIDER_H).max(1.0)` and clamps it to `0.1 ..= 0.9`, resizing `video_area` and `audio_area` while keeping `MASTER_H` (`34 pt`) fixed at the bottom. | Source-read in `timeline.rs` lines 406–415. Rendered heights not measured at runtime. |
| Scroll video or audio rows vertically (wheel, scrollbar, pan, marquee) | Vertical wheel input in `wheel_scroll` checks `p.y < layout.split_y`: above the divider it adds `w.delta.y` to `v_scroll` (clamped to `0.0 ..= max_vs`), and below the divider it subtracts `w.delta.y` from `a_scroll` (clamped to `0.0 ..= max_as`). Two separate `vertical_scrollbar` widgets (`"vs"` with `invert = true`, `"as"` with `invert = false`) drive the same offsets. Middle-mouse or `Tool::Hand` `Drag::Pan` pans horizontally in time and vertically only in the pane where the press started (`audio: last.y >= layout.split_y`), reverting on `Escape`. `Layout::shown` and `Layout::row_at` clip row painting and hit-testing to each pane so scrolled rows never intercept pointer hits across `split_y` or over the `Mix` row, and `MarqueeAnchor::rect_to` translates box-selection anchors with their originating pane's scroll without crossing `split_y`. | Source-read in `timeline.rs`, `timeline/layout.rs`, `timeline/scrollbars.rs` and `timeline/interact.rs`. Upstream test `rows_only_hit_inside_their_own_pane_when_scrolled` asserts pane-clipped hit testing (read, not run). |
| Scroll or zoom the shared time axis | `Cmd + wheel` (or horizontal swipe / `Shift + wheel`) scrolls `target_scroll` across `0.0 ..= max_scroll`, where `timeline_extent` extends `600 s` past sequence end. `Option + wheel` or pinch zooms `target_pps` (`min_pps ..= 24_000.0` pt/s) anchored at cursor time `anchor_t`, eased via `1.0 - (-dt * 20.0).exp()` when animations are enabled. Dragging the bottom `zoom_scrollbar` middle pans; dragging either end handle zooms while keeping the opposite time edge fixed (`Escape` restores `start` and `start_pps`). Stopped playhead jumps call `scroll_to_reveal`; playback auto-scrolls by page (`95%` → `5%`) or smooth center (`50%`). | Source-read in `timeline.rs` (`animate_view`), `timeline/layout.rs` and `timeline/scrollbars.rs`. Upstream `reveal_tests` read, not run. |
| Close and reopen the Timeline panel | Closing and reopening `PanelKind::Timeline` (`Shift+3` or sequence open via `LayoutExt::restore_timeline`) re-splits the `[PanelKind::AudioMeters]` tab node with `SplitSize::FixedSecond(116.0)` so Timeline returns to the left of the meters, falling back to `open_near(..., PanelKind::Project)`. | Source-read in `crates/ui-egui/src/dock.rs` lines 751–777. Keyboard focus transfer on toggle was not checked. |

Not checked: runtime pixel dimensions, keyboard focus traversal across sequence tabs, track headers and clip lanes, narrow-viewport overflow of track header controls, and live GPU frame pacing during animated zoom.

## Evidence

`panels::timeline::show` splits `tracks_area` around `split_y`, reserves `MASTER_H` below `audio_area`, and pairs opposing vertical track stacks with independent scroll offsets `v_scroll` and `a_scroll`:

```rust
let tracks_area = Rect::from_min_max(pos2(content.min.x, content.min.y + cap_h), content.max);
let split_y = tracks_area.min.y + (tracks_area.height() - DIVIDER_H) * app.ui.timeline.split;
let video_area = Rect::from_min_max(pos2(rect.min.x, tracks_area.min.y), pos2(content.max.x, split_y));
let audio_area = Rect::from_min_max(pos2(rect.min.x, split_y + DIVIDER_H), pos2(content.max.x, tracks_area.max.y - MASTER_H));
// …
let (video_tops, max_vs) = video_row_tops(video_area, nv, vh, &mut app.ui.timeline.v_scroll);
// …
let max_as = (na as f32 * ah - audio_area.height()).max(0.0);
app.ui.timeline.a_scroll = app.ui.timeline.a_scroll.clamp(0.0, max_as);
for (i, tr) in seq.audio_tracks.iter().enumerate() {
    let top = audio_area.min.y + i as f32 * ah - app.ui.timeline.a_scroll;
    let rect = Rect::from_min_max(pos2(content.min.x, top), pos2(content.max.x, top + ah));
    rows.push(Row { track: tr.id, kind: TrackKind::Audio, index: i, rect, lane: app.ui.timeline.track_lanes.contains_key(&tr.id.0) });
}
let (v_scroll, a_scroll) = (app.ui.timeline.v_scroll, app.ui.timeline.a_scroll);
let layout = Layout { content, ruler, rows: rows.clone(), pps, scroll, split_y, v_scroll, a_scroll };
```

Source excerpt from `show` in `crates/ui-egui/src/panels/timeline.rs`, lines 325–347 (with row-building lines 329–338 elided). Copyright (c) 2026 ArtCraft Team and the FilmCraft contributors, dual-licensed MIT or Apache-2.0. [Excerpt](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/panels/timeline.rs#L325-L347) · [Divider drag and scrollbars](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/panels/timeline.rs#L406-L477) · [Pane-clipped hit test `Layout::shown`](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/panels/timeline/layout.rs#L36-L59) · [Wheel routing `wheel_scroll`](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/panels/timeline/interact.rs#L275-L316) · [Workspace placement `bottom_editing`](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/dock.rs#L627-L633) · [LICENSE-MIT](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/LICENSE-MIT) · [LICENSE-APACHE](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/LICENSE-APACHE)

```rust
pub(super) fn video_row_tops(area: Rect, n: usize, vh: f32, v_scroll: &mut f32) -> (Vec<f32>, f32) {
    let total = (n + 1) as f32 * vh;
    let v_off = (area.height() - total).max(0.0);
    let max_vs = (total - area.height()).max(0.0);
    *v_scroll = v_scroll.clamp(0.0, max_vs);
    let tops = (0..n).map(|i| area.min.y + v_off + (n - i) as f32 * vh - (max_vs - *v_scroll)).collect();
    (tops, max_vs)
}
```

Source excerpt from `video_row_tops` in `crates/ui-egui/src/panels/timeline/layout.rs`, lines 85–92, under the same copyright and license. [`video_row_tops`](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/panels/timeline/layout.rs#L81-L92) · [Pane hit-test & drop-band unit tests](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/panels/timeline.rs#L1204-L1318) · [`TimelineView` defaults](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/crates/ui-egui/src/state.rs#L178-L252)

### Upstream screenshot, context only

The FilmCraft README links [`docs/images/filmcraft-timeline.png`](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/docs/images/filmcraft-timeline.png) (last committed in [`5303af9`](https://github.com/storytold/filmcraft/commit/5303af9112f45d3ded41a383c690588da11ef96b) on 1 October 2026, before [`00fa496`](https://github.com/storytold/filmcraft/commit/00fa496944fefa6a6fe93e38bda94a8697a51949) updated `timeline.rs` on 18 November 2026). It illustrates the ruler with colored markers, `V1`/`V2` stacked upward above the horizontal divider, `A1`/`A2` stacked downward below it, the left track headers, the bottom zoom scrollbar, and the sibling loudness meter panel on the right. The image is linked rather than copied; project UI is dual-licensed MIT/Apache-2.0 and depicted footage/music is public domain or CC0 per [`ATTRIBUTION.md`](https://github.com/storytold/filmcraft/blob/8f6514c47114243a64eff5850ad9809413f6e850/ATTRIBUTION.md).

## Interpretation

**GUI3 takeaway.** A bi-modal timeline container can synchronize one horizontal time-and-zoom axis across ruler, headers and lanes while dividing vertical track space around a draggable `0.1..=0.9` split whose upper (video) and lower (audio) panes stack outward from the divider, maintain independent vertical scroll offsets, and clip both rendering and hit-testing to each pane's bounds.

**Candidate family.** *Synchronized-time split-track timeline container* (or *Multi-pane synchronized-axis track canvas*). Within Wave 1, its outer host participates in a docked bottom region comparable to `code-oss/panel` (#37) and `zed/docks` (#44), whereas its internal synchronized time viewport relates most closely to `perfetto-ui/selection-drawer`'s trace workspace (#46) while remaining distinct from single-axis horizontal chains like `bitwig-studio/device-panel` (#47).

| Evidence class | Covered here |
| --- | --- |
| Source inspection | Parent workspace split, internal region geometry, `split_y` divider drag, opposing `V1`/`A1` row placement, independent `v_scroll`/`a_scroll` clamping, pane-clipped hit testing, marquee/pan scroll anchoring, and horizontal zoom/scroll rules. |
| Upstream tests | `new_track_tests` and `reveal_tests` in `timeline.rs` read for row hit-clipping, extra top scroll band and playhead reveal invariants; not executed. |
| Documentation | Upstream `README.md` and `ATTRIBUTION.md` inspected for screenshot provenance only. |
| Runtime observation | None. |

**Next capture.** Build `storytold/filmcraft` at `8f6514c` and run `cargo test -p filmcraft-ui-egui new_track_tests reveal_tests`. Launch the demo project (`cargo run --release -p filmcraft`), capture the Timeline panel before and after dragging `tl-divider` and scrolling `V1..V3` vs `A1..A3` via the JSON control channel's `ui.screenshot` command, and record keyboard focus movement after `Shift+3`.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#42](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/42) |
| Claim | Slot 03, session `s03-filmcraft-timeline-3e2f1c9f`, board commit [`7eba023`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/7eba023187745ad9272910164a7f5e8c1dc2f098) |
| Canonical path | `ideas/refs/apps/43-motion--filmcraft--multi-track-timeline-screenshots/containers/timeline/README.md` |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 03 output](../../../../../../control/iterations/0023/outputs/03.md) |
| Curator receipt | Pending the Slot 01 review |
