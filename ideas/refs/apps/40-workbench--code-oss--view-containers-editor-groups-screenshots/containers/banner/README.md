# Code-OSS · Banner

**Card** `code-oss/banner` · Wave 2 · [Card Issue #85](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/85) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Code-OSS 1.140.0 at [`07f806f999227108933c2e30515b26eecc1fda74`](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) (`package.json` version `1.140.0`, commit date 2026-09-30) |
| Upstream name | `BannerPart`, workbench part `Parts.BANNER_PART` = `workbench.parts.banner`. It is also the eager singleton behind `IBannerService` (`show`, `hide`, `focus`, `focusNextAction`, `focusPreviousAction`). [`IBannerItem` and `IBannerService` L12-L35](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/banner/browser/bannerService.ts#L12-L35) · [`BANNER_PART` L23](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/layout/browser/layoutService.ts#L23) |
| Parent container | A full-width row of the workbench grid next to the title bar. It is below the title bar by default, and above it on the web when Window Controls Overlay is off. The row starts hidden. |
| Child content | One message at a time, in a flex row: an icon (a theme icon, an image from a URI, or the product icon when none is given), the message (plain text or rendered Markdown, one line with an ellipsis), zero or more action links, and a Close action. A `neutral` item uses the Side Bar colors with a bottom contrast border instead of the banner colors. |
| Aliases | Banner (product UI). Command `workbench.action.focusBanner` (Focus Banner, View category). Context key `bannerFocused`. Theme colors `banner.background`, `banner.foreground` and `banner.iconForeground`, described as "shown under the title bar of the window". [`BannerFocused` L159](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/common/contextkeys.ts#L159) · [Banner colors L277-L288](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/common/theme.ts#L277-L288) |
| Nearest excluded surfaces | Toast notifications, which `NotificationsToasts` appends as `.notifications-toasts` to the workbench's main container rather than to a grid row, and the notification center, which is created the same way. The callers that decide when a banner is wanted, such as Workspace Trust's Restricted Mode banner and the embedder's welcome banner. The title bar (`code-oss/title-bar`). |

The part is 26 px tall while it shows an item and 0 px otherwise, and its width is unbounded. Its visibility is grid visibility: hiding it removes the row, and the layout counts its height in the container's top offset, which also places the quick pick when the command center is hidden. [Size L42-L52](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L42-L52) · [Grid row L2682-L2695](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L2682-L2695) · [Order L1394-L1396](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1394-L1396) · [Top offset L257-L260](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L257-L260) · [Toast container L250-L258](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/notifications/notificationsToasts.ts#L250-L258) · [Notification hosts L365-L366](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/workbench.ts#L365-L366)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| A feature shows a banner item | The item is stored by ID. If an item with that ID exists, it is replaced and moves to the end. The part then shows the item with the highest `priority` (default 0). Among equal priorities the most recently shown one wins. If the winner is the same object already on screen, nothing is redrawn. Otherwise the row is rebuilt, and if it was hidden, the grid shows it again. | The new row is not focused. If focus was inside the banner before the rebuild, the banner element itself is focused afterwards. | [`hide`, `show` and `renderActiveItem` L170-L254](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L170-L254) · [`setVisibility` L141-L149](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L141-L149) · [`setBannerHidden` L1899-L1901](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1899-L1901) |
| A feature hides an item, or a second item is queued | Hiding deletes the item by ID and recomputes the winner, so a lower-priority or older item that was waiting replaces it. When the last item is removed, the row's `aria-label` is cleared and the part hides itself, which collapses the row to 0 px. | Hiding the last item resets the action index. Where focus goes when the row collapses was not traced. | [`renderActiveItem` no-item branch L199-L203](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L199-L203) · [Restricted Mode `show` and `hide` L432-L444](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/contrib/workspace/browser/workspace.contribution.ts#L432-L444) |
| Click Close | The item is hidden like any other hide, and then the item's `onClose` runs. The callers read here use it to remember the dismissal: Restricted Mode stores it per workspace, and the welcome banner stores it per profile. | As for a hide. | [`close` L97-L104](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L97-L104) · [Restricted Mode item L555-L592](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/contrib/workspace/browser/workspace.contribution.ts#L555-L592) · [Welcome banner L40-L48](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/contrib/welcomeBanner/browser/welcomeBanner.contribution.ts#L40-L48) |
| Run Focus Banner, then press arrow keys or Escape | Focus Banner asks the layout to focus the banner part, which focuses the part's container, the banner element. Inside the banner, Right or Down moves to the next action link and then to Close, wrapping to the first link. Left or Up moves back, and from the start goes to Close. Escape returns to the banner element. | The banner element has `tabIndex = 0`, and the links and Close are taken out of the Tab order, so the arrow keys move between them. The element's `aria-label` is the item's `ariaLabel` or its plain-text message, and is removed for a Markdown message without one. The icon and message are `aria-hidden`. | [Keybindings and Focus Banner L268-L326](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L268-L326) · [Focus methods L151-L168](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L151-L168) · [`focusActionLink` L106-L118](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L106-L118) · [`focusPart` default L1328-L1330](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/layout.ts#L1328-L1330) · [`createContentArea` L79-L95](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L79-L95) |
| The window narrows | The message stays on one line and is cut with an ellipsis. The action link container does not shrink. | Not changed. | [Message and actions style L39-L67](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/media/bannerpart.css#L39-L67) · [Neutral style L82-L92](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/media/bannerpart.css#L82-L92) |

## Evidence

`BannerPart` `hide`, `show` and the start of `renderActiveItem`, `src/vs/workbench/browser/parts/banner/bannerPart.ts`, lines 170–203 at `07f806f`:

```ts
hide(id: string): void {
	this.items.delete(id);
	this.renderActiveItem();
}

show(item: IBannerItem): void {
	this.items.delete(item.id);
	this.items.set(item.id, item);
	this.renderActiveItem();
}

private renderActiveItem(): void {
	let item: IBannerItem | undefined;
	for (const candidate of this.items.values()) {
		if (!item || (candidate.priority ?? 0) >= (item.priority ?? 0)) {
			item = candidate;
		}
	}
	if (item === this.item) {
		return;
	}

	const hadFocus = this.element.contains(this.element.ownerDocument.activeElement);
	this.itemDisposables.clear();
	clearNode(this.element);
	this.item = item;
	this.actionBar = undefined;
	this.messageActionsContainer = undefined;
	this.focusedActionIndex = -1;
	if (!item) {
		this.element.removeAttribute('aria-label');
		this.setVisibility(false);
		return;
	}
```

Source excerpt (outer indentation removed) © Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/banner/bannerPart.ts#L170-L203) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

The part keeps every requested item but renders only one. Re-inserting on `show` and comparing with `>=` makes the most recently shown item win a tie, as the `priority` comment in `IBannerItem` states. An empty map is the only path to hiding the row, so the region exists only while at least one item is wanted.

**Evidence limits.** This card is source inspection of one pinned revision. No Code-OSS build was run, so no rendered banner, Markdown message, wrapping, focus movement, screen reader output or screenshot was recorded. Only two callers were read, Restricted Mode and the welcome banner, and neither sets `priority`. Other callers were not searched. The grid's handling of a hidden row and where focus goes when a focused banner collapses were not followed. A runtime follow-up should open an untrusted folder to show the Restricted Mode banner, run Focus Banner and move through its links with the arrow keys, close it and reopen the folder to confirm the dismissal is remembered, compare the row's position on desktop and web, and capture each state under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A workbench-wide notice strip can be a single-slot host fed by a keyed queue. Callers add or remove their own item by ID, the host shows the highest-priority and then most recent item, and the strip collapses out of the layout when the queue is empty. Its actions sit outside the Tab order and are reached with the arrow keys from the strip itself.

**Candidate family.** Single-slot priority banner row with a keyed queue, separate from transient toasts. Peers: the Code-OSS notification toasts and notification center as the excluded transient host, and info bars or message bars in other desktop apps, which are candidates to compare.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#85](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/85) |
| Canonical path | `ideas/refs/apps/40-workbench--code-oss--view-containers-editor-groups-screenshots/containers/banner/README.md` |
| Claim | Slot 02 · session `5aa2f3dec971417bb60f75ad11152a4f` · [queue commit `30b3e30`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/30b3e301bae079dfa08d394a8d41ae2bfe1d8b4a) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
