# Code-OSS · Title Bar

**Card** `code-oss/title-bar` · Wave 2 · [Card Issue #82](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/82) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `BrowserTitlebarPart`, workbench part `Parts.TITLEBAR_PART` = `workbench.parts.titlebar`, with `MainBrowserTitlebarPart` and `AuxiliaryBrowserTitlebarPart` subclasses managed by `BrowserTitleService`. |
| Parent container | The top row of the workbench grid in the main window, or the top of an auxiliary window. With a native title bar, the OS draws the title and the part's custom content is reduced. |
| Child content | A `.titlebar-container` with three zones and a full-size drag region behind them. **Left**: the app icon (Windows and Linux with a custom title bar) and the custom menu bar when installed. **Center**: the window title text or the command center. **Right**: the center-adjacent toolbar, the update toolbar, the action toolbar (layout controls, activity actions, editor actions) and the window controls container. On macOS the window controls go to the left unless the locale is right-to-left. |
| Aliases | Title Bar (product UI). Settings `window.titleBarStyle`, `window.menuBarVisibility`, `window.commandCenter` and `window.controlsStyle` (Windows and Linux desktop with a custom title bar only). [Window controls style L366-L374](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/platform/window/common/window.ts#L366-L374) Command `workbench.action.focusTitleBar` (Focus Title Bar). Menus `TitleBarContext`, `TitleBarTitleContext`, `TitleBar`, `TitleBarAdjacentCenter`, `TitleBarUpdate`. |
| Nearest excluded surfaces | What the child controls do: menu contents and menu command execution in `CustomMenubarControl`, quick open and search in `CommandCenterControl`, and the actions in each toolbar. The window title text is computed by `WindowTitle`. The Activity Bar's compact menu button (`code-oss/activity-bar`) is a separate host. |

The part has a fixed height: 35 px (`DEFAULT_CUSTOM_TITLEBAR_HEIGHT`) when the command center is visible or, on the web, Window Controls Overlay is on, otherwise 30 px, divided by the zoom factor when the bar counters zoom. Its width is unbounded. [Height L227-L244](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L227-L244) · [`DEFAULT_CUSTOM_TITLEBAR_HEIGHT` L380](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/platform/window/common/window.ts#L380) · [`createContentArea` L465-L609](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L465-L609)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Drag the window by an empty part of the bar | The drag region is prepended to the container, spans its full width and height and is marked `-webkit-app-region: drag`. Interactive children such as the command center opt out with `no-drag`. | Not changed. | [Drag region L480-L481](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L480-L481) · [Drag region style L56-L65](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/media/titlebarpart.css#L56-L65) · [Command center `no-drag` L140-L144](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/media/titlebarpart.css#L140-L144) |
| Window resizes, or the title text or command center changes | With a center (`has-center`: the command center or non-empty title text), the zones take about 20 %, 60 % and 20 % of the width. Without one, the center is hidden and the left zone takes the free space. When the bar overflows, the center-adjacent toolbar and then the update toolbar are marked `overflowing`, so the window controls stay on screen. | Not changed. | [Zone styles L67-L112](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/media/titlebarpart.css#L67-L112) · [`layout`, overflow and `updateLayout` L935-L982](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L935-L982) |
| Change `window.menuBarVisibility` | Outside macOS desktop, with a custom menu and not in an auxiliary window, `compact` uninstalls the custom menu bar and other values install it in the left zone with `role="menubar"`. Menu bar visibility changes relayout the bar on web, Windows and Linux and fire an event to listeners. | Not changed by installing. | [`onConfigurationChanged` L369-L401](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L369-L401) · [Install, uninstall and visibility L421-L455](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L421-L455) · [`currentMenubarVisibility` and `isCommandCenterVisible` L887-L901](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L887-L901) |
| Change `window.commandCenter` or enter compact mode | The title is recreated. Plain text that follows `WindowTitle` changes replaces a command center, or the reverse. The height constraint changes between 30 and 35 px, and the part signals the grid. With a native title bar, the text title is cleared because the OS shows it. | Not changed. | [`recreateTitle` and `updateOptions` L403-L419](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L403-L419) · [`createTitle` L611-L637](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L611-L637) |
| Run `Focus Title Bar`, or right-click the bar | Focus Title Bar is available while the title bar is visible and acts on the title bar of the active window. Right-clicking opens `TitleBarContext`. On macOS, right-clicking or Cmd+clicking the title opens `TitleBarTitleContext`. | With a custom menu bar, focus toggles into the menu bar. Otherwise the first element with a non-negative `tabindex` in the bar is focused. | [Focus command L118-L135](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L118-L135) · [`focus` L984-L991](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L984-L991) · [Context menus L576-L604](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L576-L604) |

## Evidence

`BrowserTitlebarPart.createContentArea`, `src/vs/workbench/browser/parts/titlebar/titlebarPart.ts`, lines 465–495 at `07f806f`:

```ts
protected override createContentArea(parent: HTMLElement): HTMLElement {
	this.element = parent;
	this.rootContainer = append(parent, $('.titlebar-container'));
	// Measure in the render phase so DOM reads do not force layout during startup.
	this.titleBarToolBarOverflowScheduler = this._register(new AnimationFrameScheduler(this.rootContainer, () => this.updateTitleBarToolBarOverflow()));

	this.leftContent = append(this.rootContainer, $('.titlebar-left'));
	this.centerContent = append(this.rootContainer, $('.titlebar-center'));
	this.rightContent = append(this.rootContainer, $('.titlebar-right'));

	// App Icon (Windows, Linux)
	if ((isWindows || isLinux) && !hasNativeTitlebar(this.configurationService, this.titleBarStyle)) {
		this.appIcon = prepend(this.leftContent, $('a.window-appicon'));
	}

	// Draggable region that we can manipulate for #52522
	this.dragRegion = prepend(this.rootContainer, $('div.titlebar-drag-region'));

	// Menubar: install a custom menu bar depending on configuration
	if (
		!this.isAuxiliary &&
		!hasNativeMenu(this.configurationService, this.titleBarStyle) &&
		(!isMacintosh || isWeb) &&
		this.currentMenubarVisibility !== 'compact'
	) {
		this.installMenubar();
	}

	// Title
	this.title = append(this.centerContent, $('div.window-title'));
	this.createTitle();
```

Source excerpt (outer indentation removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L465-L495) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

The part creates the zones, the drag surface and the hosts for each child control. It hands the menu bar to `CustomMenubarControl`, the center to `WindowTitle` or `CommandCenterControl`, and each toolbar to a `MenuWorkbenchToolBar` for its menu ID. The menu bar's own `toggleFocus` handles keyboard entry. [`CustomMenubarControl.toggleFocus` L787-L789](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/menubarControl.ts#L787-L789)

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run on any platform, so no rendered zone widths, drag behavior, overflow, window control placement or screenshot was recorded. Behavior differs by platform (macOS, Windows, Linux, web) and by title bar style. Only the branches visible in this file were traced, and Window Controls Overlay geometry was not followed. A runtime follow-up should, on at least Windows or Linux and on macOS, drag the window by an empty part of the bar, switch `window.menuBarVisibility` between `classic` and `compact`, toggle the command center, narrow the window until the optional toolbars overflow, run Focus Title Bar, and capture the bar under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A window header can be one host with three flexible zones over a single drag surface. Interactive children opt out of dragging, optional toolbars give way first when space runs out, and the header delegates menus, title and commands to the controls it hosts.

**Candidate family.** Window header with left, center and right zones, a drag surface and hosted controls (menu bar, title or search, toolbars, window controls). Peers: the Code-OSS Status Bar as the matching bottom strip (`code-oss/status-bar`), and custom title bars in other desktop apps, which are candidates to compare.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#82](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/82) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/title-bar/README.md` |
| Claim | Slot 02 · session `6fe932e37a70426ba1fd873281d1592f` · [queue commit `e257d12`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/e257d125a028f78bcf3ed315bd5c7b8fbf116cfd) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
