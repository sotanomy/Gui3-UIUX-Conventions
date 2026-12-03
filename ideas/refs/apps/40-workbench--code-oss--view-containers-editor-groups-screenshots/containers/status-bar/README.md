# Code-OSS · Status Bar

**Card** `code-oss/status-bar` · Wave 2 · [Card Issue #79](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/79) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `StatusbarPart`, workbench part `Parts.STATUSBAR_PART` = `workbench.parts.statusbar`, with `MainStatusbarPart` for the main window and `AuxiliaryStatusbarPart` for each auxiliary window. Its entry order and hidden set live in `StatusbarViewModel`. |
| Parent container | The bottom row of the workbench grid built by `Layout`. Auxiliary windows place their own status bar part. |
| Child content | Contributed entries in two groups, `.left-items` and `.right-items`. Each entry is a `StatusbarEntryItem` with a label, an optional command and a hover. Entries are ordered by numeric priority (higher toward the left) or placed beside another entry by ID. |
| Aliases | Status Bar (product UI). Context key `statusBarFocused` ([L144](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/common/contextkeys.ts#L144)). Commands `workbench.action.focusStatusBar`, `workbench.action.toggleStatusbarVisibility` (setting `workbench.statusBar.visible`), and `workbench.statusBar.focusNext`, `focusPrevious`, `focusFirst`, `focusLast` and `clearFocus`. Hidden entry IDs are stored per profile under `workbench.statusbar.hidden`. |
| Nearest excluded surfaces | What each entry's command opens (quick picks, the problems view, language and encoding pickers) and its hover content. The Panel above the status bar (`code-oss/panel`) and the window title bar (`code-oss/title-bar`) are separate cards. |

The part has a fixed height of 22 px, plus 6 px (4 px in compact density) of bottom padding for the main status bar under the floating-panels experiment. Its width is unbounded. Entries added before the part has a DOM element are queued and added once it is created. An entry marked `showInAllWindows` is added to every window's status bar. Otherwise it goes only to the main window. [Height and constraints L122-L147](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L122-L147) · [`addEntry` and pending entries L280-L299](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L280-L299) · [`createInitialStatusbarEntries` L485-L497](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L485-L497) · [All-window entries L916-L935](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L916-L935)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| An extension or workbench feature adds an entry | The model inserts the entry and re-sorts. Numeric priorities sort higher values toward the left within each group, with ties broken by a secondary priority (by default a hash of the ID) and then by insertion order. Left entries come before right entries. An entry with a location is placed to the left or right of the entry it names. The right group is appended in reverse because its container uses `flex: row-reverse`, so the visual order matches the model order. | Not moved. | [`appendStatusbarEntries` L499-L539](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L499-L539) · [`sort` L254-L374](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarModel.ts#L254-L374) |
| Run `Focus Status Bar` | The layout routes to the status bar part of that window, which focuses its container. | If an entry was focused before and is still visible, its label is focused again after a 0 ms timeout. Otherwise the container (`tabIndex = 0`) keeps focus. | [`focusPart` route L1325-L1327](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1325-L1327) · [`focus` L450-L456](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L450-L456) · [`lastFocusedEntry` L33-L36](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarModel.ts#L33-L36) · [Focus action L127-L144](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarActions.ts#L127-L144) |
| Press Left/Up, Right/Down, Home or End while the status bar has focus | No layout change. | Focus moves to the previous or next visible entry in model order across both groups, skipping hidden entries. From the container, Right starts at the first entry and Left at the last. Home and End first focus the container and then step to the first or last visible entry. The entry reached becomes the last focused entry. Entry labels have `tabIndex = -1`, so Tab does not walk the entries. | [Keybindings L63-L109](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarActions.ts#L63-L109) · [`focusEntry` L162-L208](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarModel.ts#L162-L208) · [Entry label role and tab index L71-L72](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarItem.ts#L71-L72) |
| Press Escape while the status bar has focus | No layout change. | With an entry focused, focus returns to the status bar container. With only the container focused, focus moves to the active editor. | [`clearFocus` L111-L125](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarActions.ts#L111-L125) |
| Right-click the status bar | The menu offers Hide Status Bar and one visibility toggle per entry ID. Over an entry it adds Manage Extension (for extension entries) and Hide for that entry. Hidden IDs persist per profile, and focus navigation skips them. | The command behind an entry is not run by the menu. Click, tap, Space or Enter on a focused entry runs the entry's own command. | [Context menu L658-L717](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L658-L717) · [Hidden state L47-L60](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarModel.ts#L47-L60) · [Entry command wiring L167-L181](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarItem.ts#L167-L181) |

## Evidence

`StatusbarPart.focus` and the start of `createContentArea`, `src/vs/workbench/browser/parts/statusbar/statusbarPart.ts`, lines 450–472 at `07f806f`:

```ts
focus(preserveEntryFocus = true): void {
	this.getContainer()?.focus();
	const lastFocusedEntry = this.viewModel.lastFocusedEntry;
	if (preserveEntryFocus && lastFocusedEntry) {
		setTimeout(() => lastFocusedEntry.labelContainer.focus(), 0); // Need a timeout, for some reason without it the inner label container will not get focused
	}
}

protected override createContentArea(parent: HTMLElement): HTMLElement {
	this.element = parent;

	// Track focus within container
	const scopedContextKeyService = this._register(this.contextKeyService.createScoped(this.element));
	StatusBarFocused.bindTo(scopedContextKeyService).set(true);

	// Left items container
	this.leftItemsContainer = $('.left-items.items-container');
	this.element.appendChild(this.leftItemsContainer);
	this.element.tabIndex = 0;

	// Right items container
	this.rightItemsContainer = $('.right-items.items-container');
	this.element.appendChild(this.rightItemsContainer);
```

Source excerpt (outer indentation removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarPart.ts#L450-L472) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

The part owns the two groups, the order and the keyboard path between entries. Each entry owns its command, and the part neither runs nor inspects it. The context key is bound on a scoped service for the part's element, so the arrow, Home, End and Escape keybindings apply only while focus is inside the status bar.

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run, so no rendered entry order, overflow or compact-entry grouping, focus outline or screenshot was recorded. The set of built-in and extension entries depends on startup contributions and was not enumerated. Compact entries and background-color neighbors were not traced. Whether the label's own key handler lets Left and Right reach the keybindings was not checked. A runtime follow-up should run `Focus Status Bar` with and without a previously focused entry, walk the entries with arrows, Home and End, hide an entry from the context menu and confirm that navigation skips it, press Escape twice, and capture the bar under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A status strip can hold contributed entries in two priority-sorted groups with one keyboard path across both, and it can return to the last entry the user reached. Each entry keeps its own command.

**Candidate family.** Single-row, fixed-height status strip with left and right contribution groups, roving focus and per-entry hiding. Peers: the Code-OSS Activity Bar's global icons (`code-oss/activity-bar`) and status or info bars in other workbench apps.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#79](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/79) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/status-bar/README.md` |
| Claim | Slot 02 · session `c14dde950395451694c99c01b7b7a501` · [queue commit `d8a0c5c`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/d8a0c5c6faef03033d0e5cbca167c27e2329a82a) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
