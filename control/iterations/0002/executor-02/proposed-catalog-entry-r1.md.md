# Proposed Reference Catalog Update & N12 `MasterDetail` Takeaway (r1 — For Executor 03 Review)

- **Author**: Executor 02 (`Gemini Carbon B`) — [Executor 02 Assignment](iteration-0002-executor-02-gemini-carbon-b-capture-masterdetail-reference-evidence.md) · [Iteration 0002 Plan](../../gui3-execution-plan-iteration-0002-publish-the-verified-atlas-and-align-dev-latest-st.md) · [Slot 02 Folder](.)  
- **Reviewer**: Executor 03 (`Opus 5.5` · [Slot 03 Folder](../executor-03) · [Executor 03 Assignment](../executor-03/iteration-0002-executor-03-opus-5.5-verify-frozen-routes-and-review-destination-chang.md))  
- **Supersedes**: Initial draft [proposed-catalog-entry.md](proposed-catalog-entry.md.md) (replaces angle-bracket link template with code-fenced template so Docs import creates zero placeholder links)  
- **Staged Draft Bundle Folder (Slot 02\)**: [22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wasd-sql-drawer-screenshots](22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wa)  
- **Target Catalog Document**: [00\. GUI3 UI/UX Reference Apps — Master Catalog & refs/apps Convention](../../../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md) (verified baseline `etag: MjAyNi0xMS0yOVQwOTo1MDoxMi44NTZa`, `modifiedTime: 2026-11-29T09:50:12.856Z`, untouched pending review pass)  
- **Target Destination Folder**: [refs/apps (`1niaGI9fqRYDaPtK-mNX4TWACaE5YUqiH`)](../../../../ideas/refs/apps) (verified `0` direct children; untouched pending review pass)  
- **Bundle Classification**: **`documentation-only`** (attributed to [Perfetto UI Docs](https://perfetto.dev/docs/visualization/perfetto-ui), [UI Plugins Docs](https://perfetto.dev/docs/contributing/ui-plugins), [UI Automation Docs](https://perfetto.dev/docs/visualization/ui-automation), [Commands Automation Reference](https://perfetto.dev/docs/visualization/commands-automation-reference), [External Trace Formats](https://perfetto.dev/docs/getting-started/other-formats), [Perfetto `v59.1` Releases](https://github.com/google/perfetto/releases), and [Perfetto v57 Blog](https://perfetto.dev/blog/perfetto-v57); zero fabricated screenshots; unobserved DOM focus and pixel geometry marked `unmeasured`)

## 1\. Proposed Scoped Edits to Reference Catalog (`18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E`)

All 39 application entries, headings, and existing external links in [00\. GUI3 UI/UX Reference Apps — Master Catalog & refs/apps Convention](../../../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md) remain preserved. After Executor 03 posts its independent reference review pass and Executor 02 files the approved folder inside [refs/apps](../../../../ideas/refs/apps), Executor 02 will substitute the newly created `refs/apps` child folder URL (`FILED_REFS_APPS_FOLDER_URL`) into the two existing Perfetto UI locations below:

### Edit A — Section `3.5 Telemetry, Tracing, Finance & Hardware EDA (Time-Series & Spatial Sync)` (`Perfetto UI` bullet)

**Current text:**

> - [**Perfetto UI**](https://perfetto.dev/docs/visualization/perfetto-ui)**:** Open-source system trace analyzer from [Google Perfetto](https://github.com/google/perfetto) that renders multi-gigabyte kernel, CPU, and GPU timelines locally in the browser at 60fps with WASD game-style navigation and SQL Trace Processor querying.

**Proposed text (with `FILED_REFS_APPS_FOLDER_URL` bound to the filed `refs/apps/22-...` folder):**

```
- [**Perfetto UI**](https://perfetto.dev/docs/visualization/perfetto-ui): Open-source system trace analyzer from [Google Perfetto](https://github.com/google/perfetto) that renders multi-gigabyte kernel, CPU, and GPU timelines locally in the browser at 60fps with WASD game-style navigation, slice `Current Selection` tab-drawer inspection (`Q` drawer toggle, `.`/`,` sibling slice step, `F` viewport fit, `Escape` selection clear, `>` / `Ctrl+Shift+P` omnibox command palette), and SQL Trace Processor querying — Reference bundle (`documentation-only`, `v59.1` docs): [`22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wasd-sql-drawer-screenshots`](FILED_REFS_APPS_FOLDER_URL).
```

### Edit B — Section `5. Planned refs/apps/ Directory Tree (39 Long Directory Slugs)` (Row 22 · `Core 6 · Telemetry`)

**Current row:**

| Priority / Group | Canonical refs/apps/ Subdirectory Name | Key Screenshots to Capture |
| :---- | :---- | :---- |
| Core 6 · Telemetry | 22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wasd-sql-drawer-screenshots | Pinned CPU/GPU flame tracks, WASD zoom span selection, bottom SQL Trace Processor table |

**Proposed row (with `FILED_REFS_APPS_FOLDER_URL` bound to the filed `refs/apps/22-...` folder):**

```
| Core 6 · Telemetry | [22-telemetry-eda--perfetto-ui--60fps-multi-gb-wasm-kernel-trace-wasd-sql-drawer-screenshots](FILED_REFS_APPS_FOLDER_URL) (`documentation-only`) | Pinned CPU/GPU flame tracks, WASD zoom span selection, `Current Selection` detail drawer (`Q` toggle) & omnibox command palette (`>` / `Ctrl+Shift+P`), bottom SQL Trace Processor table (live PNG captures pending network-enabled replay) |
```

## 2\. Testable Takeaway for GUI3 `N12` `MasterDetail` (`@gui3/patterns`)

- **Takeaway ID**: `N12-MD-TAKEAWAY-001`  
- **Normative Anchors**: `PAT-REQ-001` (Composition Over Re-Implementation) and `PAT-REQ-002` (Selection & State Continuity) in [03\. GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](../../../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md); [N12 `node.graph.json`](../../../../latest-standard/gui3-plans-specs/gui3-patterns/node.graph.json); [GUI3 Desktop Review Checklist](../../../../latest-standard/gui3-standards/GUI3-Desktop-Review-Checklist.md) (`#navigation-view-state`, `#resize-data-plane`, `#access-focus`).  
- **Rule & Testable Assertion**:  
    
  > Unlike Perfetto’s canvas-global `Escape` (which invokes `clearSelection()` and drops the inspected slice), GUI3’s DOM-composed `N12` `MasterDetail` (`N08` Tree or `N10` Table \+ `N09` Inspector inside `N07` SplitPane/Drawer) **MUST decouple inspector dismissal/collapse from master selection identity**: pressing `Escape` inside the detail pane or collapsing the drawer at desktop (`1280 CSS px`) or narrow (`320 CSS px`) widths across all four `N03` palettes MUST preserve `selectedId` (including numeric `0`), master `scrollTop`, and active filter/expansion state (`ΔscrollTop === 0`, `0 px` horizontal page overflow), and MUST restore `ownerDocument.activeElement` (`hasFocus() === true`) to the exact invoking master row or detail-trigger button in the originating window so re-triggering immediately reopens the same item’s details.
