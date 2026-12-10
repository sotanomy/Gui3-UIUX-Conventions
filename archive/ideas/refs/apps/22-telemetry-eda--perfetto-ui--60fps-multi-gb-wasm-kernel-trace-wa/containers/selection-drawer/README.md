# Perfetto UI · Current Selection tab drawer

**Card** `perfetto-ui/selection-drawer` · [Issue #46](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/46) · Wave 1 of iteration 0023.

**Evidence mode.** Source inspection plus official documentation at Perfetto v59.1, commit [`1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d`](https://github.com/google/perfetto/commit/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d) ("Promote canary to stable (v59.1)", 23 October 2026). No viewer was run, no trace was loaded and no screenshot was taken for this card. Every behavior below is source-read or documented, not observed at runtime.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and build | Perfetto UI, release tag [v59.1](https://github.com/google/perfetto/releases/tag/v59.1) at the commit above. The deployed viewer build at ui.perfetto.dev was not checked. |
| Upstream names | The guide calls it the **tab drawer**. In code it is `TabPanel`, which renders the generic `DrawerPanel` widget. `TabManagerImpl` owns its open tabs, active tab and visibility. The permanent first tab has key `current_selection` and title **Current Selection**. |
| Parent container | The timeline page of the `dev.perfetto.Timeline` core plugin. `TabPanel` passes the timeline as the drawer's `mainContent`, so the drawer sits below the tracks and shares their height. |
| Child content | `CurrentSelectionTab` switches on the selection kind: `empty` shows "Nothing selected", and `track`, `track_event`, `area` and `note` each render their own details. Track events show the details panel registered for their track, plus any registered selection sub-tabs. Plugin tabs open to the right of Current Selection and can be closed. |
| Nearest excluded surfaces | The query (SQL) results view and the left navigation sidebar. The v57 note about a collapsible sidebar refers to the query-results grid and stays outside this card, as recorded in the [reference README](../../README.md). |

## Behavior

| User action | Before → after | How established |
| --- | --- | --- |
| Click a track event | Selection becomes `track_event`. Details appear in **Current Selection**, which becomes the active tab. | Documented in the guide, lines 40–41. Source-read: `onSelectionChange` calls `showCurrentSelectionTab()` for every non-empty selection unless the caller passes `switchToCurrentSelectionTab: false`. |
| First selection in a session | A collapsed drawer expands to `VISIBLE`. | Source-read in `TabManagerImpl.showTab`. The drawer starts `COLLAPSED`. It auto-expands only while no visibility change has been recorded. `setTabPanelVisibility` records a change on every call, including that auto-expansion, so the drawer expands this way at most once. After that, a collapsed drawer stays collapsed when the next selection arrives. Only the tab changes. |
| Press Q (A with the AZERTY setting) | `VISIBLE` ↔ `COLLAPSED`. From `FULLSCREEN`, Q returns to `VISIBLE`. | Documented in the guide, line 99. Source-read: command `dev.perfetto.ToggleDrawer` calls `toggleTabPanelVisibility()`, and `toggleVisibility` maps the three states. The AZERTY hotkey switch requires a reload. |
| Handle buttons | **Open fullscreen** sets `FULLSCREEN` and is disabled while already fullscreen. **Show panel / Hide panel** applies the same toggle as Q. | Source-read in `DrawerPanel.renderTabResizeButtons`. |
| Drag the handle | Resizing starts from the current rendered height and forces `VISIBLE`. Height is clamped between 0 and the parent's height. | Source-read in `DrawerPanel.onPointerDown`, `onPointerMove` and the `view` height switch. The starting height is `DEFAULT_DETAILS_CONTENT_HEIGHT`: 308 px, or the CSS `--details-content-height` value when set. |
| Escape or click empty timeline | Selection is cleared. | Documented in the guide, lines 61–62. Source-read: an `empty` selection skips the tab switch, so the drawer keeps its visibility and active tab. Current Selection then reads "Nothing selected". The Escape key binding itself was not traced in source. |
| Close a plugin tab | The tab to its right becomes active, or the last tab, or Current Selection when none remain. Current Selection cannot be closed. | Source-read in `TabManagerImpl.hideTab`. |

**Not checked.** DOM focus before and after Q, Escape or a tab click. Timeline time span, track scroll and selection retention across a toggle at runtime. Rendered geometry, narrow-width layout, palette and browser zoom. The [synthetic fixture](../../synthetic-master-detail-trace.json) (`FrameCommit#0`) remains available for a runtime replay of the [r2 capture plan](../../capture-manifest.json).

### Compared with the earlier documentation study

The r2 reference README established five documented actions and left every runtime metric unmeasured. Source reading confirms the documented route and adds four facts the guides do not state: the drawer has three states rather than open/closed; Q returns from fullscreen to the resizable height instead of collapsing; the first selection auto-expands the drawer only once per session; and clearing a selection does not hide the drawer. Correction R-1 in the manifest still holds for time span, track scroll and focus. Source shows that selection state is held in `SelectionManager`, separate from drawer visibility, so a toggle does not change the selection in code. That remains unconfirmed at runtime. [Reference README](../../README.md) · [r2 manifest](../../capture-manifest.json)

## Evidence

The auto-expand rule, from `TabManagerImpl.showTab` and `setTabPanelVisibility` in `ui/src/core/tab_manager.ts`:

```ts
if (
  !this._tabPanelVisibilityChanged &&
  this._tabPanelVisibility === DrawerPanelVisibility.COLLAPSED
) {
  this.setTabPanelVisibility(DrawerPanelVisibility.VISIBLE);
}
// …
setTabPanelVisibility(visibility: DrawerPanelVisibility): void {
  this._tabPanelVisibility = visibility;
  this._tabPanelVisibilityChanged = true;
}
```

Source excerpt © 2024 The Android Open Source Project, Apache License 2.0. [Excerpt L84–L89](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/core/tab_manager.ts#L84-L89) · [L191–L194](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/core/tab_manager.ts#L191-L194) · [License](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/LICENSE)

Supporting sources at the same commit:

- [Guide: Track Event Selections, L35–L47](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/docs/visualization/perfetto-ui.md#L35-L47) and [Showing/hiding the tab drawer, L97–L99](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/docs/visualization/perfetto-ui.md#L97-L99). The published docs are licensed CC BY 4.0, as recorded in the r2 manifest.
- [Selection → tab side effect, `TraceImpl.onSelectionChange`, L196–L204](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/core/trace_impl.ts#L196-L204)
- [Permanent Current Selection tab and drawer wiring, `TabPanel.view`, L36–L63](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/core_plugins/dev.perfetto.Timeline/tab_panel.ts#L36-L63)
- [Selection-kind switch, `CurrentSelectionTab`, L129–L142](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/core_plugins/dev.perfetto.Timeline/current_selection_tab.ts#L129-L142)
- [Three-state toggle, `toggleVisibility`, L350–L361](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/widgets/drawer_panel.ts#L350-L361) · [Drag start forces VISIBLE, L268–L287](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/widgets/drawer_panel.ts#L268-L287)
- [Q / AZERTY A command, `dev.perfetto.ToggleDrawer`, L56–L63](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/core_plugins/dev.perfetto.TracklUtils/index.ts#L56-L63). The upstream directory name is spelled `TracklUtils`.
- [Default drawer height, `DEFAULT_DETAILS_CONTENT_HEIGHT`, L19](https://github.com/google/perfetto/blob/1e9c61e9844affd7dccd3d42d9ea9f3a3d10cf6d/ui/src/frontend/css_constants.ts#L19)

## Interpretation

**GUI3 takeaway.** A selection-driven detail drawer should open itself once to teach where details appear, then respect the user's later collapse. It should keep selection separate from drawer visibility, so that clearing or toggling one leaves the other unchanged.

**Candidate family.** Bottom detail drawer with a permanent selection tab. It is a master–detail inspector hosted in a resizable bottom panel with collapsed, visible and fullscreen states, matching the N07 drawer and N09 inspector composition in the reference's N12 proposal. A likely comparison is the Code-OSS Panel card (`code-oss/panel`). Linking the two awaits the curator.

**Evidence class.** Source inspection and documentation only. Runtime observation remains open: focus destination, geometry and narrow layout.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#46](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/46) |
| Claim | Slot 04 · session `s04-perfetto-drawer-5ee533a8` · [board commit `c9bfb84`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/c9bfb844773f070675135dc6c58cd0734c7aeaca) |
| Canonical path | `ideas/refs/apps/22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wa/containers/selection-drawer/README.md` |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 04's output](../../../../../../control/iterations/0023/outputs/04.md). |
| Curator receipt | Pending review by Slot 01. |
