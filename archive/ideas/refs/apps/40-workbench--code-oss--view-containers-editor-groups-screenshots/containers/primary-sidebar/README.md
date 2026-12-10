# Code-OSS · Primary Side Bar

**Card** `code-oss/primary-sidebar` · Wave 1 · [Card Issue #36](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/36) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `SidebarPart`, workbench part `Parts.SIDEBAR_PART` = `workbench.parts.sidebar` |
| Parent container | The workbench grid built by `Layout` in `src/vs/workbench/browser/layout.ts`. The part sits beside the editor area and is one leaf of that grid. |
| Child content | One active view container (a "viewlet") at a time from `ViewContainerLocation.Sidebar`, for example Explorer, Search or Source Control. Each viewlet's `ViewPaneContainer` stacks its own view panes. |
| Aliases | Primary Side Bar (product UI), side bar, viewlet host. Context keys `sideBarFocus` and `activeViewlet`. |
| Nearest excluded surfaces | The Activity Bar switcher that picks the viewlet (`ActivitybarPart`, created by this part but owned separately), individual Explorer rows and tree items, and the Secondary Side Bar (`code-oss/secondary-sidebar`). |

The constructor passes `Parts.SIDEBAR_PART`, binds `ActiveViewletContext` and `SidebarFocusContext`, and registers this part for `ViewContainerLocation.Sidebar` with `Extensions.Viewlets`. [Constructor binding](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L92-L104) · [Part identities](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/layout/browser/layoutService.ts#L21-L32) · [Context keys](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/common/contextkeys.ts#L136-L137)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Drag the sidebar sash | Width changes freely above 170 px. The part declares `minimumWidth = 170`, unbounded maximum and `snap = true`, so dragging past the minimum snaps the part hidden instead of shrinking further. | Not changed by the drag itself. | [sidebarPart.ts L48-L52](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L48-L52) · [`IView.snap`](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/base/browser/ui/splitview/splitview.ts#L78-L84) |
| Double-click the sash | The grid resets that leaf to its `preferredWidth`. The sidebar asks the active viewlet for `getOptimalWidth()` and returns at least 300 px. With no active viewlet or no numeric width it returns `undefined`, and the grid tries the neighbour, then distributes sizes evenly. A reset is skipped while an adjacent snapping view is hidden. | Not changed. | [preferredWidth L56-L69](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L56-L69) · [`Grid.onDidSashReset` L714-L745](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/base/browser/ui/grid/grid.ts#L714-L745) · [sash `dblclick` L451](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/base/browser/ui/sash/sash.ts#L451) · [SplitView reset guard L1186-L1201](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/base/browser/ui/splitview/splitview.ts#L1186-L1201) |
| Hide the sidebar | The grid leaf becomes invisible and the active viewlet is hidden. | Focus moves to the panel or editor unless the auxiliary bar is maximized. | [`setSideBarHidden` L1948-L1972](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1948-L1972) |
| Reopen the sidebar | With no active viewlet, the layout reopens the last active sidebar container id. | The reopened container's own focus handling applies; not traced here. | [layout.ts L1974-L1980](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1974-L1980) |
| Layout while hidden | `SidebarPart.layout` returns early when the part is not visible. | — | [sidebarPart.ts L186-L192](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L186-L192) |

The optimal width the sidebar receives already includes a 16 px margin added by `ViewPaneContainer.getOptimalWidth`, which takes the widest of its panes. [viewPaneContainer.ts L658-L662](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/views/viewPaneContainer.ts#L658-L662)

## Evidence

`SidebarPart.preferredWidth`, `src/vs/workbench/browser/parts/sidebar/sidebarPart.ts`, lines 56–69 at `07f806f`:

```ts
get preferredWidth(): number | undefined {
	const viewlet = this.getActivePaneComposite();
	if (!viewlet) {
		return undefined;
	}
	const width = viewlet.getOptimalWidth();
	if (typeof width !== 'number') {
		return undefined;
	}
	return Math.max(width, 300);
}
```

Source excerpt (blank lines removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L56-L69) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run, so no rendered width, sash position, focused element or screenshot was recorded. Explorer's actual optimal width depends on its tree contents and was not computed. A runtime follow-up should open Explorer, drag the sash below 170 px to confirm the snap, double-click the sash and record the resulting width and `document.activeElement` before and after hide and reopen, with a screenshot named under the master catalog convention.

## Interpretation

**GUI3 takeaway.** A side dock should own its size policy—hard minimum, snap-to-hide below it, and a content-derived "reset" width with a floor—while delegating which content it shows to a separate switcher and how that content lays out to the hosted container.

**Candidate family.** Collapsible edge dock hosting one switchable view container. Likely peers in this wave: Code-OSS Secondary Side Bar and Panel (same `AbstractPaneCompositePart` base), Zed workspace docks, and the Theia application shell side areas.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#36](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/36) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/primary-sidebar/README.md` |
| Claim | Slot 02 · session `s02-primary-sidebar-3a3a6a` · [board commit `6703f52`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/6703f52c3c01da5929c0cf26849cc958dfb3b98b) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0023/outputs/02.md). |
| Curator receipt | Pending Slot 01 review. |
