# Code-OSS · Secondary Side Bar

**Card** `code-oss/secondary-sidebar` · Wave 1 · [Card Issue #39](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/39) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `AuxiliaryBarPart`, workbench part `Parts.AUXILIARYBAR_PART` = `workbench.parts.auxiliarybar` |
| Parent container | The workbench grid built by `Layout` in `src/vs/workbench/browser/layout.ts`, on the side of the editor opposite the primary sidebar. |
| Child content | One active view container at a time from `ViewContainerLocation.AuxiliaryBar`, registered through `Extensions.Auxiliary`. The title area carries its own composite bar of container tabs (labels optional via `workbench.secondarySideBar.showLabels`). |
| Aliases | Secondary Side Bar (product UI), auxiliary bar. Context keys `activeAuxiliary`, `auxiliaryBarFocus`, `auxiliaryBarVisible`, `auxiliaryBarMaximized`. Command `workbench.action.toggleAuxiliaryBar`. |
| Nearest excluded surfaces | Each hosted view (for example a chat or outline view), and the primary sidebar (`code-oss/primary-sidebar`), which shares the base class and sizing numbers but has its own location, context keys and storage key. |

The constructor passes `Parts.AUXILIARYBAR_PART`, its own storage key `workbench.auxiliarybar.activepanelid`, binds `ActiveAuxiliaryContext` and `AuxiliaryBarFocusContext`, and registers for `ViewContainerLocation.AuxiliaryBar`. [Constructor binding](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L100-L117) · [Storage keys](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L48-L51) · [Context keys](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/common/contextkeys.ts#L175-L179) · [Part identities](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/layout/browser/layoutService.ts#L21-L32)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Toggle with Ctrl/Cmd+Alt+B or the layout control | Hidden ↔ visible. Showing with no active container reopens the last active auxiliary container, falling back to the first auxiliary container that has views. | Hiding hides the active container and moves focus to the panel or editor. | [Toggle action](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarActions.ts#L29-L53) · [`setAuxiliaryBarHidden` L2290-L2329](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2290-L2329) |
| Drag the sash | Minimum 170 px, unbounded maximum ("Use the side bar dimensions"). Unlike `SidebarPart`, which always snaps, the auxiliary bar inherits the base rule: it can snap closed when visible, but can be dragged open from hidden only when it has visible view containers. | Not changed. | [Dimensions L53-L57](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L53-L57) · [`AbstractPaneCompositePart.snap` L113-L117](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/paneCompositePart.ts#L113-L117) |
| Double-click the sash | Resets to `preferredWidth`: the active container's optimal width with a 300 px floor, the same rule as the primary sidebar. A `preferredHeight` of 40 % of the main container height is also declared. | Not changed. | [preferredHeight/Width L59-L78](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L59-L78) |
| Maximize | Records which of sidebar, editor, panel and auxiliary bar were visible and the current auxiliary width, then hides the sidebar, panel and editor. Un-maximizing restores editor, panel and sidebar in that order and resizes back to the recorded width. Hiding the bar while maximized first leaves the maximized state. | Focus is placed on the auxiliary bar after either transition. | [`setAuxiliaryBarMaximized` L2179-L2243](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2179-L2243) |

## Evidence

`AuxiliaryBarPart` constructor arguments, `src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts`, lines 108–116 at `07f806f`:

```ts
AuxiliaryBarPart.activeViewSettingsKey,
ActiveAuxiliaryContext.bindTo(contextKeyService),
AuxiliaryBarFocusContext.bindTo(contextKeyService),
'auxiliarybar',
'auxiliarybar',
undefined,
SIDE_BAR_TITLE_BORDER,
ViewContainerLocation.AuxiliaryBar,
Extensions.Auxiliary,
```

Source excerpt (indentation removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L108-L116) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run, so no rendered width, focused element, keyboard shortcut result or screenshot was recorded. Which containers ship in the auxiliary bar by default depends on product configuration and contributed extensions and was not checked. A runtime follow-up should toggle the bar with Ctrl/Cmd+Alt+B, record `document.activeElement` after hide and show, maximize and restore it while noting the sidebar, panel and editor visibility and the restored width, and capture a screenshot named under the master catalog convention.

## Interpretation

**GUI3 takeaway.** A second side dock can reuse the primary dock's host and size policy while keeping its own location, context keys, persisted active container and maximize-with-restore state, so commands and focus rules target it independently.

**Candidate family.** Collapsible edge dock hosting one switchable view container, with a maximize variant that hides sibling regions and restores their prior visibility and size. Peers in this wave: Code-OSS Primary Side Bar and Panel (same `AbstractPaneCompositePart` base), Zed workspace docks and the Theia application shell side areas.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#39](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/39) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/secondary-sidebar/README.md` |
| Claim | Slot 02 · session `s02-secondary-sidebar-27e618` · [board commit `194f81c`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/194f81c6288432dbd79cb4619d025976db9de9c7) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0023/outputs/02.md). |
| Curator receipt | Pending Slot 01 review. |
