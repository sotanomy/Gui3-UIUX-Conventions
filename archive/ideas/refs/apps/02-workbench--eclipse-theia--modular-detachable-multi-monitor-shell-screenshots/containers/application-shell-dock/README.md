# Eclipse Theia · Application shell dock

**Card** `eclipse-theia/application-shell-dock` · [Issue #45](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/45) · Wave 1 of iteration 0023.

**Evidence mode.** Source inspection only at Eclipse Theia (`@theia/core` v1.77.0), commit [`cc6b386dc4eeab2348ce11da5b82007460eb5918`](https://github.com/eclipse-theia/theia/commit/cc6b386dc4eeab2348ce11da5b82007460eb5918) (committed 2026-12-01). No browser or Electron Theia application was built or run and no screenshot was captured for this card.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Eclipse Theia (`@theia/core` `1.77.0` in `packages/core/package.json`) at [`cc6b386dc4eeab2348ce11da5b82007460eb5918`](https://github.com/eclipse-theia/theia/tree/cc6b386dc4eeab2348ce11da5b82007460eb5918) |
| Upstream names | `ApplicationShell.mainPanel` (`TheiaDockPanel`, subclassing `@lumino/widgets` `DockPanel` in `'multiple-document'` mode), DOM id `MAIN_AREA_ID` = `theia-main-content-panel`, shell area `'main'`, tab-bar classes `theia-app-centers` and `theia-app-main`, active tab-bar class `theia-tabBar-active`, and context key `panelFocus` (`area === 'main'`). |
| Parent container | `ApplicationShell` (`#theia-app-shell`, classes `theia-ApplicationShell` and `monaco-workbench`), mounted as the top child (stretch `1`) of vertical `TheiaSplitPanel` `#theia-bottom-split-panel` above `bottomPanel` (stretch `0`), which in turn occupies the center slot (stretch `1`) of horizontal `#theia-left-right-split-panel`. |
| Child content | Arbitrary Lumino `Widget` instances with unique `widget.id` (code editors, previews, 3D viewports, hardware debuggers or custom views) arranged into recursive `split-area` / `tab-area` trees with `ToolbarAwareTabBar` tab bars created by `DockPanelRenderer`. |
| Nearest excluded surfaces | `bottomPanel` (`#theia-bottom-content-panel`, collapsible bottom dock), `leftPanelHandler` and `rightPanelHandler` (`SidePanelHandler` side docks), `topPanel` (`#theia-top-panel`) and `statusBar`, secondary windows managed by `secondaryWindowHandler` (except the fallback into `mainPanel` when a secondary-window `ref` is missing), and each hosted widget's internal content. |

## Behavior

All behaviors below were verified in pinned TypeScript source; none was exercised in a running Theia workbench.

| User or caller action | Before → after | Focus, selection and layout | Source |
| --- | --- | --- | --- |
| Insert a widget (`ApplicationShell.addWidget(widget, options)`) | Rejects widgets without `widget.id`. `resolveWidgetArea` consults optional `WidgetAreaResolver` when `options?.ref` is unset. `getInsertionOptions` defaults `area` to `'main'`, infers `ref = mainPanel.currentTabBar?.currentTitle?.owner` when `ref` is omitted, and rebinds `area = getAreaFor(ref) \|\| area` so a cross-area `ref` routes to its own area. Calls `mainPanel.addWidget(widget, addOptions)` (also used as fallback when `area === 'secondaryWindow'` lacks a valid `ref`). | `TheiaDockPanel.addWidget` inserts into Lumino `DockPanel`, emits `widgetAdded`, and marks the target tab bar `theia-tabBar-active` (`markActiveTabBar`). `ApplicationShell.addWidget` registers `widget` (and any `TrackableWidgetProvider` descendants) with `FocusTracker` (`track`), without forcing DOM focus until activation. | [`resolveWidgetArea` & `addWidget` L1001–L1064](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1001-L1064) · [`getInsertionOptions` L1066–L1096](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1066-L1096) · [`TheiaDockPanel.addWidget` L307–L317](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/theia-dock-panel.ts#L307-L317) |
| Side or replace placement modes (`open-to-left`, `open-to-right`, `tab-replace`) | For `open-to-left` / `open-to-right`, `getInsertionOptions` checks `previousTabBarWidget(ref)` or `nextTabBarWidget(ref)`: if an adjacent tab bar already exists in `mainPanel`, it inserts as a tab relative to that bar's current widget; otherwise it sets `mode: 'split-left'` or `'split-right'` against `ref`. For `tab-replace`, it inserts `'tab-after'` `options.ref` with `closeRef: true`, and `TheiaDockPanel.addWidget` closes `options.ref` immediately after `super.addWidget`. | Avoids multiplying split columns when a neighboring tab group already exists; `tab-replace` swaps tabs in place within the same tab bar. | [`getInsertionOptions` L1076–L1094](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1076-L1094) · [`TheiaDockPanel` adjacent tab bars & `closeRef` L311–L358](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/theia-dock-panel.ts#L311-L358) |
| Reveal vs. activate a widget (`revealWidget` vs. `activateWidget`) | `doRevealWidget` sets `tabBar.currentTitle = widget.title` without requesting focus. `doActivateWidget` calls `mainPanel.activateWidget(widget)` (triggering `onActivateRequest` and warning after `2000 ms` if DOM `activeElement` never enters `widget.node`). | When focus enters (`onActiveChanged`), `theia-mod-active` is added up the parent chain, `ScrollableTabBar.revealTab` scrolls the tab into view, `mainPanel.markAsCurrent(widget.title)` updates `_currentTitle` and `theia-tabBar-active`, and context key `panelFocus` becomes `true`. | [`initFocusKeyContexts` L434–L444](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L434-L444) · [`onActiveChanged` L1269–L1328](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1269-L1328) · [`activateWidget` & `revealWidget` L1377–L1561](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1377-L1561) |
| Close a tab or empty the main dock (`onCloseRequest` hook, `closeWidget`) | Closing the active widget activates `currentTabBar._previousTitle` (MRU in that bar) if present, else `activateNextTabInTabBar`, else `activatePreviousTabBar` / `activateNextTabBar` across `mainPanel.tabBars()`. Unlike `'left'`, `'right'` and `'bottom'` (`isSideArea`), `'main'` cannot be collapsed or resized as a side panel (`collapsePanel('main')`, `expandPanel('main')` and `resize(..., 'main')` throw). | When all main widgets close, `#theia-main-content-panel` stays mounted and visible at stretch `1` (`mainAreaTabBars` becomes `[]`); double-clicking empty `#theia-main-content-panel` or `.lm-TabBar-content` emits `onDidDoubleClickMainArea`. | [`createMainPanel` L614–L691](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L614-L691) · [Active close fallback L1302–L1322](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1302-L1322) · [`expandPanel` / `resize` / `collapsePanel` L1569–L1667](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1569-L1667) |
| Drag a tab or maximize the main dock (`handleTabBarDragEvent`, `toggleMaximized`) | Dragging over a `ToolbarAwareTabBar` previews `theia-mod-drop-before` / `theia-mod-drop-after` and inserts at the pointer's exact tab index (`insertTab`) before calling `activateWidget`; dragging over the dock body delegates to Lumino `DockPanel` split/tab overlays. `toggleMaximized` detaches `mainPanel` into fixed overlay `maximizedElement` (`z-index: 2000`, class `theia-maximized`) below any visible `topPanel`. | Unmaximizing—or removing the last widget from a maximized `mainPanel`—re-inserts `mainPanel` into `#theia-bottom-split-panel` at its prior index, stretch and relative split sizes. | [`handleTabBarDragEvent` & `insertTab` L194–L255](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/theia-dock-panel.ts#L194-L255) · [`toggleMaximized` & `doToggleMaximized` L2203–L2279](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L2203-L2279) |

## Evidence

`ApplicationShell.addWidget` and `ApplicationShell.getInsertionOptions` in `packages/core/src/browser/shell/application-shell.ts`, lines 1020–1031 and 1066–1095 at `cc6b386dc4eeab2348ce11da5b82007460eb5918`:

```ts
async addWidget(widget: Widget, options?: Readonly<ApplicationShell.WidgetOptions>): Promise<void> {
    if (!widget.id) {
        this.logger.error('Widgets added to the application shell must have a unique id property.');
        return;
    }
    const resolvedOptions = this.resolveWidgetArea(widget, options);
    const { area, addOptions } = this.getInsertionOptions(resolvedOptions);
    const sidePanelOptions: SidePanel.WidgetOptions = { rank: options?.rank };
    switch (area) {
        case 'main':
            this.mainPanel.addWidget(widget, addOptions);
            break;
// …
getInsertionOptions(options?: Readonly<ApplicationShell.WidgetOptions>): { area: string; addOptions: TheiaDockPanel.AddOptions; } {
    let ref: Widget | undefined = options?.ref;
    let area: ApplicationShell.Area = options?.area || 'main';
    if (!ref && (area === 'main' || area === 'bottom')) {
        const tabBar = this.getTabBarFor(area);
        ref = tabBar && tabBar.currentTitle && tabBar.currentTitle.owner || undefined;
    }
    // make sure that ref belongs to area
    area = ref && this.getAreaFor(ref) || area;
```

Source excerpt © 2018 TypeFox and others, licensed under `EPL-2.0 OR GPL-2.0-only WITH Classpath-exception-2.0`. [Excerpt L1020–L1031](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1020-L1031) · [L1066–L1095](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1066-L1095) · [File header L1–L15](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/packages/core/src/browser/shell/application-shell.ts#L1-L15) · [EPL-2.0](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/LICENSE-EPL) · [GPL-2.0 with Classpath Exception](https://github.com/eclipse-theia/theia/blob/cc6b386dc4eeab2348ce11da5b82007460eb5918/LICENSE-GPL-2.0-ONLY-CLASSPATH-EXCEPTION)

**Evidence limits.** Only `@theia/core` TypeScript sources at `cc6b386` were inspected; `@lumino/widgets` `DockLayout` geometry internals, `ScrollableTabBar` dynamic tab shrinking (`workbench.tab.shrinkToFit.*`), `NativeTabDragService` multi-window detach, live `document.activeElement` transitions and viewport screenshots were not exercised at runtime.

## Interpretation

**GUI3 takeaway.** Resolving area overrides, active-tab reference widgets, and neighbor-first `open-to-left` / `open-to-right` reuse in the shell before calling a generic multi-document dock lets non-editor views and editors share a permanent central split grid without coupling callers to current tab-group topology or stealing focus on background insertion.

**Candidate family.** Multi-document central dock / split tab grid, comparable to Code-OSS Editor Groups (`code-oss/editor-groups`) for split-and-tab placement while remaining distinct from collapsible edge hosts (`zed/docks`, `code-oss/primary-sidebar`).

**Evidence class.** Source inspection only; runtime DOM focus, sash geometry and screenshots remain open.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#45](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/45) |
| Claim | Slot 04 · session `s04-theia-dock-ef803421` · [board commit `e7a7193`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/e7a71935ed6099d5a63fbecfbbb4e44d8044b913) |
| Canonical path | `ideas/refs/apps/02-workbench--eclipse-theia--modular-detachable-multi-monitor-shell-screenshots/containers/application-shell-dock/README.md` |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 04's output](../../../../../../control/iterations/0023/outputs/04.md). |
| Curator receipt | Pending review by Slot 01. |
