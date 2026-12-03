# Code-OSS · Editor groups

**Card** `code-oss/editor-groups` · Wave 1 · [Card Issue #38](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/38) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `EditorPart` (main-window subclass `MainEditorPart`), workbench part `Parts.EDITOR_PART` = `workbench.parts.editor` |
| Parent container | The workbench grid built by `Layout` in `src/vs/workbench/browser/layout.ts` (wrapped internally by `CenteredViewLayout` when centered editor layout is active). Auxiliary editor windows instantiate separate `EditorPart` hosts under `IEditorPartsView`. |
| Child content | One `SerializableGrid<IEditorGroupView>` (`this.gridWidget`) holding at least one `IEditorGroupView` leaf arranged in 1D or nested 2D splits (`UP`, `DOWN`, `LEFT`, `RIGHT`), persisted with `activeGroup` and `mostRecentActiveGroups`. |
| Aliases | Editor groups, editor grid, editor area. Context keys `editorAreaFocus`, `multipleEditorGroups`, `editorPartMultipleEditorGroups`, `editorPartMaximizedEditorGroup`, `groupEditorsCount`, `activeEditorGroupIndex`, `activeEditorGroupEmpty`, `activeEditorGroupLocked`. Commands `workbench.action.splitEditor`, `workbench.action.splitEditorUp` / `Down` / `Left` / `Right`, `workbench.action.toggleMaximizeEditorGroup`. |
| Nearest excluded surfaces | Tab bars, editor panes, text buffers and intra-group side-by-side splits (`splitEditorInGroup`) inside each `EditorGroupView`; auxiliary/modal editor windows outside a single `EditorPart` grid; and neighboring docks (`code-oss/primary-sidebar`, `code-oss/secondary-sidebar`, `code-oss/panel`). |

`MainEditorPart` binds `EditorPart` to `Parts.EDITOR_PART` (`hasTitle: false`), scopes an `IContextKeyService` to its `.content` element, and initializes `SerializableGrid` from workspace state or a single root group. [`MainEditorPart` L1665-L1679](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L1665-L1679) · [Constructor and grid init L169-L196, L1286-L1308](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L169-L196) · [Context keys L98-L125](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/common/contextkeys.ts#L98-L125) · [Part identities L21-L32](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/layout/browser/layoutService.ts#L21-L32)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Add a group directionally (`EditorPart.addGroup`) | Inserts a new `IEditorGroupView` adjacent to `locationView` in `UP`, `DOWN`, `LEFT` or `RIGHT` using `workbench.editor.splitSizing` (`Distribute`, `Split` or `Auto`). If > 1 group existed and `locationView` was expanded, expands `newGroupView`. Cross-part calls delegate to `locationView.groupsView`. | Before mutating the grid, `shouldRestoreFocus(locationView.element)` checks whether `activeElement` is `<body>` or inside `locationView.element`. Only then does `addGroup` call `locationView.focus()` afterward so DOM reparenting in `SerializableGrid` does not drop focus to `<body>`, while leaving sidebar/panel focus untouched when false. | [`shouldRestoreFocus` & `addGroup` L594-L678](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L594-L678) |
| Run `Split Editor` (Ctrl/Cmd+\ or directional split) | Calls `addGroup(group, direction)` for the first resolved source group and copies each non-`Singleton` editor into `newGroup`. | After `addGroup`'s source-group safeguard, `splitEditor` explicitly calls `newGroup.focus()`, activating and focusing the newly split group. | [`SplitEditorAction` L60-L95](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorActions.ts#L60-L95) · [`splitEditor` L749-L783](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorCommands.ts#L749-L783) |
| Maximize, expand or activate a group | With ≥ 2 groups, `MAXIMIZE` hides sibling groups in `gridWidget` and `EVEN` redistributes sizes. Activating a group when another is maximized unmaximizes first, and auto-expands the target if it sits at `minimumWidth` or `minimumHeight`. | `MAXIMIZE` focuses the target group; `unmaximizeGroup` refocuses `_activeGroup`; `doSetGroupActive` updates `mostRecentActiveGroups` (MRU). | [`arrangeGroups` & `unmaximizeGroup` L445-L492](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L445-L492) · [`doSetGroupActive` & `doRestoreGroup` L743-L789](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L743-L789) |
| Remove a group or apply a preset layout | Cannot remove the last root group (`count === 1`). Non-empty removal merges editors into the next MRU group; empty removal deletes the leaf from `gridWidget`. `applyLayout` merges excess groups into the last kept group and rebuilds the serialized grid. | Empty-group removal activates `mostRecentlyActiveGroups[1]` if needed and focuses `_activeGroup` when `!preserveFocus && shouldRestoreFocus(this.container)`. `applyLayout` likewise conditionally refocuses `_activeGroup`. | [`applyLayout` L517-L565](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L517-L565) · [`removeGroup` L822-L883](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L822-L883) |

## Evidence

`EditorPart.addGroup` same-grid branch, `src/vs/workbench/browser/parts/editor/editorPart.ts`, lines 626–658 at `07f806f`:

```ts
const restoreFocus = this.shouldRestoreFocus(locationView.element);
const shouldExpand = this.groupViews.size > 1 && this.isGroupExpanded(locationView);
newGroupView = this.doCreateGroupView(groupToCopy);
this.gridWidget.addView(
	newGroupView,
	this.getSplitSizingStyle(),
	locationView,
	this.toGridViewDirection(direction),
);
this.updateContainer();
this._onDidAddGroup.fire(newGroupView);
this.notifyGroupIndexChange();
if (shouldExpand) {
	this.arrangeGroups(GroupsArrangement.EXPAND, newGroupView);
}
if (restoreFocus) {
	locationView.focus();
}
```

Source excerpt (comments, blank lines and outer indentation removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorPart.ts#L626-L658) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run, so no DOM reparenting trace, rendered split widths under `distribute` vs `split`, minimum group pixel dimensions or screenshot was recorded. Drag-to-edge split drop targets and auxiliary window group moves were not traced here. A runtime follow-up should split an active editor right and down, invoke `addGroup` while focus sits in Explorer vs in the source editor to observe `document.activeElement`, close the split back to one root group, and capture a screenshot named under the master catalog convention.

## Interpretation

**GUI3 takeaway.** Separate low-level grid mutation—which snapshots whether focus was inside the source leaf and restores it after DOM reparenting without stealing focus from outside docks—from user split commands that copy content and intentionally move focus to the new pane.

**Candidate family.** Recursive 2D split-pane workspace grid with MRU active-leaf tracking, last-leaf retention and reparent-safe focus restoration. Peers in this wave: Eclipse Theia `ApplicationShell` main `DockPanel` (`eclipse-theia/application-shell-dock`) and Zed center `PaneGroup` splits (adjacent to `zed/docks`).

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#38](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/38) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/editor-groups/README.md` |
| Claim | Slot 02 · session `s02-editor-groups-c41e72` · [board commit `59f1ba1`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/59f1ba18a6be2bd8b82ba1706a96f4c06c847d6e) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0023/outputs/02.md). |
| Curator receipt | Pending Slot 01 review. |
