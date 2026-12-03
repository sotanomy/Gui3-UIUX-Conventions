# Code-OSS · Activity Bar

**Card** `code-oss/activity-bar` · Wave 2 · [Card Issue #76](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/76) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `ActivitybarPart`, workbench part `Parts.ACTIVITYBAR_PART` = `workbench.parts.activitybar`. Its switcher is an `ActivityBarCompositeBar`, a subclass of `PaneCompositeBar`. |
| Parent container | The workbench grid built by `Layout` in `src/vs/workbench/browser/layout.ts`. `SidebarPart` constructs the activity bar for `ViewContainerLocation.Sidebar` and passes itself as the pane composite part. The grid places it at the outer edge beside the Primary Side Bar, on the left or right with the side bar. |
| Child content | One icon per pinned or active view container of the primary side bar (such as Explorer, Search or Extensions), with an overflow action. Below the icons, a global bar holds the Accounts and Manage activities. When the effective menu bar visibility is `compact` (no native menu), a menu bar button sits above the icons. [Global bar L55-L119](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/globalCompositeBar.ts#L55-L119) The selected container's views are not hosted here. |
| Aliases | Activity Bar (product UI), view switcher. Settings `workbench.activityBar.location` (`default`, `top`, `bottom`, `hidden`), `workbench.activityBar.compact`, `workbench.activityBar.autoHide`, `workbench.activityBar.iconClickBehavior`. Commands `workbench.action.focusActivityBar`, `workbench.action.toggleActivityBarVisibility`. Pinned state is stored under `workbench.activity.pinnedViewlets2`. |
| Nearest excluded surfaces | The Primary Side Bar (`code-oss/primary-sidebar`), which hosts the selected container's views and takes over the same switcher in its title area when the location is `top` or `bottom`. The title-area composite bars of the Secondary Side Bar and Panel, and the full title-bar menu, are also outside this card. |

`ActivitybarPart` is a title-less part with a fixed width. Its minimum and maximum widths are equal: 48 px by default and 36 px in compact mode, plus a gutter under the floating-panels experiment. Its height can shrink to 0. [Size constants L47-L71](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L47-L71) · [View constraints L99-L102](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L99-L102) · [Constructor L181-L201](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L181-L201) · [Created by `SidebarPart` L71](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L71) · [Grid placement on side bar move L2010-L2020](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2010-L2020)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Workbench starts with the activity bar visible | No switcher → switcher. `createContentArea` calls `show()` only when the layout reports the part visible. `show()` builds the composite bar once, creates it inside the content node and lays it out to the last known dimension. A later `show()` with a bar already present only handles focus. | `show()` without arguments leaves focus where it is. | [`createContentArea` L295-L306](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L295-L306) · [`show` L347-L364](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L347-L364) |
| Click a view container icon | When the side bar is hidden or shows another container, the clicked container opens in the Primary Side Bar and its icon becomes active. When that container is already showing, the default `toggle` behavior hides the Primary Side Bar. The `focus` value reopens the same container. Right clicks and a second activation within 300 ms are ignored. | Opening moves focus into the container unless the event asks to preserve focus. The active icon tracks the open container. | [`ViewContainerActivityAction.run` L796-L833](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/paneCompositeBar.ts#L796-L833) |
| Change Activity Bar Position (context menu or setting), Toggle Activity Bar Visibility, or auto-hide | The side bar calls `hide()`, which disposes the composite bar and clears the content node, then updates its own title composite bar. It calls `show()` again only when the location is `default`. For `top` and `bottom` the icons move into the side bar title, and pinned and visible IDs are read from that bar. With `hidden` no switcher exists. Unless the legacy `workbench.activityBar.visible` setting is present, the layout hides the grid view whenever the location is not `default`. Toggle switches between `hidden` and the last remembered visible position. | Not moved by the location change itself. | [`onDidChangeActivityBarLocation` L150-L165](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L150-L165) · [`hide` L366-L376](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L366-L376) · [`shouldShowCompositeBar` and `shouldShowActivityBar` L248-L275](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L248-L275) · [Container IDs follow the switcher L304-L314](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L304-L314) · [Toggle action L334-L348](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L334-L348) · [Hidden state L3207-L3214](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L3207-L3214) · [`setActivityBarHidden` L1893-L1897](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1893-L1897) |
| Run `Focus Activity Bar` | If the location is `hidden`, the remembered `top`, `bottom` or `default` position is restored first. With `top` or `bottom` the side bar title switcher receives focus. Otherwise a hidden grid part is made visible and `show(true)` creates the bar if needed. | `show(true)` calls `focus()`, which forwards to the composite bar. Selection is unchanged. | [`FocusActivityBarAction` L785-L800](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L785-L800) · [`focusPart` route L1322-L1324](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1322-L1324) · [`focusActivityBar` L316-L332](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L316-L332) · [`focus` L320-L322](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L320-L322) |
| Arrow keys inside the bar | No state change. | A Down or Right key event that reaches the view container list moves to the global Accounts and Manage icons. Up or Left moves to the compact menu bar when it exists. Up or Left on the global icons returns to the last visible container icon. Down or Right on the compact menu bar returns to the icons. | [Keyboard navigation L533-L567](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L533-L567) |
| Choose Activity Bar Size | Default ↔ Compact. The size submenu appears only at the `default` position. Changing `workbench.activityBar.compact` recreates the composite bar and tells the grid that the fixed width changed. | Not moved by the resize. | [Context menu L611-L636](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L611-L636) · [Compact setting L195-L201](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L195-L201) |

## Evidence

`ActivitybarPart.show` and `hide`, `src/vs/workbench/browser/parts/activitybar/activitybarPart.ts`, lines 347–376 at `07f806f`:

```ts
show(focus?: boolean): void {
	if (!this.content) {
		return;
	}

	if (!this.compositeBar.value) {
		this.compositeBar.value = this.createCompositeBar();
		this.compositeBar.value.create(this.content);

		if (this.dimension) {
			this.layout(this.dimension.width, this.dimension.height);
		}
	}

	if (focus) {
		this.focus();
	}
}

hide(): void {
	if (!this.compositeBar.value) {
		return;
	}

	this.compositeBar.clear();

	if (this.content) {
		clearNode(this.content);
	}
}
```

Source excerpt (outer indentation removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L347-L376) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

`hide()` disposes the switcher and empties its DOM node. It does not close the active view container. The open container belongs to `SidebarPart` and stays open while the switcher is rebuilt or moves into the side bar title.

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run, so no rendered width, icon order, overflow, focused DOM element or screenshot was recorded. The set of contributed view containers depends on startup contributions and was not enumerated. The floating-panels (Modern UI) experiment and the auto-hide count were read only as far as they change width and visibility. The 300 ms guard and the icon click behavior come from the shared `PaneCompositeBar` action. Whether the inner action bar handles arrow keys between icons before the activity bar listeners see them was not checked. A runtime follow-up should run `Focus Activity Bar` from the hidden location, click the active container icon under both `iconClickBehavior` values, switch the location to `top` and back, and capture the default and compact widths under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A view switcher can be a separate fixed-width rail that its host side bar creates and moves. Rebuilding or relocating the rail leaves the side bar's open view in place, and the rail's focus command can restore the rail before focusing it.

**Candidate family.** Edge rail or title strip that switches one side container while the container keeps its own content. Peers: the Code-OSS Primary Side Bar title composite bar (the same switcher at `top` or `bottom`), Code-OSS Secondary Side Bar and Panel title tabs, Zed dock buttons and Eclipse Theia's side bar tab bars.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#76](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/76) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/activity-bar/README.md` |
| Claim | Slot 02 · session `5ce983dc4d2e43cba7f182b05d18b083` · [queue commit `9f0249f`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/9f0249f7b34a3c7eb4b71fd214b2419738bb3fed) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
