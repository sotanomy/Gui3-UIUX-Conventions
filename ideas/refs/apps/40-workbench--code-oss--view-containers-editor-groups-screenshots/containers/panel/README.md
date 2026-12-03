# Code-OSS · Panel

**Card** `code-oss/panel` · Wave 1 · [Card Issue #37](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/37) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `PanelPart`, workbench part `Parts.PANEL_PART` = `workbench.parts.panel` |
| Parent container | The workbench grid built by `Layout` in `src/vs/workbench/browser/layout.ts`, placed at `bottom` by default and movable to `top`, `left` or `right` relative to the editor area (with `center`, `left`, `right` or `justify` alignment when horizontal). |
| Child content | One active view container at a time from `ViewContainerLocation.Panel`, registered through `Extensions.Panels` (such as Problems, Output, Debug Console, Terminal or Ports). Its title bar always shows a horizontal composite bar (`CompositeBarPosition.TITLE`, labels optional via `workbench.panel.showLabels`). |
| Aliases | Panel (product UI), bottom panel. Context keys `activePanel`, `panelFocus`, `panelVisible`, `panelMaximized`, `panelPosition`, `panelAlignment`. Commands `workbench.action.togglePanel`, `workbench.action.focusPanel`, `workbench.action.closePanel`. |
| Nearest excluded surfaces | Hosted child views such as Terminal input and Problems rows, and the Primary and Secondary Side Bars (`code-oss/primary-sidebar`, `code-oss/secondary-sidebar`), which share `AbstractPaneCompositePart` with their own locations, context keys and storage keys. |

`PanelPart` stores its active container under `workbench.panelpart.activepanelid`, binds `ActivePanelContext` and `PanelFocusContext`, and registers for `ViewContainerLocation.Panel` with `Extensions.Panels` and `MenuId.PanelTitle`. [Constructor binding](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/panel/panelPart.ts#L68-L112) · [Composite bar options](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/panel/panelPart.ts#L136-L164) · [Context keys](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/common/contextkeys.ts#L186-L192) · [Part identities](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/layout/browser/layoutService.ts#L21-L32)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Toggle with Ctrl/Cmd+J or `Focus into Panel` | Hidden ↔ visible. Showing with no active panel reopens the last active panel container if it still has views, otherwise the first panel container with views, and applies `workbench.panel.opensMaximized`. Hiding while maximized unmaximizes first so `setEditorHidden` does not force the panel visible again. | Hiding hides the active composite and focuses `editorGroupService.mainPart.activeGroup` (except on iOS or when the auxiliary bar is maximized). `Focus into Panel` shows the part if hidden and calls `panel?.focus()`. | [Toggle and Focus actions L30-L126](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/panel/panelActions.ts#L30-L126) · [`setPanelHidden` L2087-L2167](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2087-L2167) |
| Drag or double-click the sash | Declares `minimumWidth = 300`, `minimumHeight = 77` and unbounded maxima, and inherits `AbstractPaneCompositePart.snap` (snaps closed when visible; drags open from hidden only when visible panel containers exist). Sash reset requests `preferredHeight` = 40 % of `mainContainerDimension.height` or `preferredWidth` = `Math.max(width, 300)`. Non-floating `right` and `top` positions subtract 1 px for the border in `layout()`. | Not changed by sash drag or reset. | [Dimensions and preferred sizes L40-L64](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/panel/panelPart.ts#L40-L64) · [`layout` L196-L211](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/panel/panelPart.ts#L196-L211) · [`AbstractPaneCompositePart.snap` L113-L117](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/paneCompositePart.ts#L113-L117) |
| Maximize panel | Supported when horizontal alignment is `center` or when docked `left`/`right`. Records the current non-maximized height (or width) and hides `Parts.EDITOR_PART` while leaving visible sidebars open; unmaximizing restores the editor and resizes the panel back to the saved dimension. | Not explicitly moved by `toggleMaximizedPanel` itself. | [`isPanelMaximized` & `toggleMaximizedPanel` L2246-L2277](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2246-L2277) |
| Move position or change alignment | Moves `panelPartView` to `bottom`, `top`, `left` or `right` of `editorPartView`, saving the orthogonal non-maximized dimension and restoring sidebar and auxiliary-bar sizes. Setting non-`center` alignment forces `Position.BOTTOM` if vertical and exits maximization if active. | If `Parts.PANEL_PART` had focus before `setPanelPosition`, focus is restored to `Parts.PANEL_PART` after the move. | [`setPanelAlignment` L2060-L2085](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2060-L2085) · [`setPanelPosition` L2415-L2496](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2415-L2496) |

## Evidence

`PanelPart` constructor binding, `src/vs/workbench/browser/parts/panel/panelPart.ts`, lines 86–98 at `07f806f`:

```ts
super(
	Parts.PANEL_PART,
	{ hasTitle: true, trailingSeparator: true },
	PanelPart.activePanelSettingsKey,
	ActivePanelContext.bindTo(contextKeyService),
	PanelFocusContext.bindTo(contextKeyService),
	'panel',
	'panel',
	undefined,
	PANEL_TITLE_BORDER,
	ViewContainerLocation.Panel,
	Extensions.Panels,
	MenuId.PanelTitle,
```

Source excerpt (outer indentation removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/panel/panelPart.ts#L86-L98) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run, so no rendered height or width, focused DOM element, panel tab strip overflow or screenshot was recorded. Default registered panel views and extension-contributed panels depend on startup contributions and were not enumerated at runtime. A runtime follow-up should toggle the panel with Ctrl/Cmd+J, run `Focus into Panel`, drag below 77 px to confirm snap-to-hide, maximize and restore in `center` vs `justify` alignment, and capture a screenshot named under the master catalog convention.

## Interpretation

**GUI3 takeaway.** A multi-edge utility panel can share the same single-active-composite host as vertical sidebars while adding orthogonal minimum/preferred dimensions, edge repositioning, alignment-gated editor-area maximization, and automatic focus handoff back to the active editor group on hide.

**Candidate family.** Collapsible multi-edge dock hosting one switchable view container with title-strip tabs and editor-replacing maximize. Peers in this wave: Code-OSS Primary and Secondary Side Bars (same `AbstractPaneCompositePart` base), Zed workspace docks (bottom/side), Perfetto selection drawer, and Eclipse Theia bottom/side shell panels.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#37](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/37) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/panel/README.md` |
| Claim | Slot 02 · session `s02-panel-8f4d91` · [board commit `38af438`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/38af438093f8ad8d5e58fe09a6324a781a2a4029) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0023/outputs/02.md). |
| Curator receipt | Pending Slot 01 review. |
