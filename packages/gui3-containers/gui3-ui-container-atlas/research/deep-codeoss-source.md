# Code-OSS transient UI — actual-source review

Reviewed 19 November 2026. Repository: microsoft/vscode. Immutable commit: `9b61e7d80599cef2f14c6f3b1c286a9f611686db`.

This review read **24 source files**, not only API guidance or README feature lists. The accompanying JSON records **17 interaction components** and **59 line-precise source anchors**, including blob SHA, repository path, symbol and immutable URL. The source-file manifest is `deep-codeoss-source-files.json`.

## Ownership paths

| Surface | Source-traced path |
| --- | --- |
| Tree row menu | `TreeView.onContextMenu` → `TreeMenus.getResourceContextActions` → `ContextMenuService` → `ContextMenuHandler` → `ContextViewService` → `ContextView` → `Menu` → `ActionBar` |
| Hover card | `HoverService.setupManagedHover/showDelayedHover` → `HoverService._createHover` → `platform HoverWidget` → `base HoverWidget` → `HoverContextViewDelegate` → `ContextView` |
| Modal dialog | `DialogService.model` → `DialogHandlerContribution.processDialogs` → `BrowserDialogHandler.confirm/input/prompt` → `Dialog.show` → `Dialog.dispose` |

A menu, hover, Quick Input and modal dialog use different lifetime and focus contracts. Treating all four as a centered popup would erase real source behavior.

## Verified distinctions that change a design

- **Dialog backdrop:** clicking the dimmed area refocuses the dialog; it does not cancel. A modal closes through its supported actions or permitted Escape handling.
- **Dialog focus:** Tab wraps across links, inputs, checkbox, button parts and footer. Arrow navigation avoids editable text. The source contains an explicit exception for permitted popups hosted outside the dialog DOM.
- **Dialog input versus Quick Input:** base dialog input supports text/password, placeholder and value. Async validation/debounce/error-gated accept belongs to Quick Input's separate controller.
- **Hover body access:** a hover with actions sets `hideOnHover=false`, so a pointer can move into its body and reach commands. Ordinary text hovers can use a different pointer policy.
- **Sticky/nested hover:** HoverService owns a stack, preserves parent/child lifetime and disposes descendants with their parent. Alt/Option locks nonsticky hover entries temporarily.
- **Submenu timing:** this commit's submenu uses **250 ms open** and **750 ms close** schedulers. Keyboard Right/Enter opens immediately; Left/Escape closes the child and returns to the parent.
- **Hover timing:** the workbench delay is configurable; default **500 ms Windows/Linux**, **1500 ms macOS**, with a separate reduced-delay default of **500 ms**.
- **Quick Input timing:** indeterminate busy progress waits **800 ms**; value-change validation is debounced **100 ms**, and acceptance waits for the current value's validation.
- **Popover/context host:** owner-bound top-layer context views can fall back to fixed positioning. Outside press/lost owner closes without stealing focus from a newly clicked control.
- **Tree context scope:** tree context-menu handling hides the current hover, focuses the target row, adjusts multi-selection scope, resolves `view`/`viewItem` context keys and restores tree focus on cancellation.
- **Native versus browser:** Electron can choose native or HTML context menus and dialogs. A DOM specimen should label its host path rather than claim OS popup parity.

## Reviewed component inventory

| Component | Parent | Source-backed anatomy |
| --- | --- | --- |
| Rich hover card | `codeoss.workbench` | anchor target; optional pointer; hover content row; Markdown or HTML body; optional action status row; focus sentinels |
| Hover action row | `codeoss.hover-card` | status bar row; action label; optional command icon; keybinding hint |
| Sticky and nested hover | `codeoss.hover-card` | parent hover; nested target; child hover; locked state; focus return target |
| Browser context menu | `codeoss.context-view` | context view host; optional mouse blocker; vertical menu action bar; action rows; separators; nested menus |
| Context menu action item | `codeoss.context-menu` | check/icon gutter; label with mnemonic; keybinding hint; disabled styling; selected/focused row |
| Checkable menu item | `codeoss.context-menu-item` | checkmark gutter; label; optional keybinding; checked semantic state |
| Hover submenu cascade | `codeoss.context-menu-item` | parent row; submenu chevron; child fixed-position menu; focused child row; parent/child focus boundary |
| Menu separator and group header | `codeoss.context-menu` | separator rule; optional group title; following action group |
| Anchored context-view host | `codeoss.workbench` | anchor rectangle; context-view host; rendered child; optional shadow host; top-layer popover; fallback fixed layer |
| Browser modal dialog | `codeoss.workbench` | full-window dimmed blocker; shadow container; dialog region; type icon; message/title; detail/body; input rows; checkbox; button row; close toolbar; optional footer |
| Modal input row | `codeoss.modal-dialog` | input row; text/password input; placeholder/value; enclosing dialog actions |
| Modal checkbox row | `codeoss.modal-dialog` | checkbox toggle; clickable text label; returned checkbox state |
| Modal action row and close control | `codeoss.modal-dialog` | primary action; secondary/cancel actions; optional split-button dropdown; optional action sublabel; close toolbar |
| Quick Pick / command picker | `codeoss.workbench` | optional title/back/actions; filter input; validation message; result count badges; progress bar; list or tree; item actions; optional multi-select checkboxes |
| Validated Quick Input prompt | `codeoss.quick-pick` | input; prompt/placeholder; severity decoration; validation message; pending validation |
| Tree row context menu | `codeoss.tree-view` | tree context target; selected item set; inline action group; secondary context menu; keybinding hints |
| Toolbar dropdown / overflow menu | `codeoss.editor-actions` | trigger label/icon; managed hover tooltip; menu action provider; anchored context-menu host |

## Fact anchors

### Rich hover card

- Delay is a configuration value with platform-specific defaults; it is not a universal 500 ms constant. [workbench.hover.delay/reducedDelay, L773–786](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/workbench.contribution.ts#L773-L786)
- Adjacent hovers with the same lifecycle group can bypass delay and fade-in. [HoverService.showDelayedHover, L135–191](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L135-L191)
- HTML content is watched for size changes, and layout recalculates geometry when content changes. [HoverWidget constructor, L193–225](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L193-L225); [HoverWidget.layout, L364–416](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L364-L416)
- Layout re-evaluates horizontal/vertical fallback and bounds content height. [HoverWidget.adjustHorizontalHoverPosition/adjustVerticalHoverPosition, L542–654](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L542-L654)

### Hover action row

- Actions render into an explicit status-bar/actions row and use command keybinding labels. [HoverWidget action rendering, L227–244](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L227-L244)
- When actions exist, hideOnHover is false, permitting pointer entry into the hover body. [HoverWidget hideOnHover, L254–303](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L254-L303)

### Sticky and nested hover

- Sticky persistence locks the hover at creation. [HoverService._createHover, L286–306](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L286-L306)
- Disposing a stack entry also disposes nested hovers above it and restores focus when appropriate. [HoverService hover.onDispose, L316–334](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L316-L334)
- Alt locks all hover stack entries; release unlocks nonsticky entries and can hide when pointer is outside. [HoverService._keyDown/_keyUp, L555–592](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L555-L592)

### Browser context menu

- Empty action arrays do not render a menu. [ContextMenuHandler.showContextMenu, L43–50](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L43-L50)
- Cancel/blur/window blur and outside mouse press hide the view; another right click is exempted. [ContextMenuHandler event wiring, L108–139](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L108-L139)
- The handler saves focus and restores it conditionally; the popover host manages its own restoration. [ContextMenuHandler.showContextMenu, L51–72](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L51-L72); [ContextMenuHandler.onHide, L153–169](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L153-L169)
- Action execution hides the context view and reports noncancellation failures through NotificationService. [ContextMenuHandler.onActionRun/onDidActionRun, L173–181](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L173-L181)

### Context menu action item

- Menu is a vertical ActionBar with role menu, focusOnlyEnabledItems true and platform-specific activation keys. [Menu constructor, L106–145](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L106-L145)
- Disabled actions receive aria-disabled and disabled styling. [BaseMenuActionViewItem.updateEnabled, L725–748](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L725-L748)
- ActionBar handles directional focus, Escape cancellation, Home/End and trigger keys. [ActionBar keyboard handling, L139–210](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/actionbar/actionbar.ts#L139-L210)

### Checkable menu item

- A defined checked value sets role menuitemcheckbox and true/false aria-checked; undefined uses menuitem. [BaseMenuActionViewItem.updateChecked, L751–764](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L751-L764)

### Hover submenu cascade

- The source creates a 250 ms open scheduler and 750 ms close scheduler. [SubmenuMenuActionViewItem constructor, L791–824](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L791-L824)
- Right/Enter creates child; mouse enter/leave schedules open/close. [SubmenuMenuActionViewItem.render, L833–890](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L833-L890)
- The child computes viewport-fitting layout, mounts fixed, and Left Arrow or cancellation restores parent focus. [calculateSubmenuMenuLayout/createSubmenu, L932–1015](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L932-L1015)
- Parent submenu item updates aria-expanded when open state changes. [SubmenuMenuActionViewItem.updateExpanded, L1051–1055](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L1051-L1055)

### Menu separator and group header

- Labeled separator produces an identified presentational group heading. [MenuSeparatorActionViewItem, L1084–1110](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L1084-L1110)
- Leading/trailing/consecutive separators and submenu cycles are cleaned; labeled group separators can remain. [cleanMenuActions, L1113–1147](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L1113-L1147)

### Anchored context-view host

- ContextView supports absolute, fixed and manual-popover host modes, including shadow roots. [ContextViewDOMPosition, L21–47](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L21-L47); [ContextView.setContainer, L348–446](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L348-L446)
- If top-layer popover cannot be shown, host falls back to fixed positioning. [ContextView.showPopover, L546–572](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L546-L572)
- Outside pointer and lost/hidden owner close without taking focus back from the newly clicked control. [ContextView.trackPopoverOwner/checkPopoverOwner, L575–622](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L575-L622)
- Placement accounts for viewport, zoom, collision and window controls, then aligns to device pixels. [ContextView.doLayout, L653–699](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L653-L699)

### Browser modal dialog

- Outside backdrop click guides focus into dialog instead of dismissing. [Dialog constructor, L130–160](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L130-L160)
- Tab wraps links, inputs, checkbox, split-button parts, actions and footer links; arrow navigation avoids editable text. [Dialog.show keyboard focus, L413–513](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L413-L513)
- Close via Escape occurs on keyup after keydown unless disableCloseAction; external popup focus is explicitly permitted by an option. [Dialog.show keyup/focusout, L519–549](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L519-L549)
- Dialog exposes aria-modal/label/description and initializes focus to input or primary button. [Dialog.show, L597–618](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L597-L618)
- Dispose removes the modal blocker and returns focus to the previous connected element. [Dialog.dispose, L670–683](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L670-L683)
- Browser contribution processes the DialogService model one request at a time. [DialogHandlerContribution.processDialogs, L43–73](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/parts/dialogs/dialog.web.contribution.ts#L43-L73)

### Modal input row

- Input rows support placeholder, text/password type, prefilled value and host input styles. [Dialog constructor inputs, L220–241](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L220-L241)
- Enter from an input resolves the first noncancel button and returns every input value. [Dialog.show Enter handling, L377–390](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L377-L390)
- The base input descriptor exposes type/placeholder/value only; do not claim QuickInput validation behavior for it. [IDialogInputOptions, L23–27](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L23-L27)

### Modal checkbox row

- The label itself toggles the Checkbox; initial checked state comes from options. [Dialog constructor checkbox, L243–255](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L243-L255)
- Checkbox is included explicitly in the modal's ordered focusables. [Dialog.show focusables, L444–451](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L444-L451)

### Modal action row and close control

- ButtonBar can render split buttons or descriptions and preserve original indices for results. [Dialog.show button construction, L306–360](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L306-L360)
- macOS/Linux and Windows rearrange cancel/default order differently; vertical layout bypasses reordering. [Dialog.rearrangeButtons, L685–729](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L685-L729)

### Quick Pick / command picker

- Shared UI builds title action bars, filter, counts, validation message, progress and list/tree relations. [QuickInputController.getUI, L177–289](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L177-L289)
- Focus tracker dismisses on blur unless ignoreFocusOut or host policy overrides. [QuickInputController focus tracking, L356–379](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L356-L379)
- Showing resets shared UI and reparents anchored controllers to anchor window. [QuickInputController.show, L741–815](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L741-L815)
- Hide disposes anchor tracking, makes closing widget inert and restores focus only when it has not moved elsewhere. [QuickInputController.hide, L905–953](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L905-L953)
- Indeterminate busy progress is delayed 800 ms while visible, and cancelled when busy clears. [QuickInput.update, L403–417](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInput.ts#L403-L417)
- Up/Down/Page navigation, Enter accept and Escape hide are registered contextual quickinput commands. [quick input navigation, L103–126](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputActions.ts#L103-L126); [quickInput.accept/hide, L213–263](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputActions.ts#L213-L263)

### Validated Quick Input prompt

- Validation is debounced, old-value results are ignored, and accept waits for validation before resolving. [QuickInputController.input, L636–683](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L636-L683)
- String result maps to error; structured result supplies severity; absent result clears validation. [QuickInputController.setValidationOnInput, L617–633](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L617-L633)

### Tree row context menu

- Tree context handler hides hover, sets focused row, resolves target selection, and passes structured tree-view/item context. [TreeView.onContextMenu, L847–893](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/parts/views/treeView.ts#L847-L893)
- TreeMenus overlays view/viewItem context keys and splits inline versus context actions, intersecting multi-selection availability. [TreeMenus.getElementOverlayContexts/getActions, L1802–1840](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/parts/views/treeView.ts#L1802-L1840)

### Toolbar dropdown / overflow menu

- Trigger supports Enter/Space and avoids treating right click as primary activation. [BaseDropdown constructor, L61–91](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dropdown/dropdown.ts#L61-L91)
- Dropdown delegates actions, context, keybindings, anchor alignment, shadow owner and optional popover hosting to ContextMenuProvider. [DropdownMenu.show, L217–244](https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dropdown/dropdown.ts#L217-L244)

## Limits

- Source behavior is pinned to this commit; target fork/version settings may differ.
- Exact dimensions in a curated atlas are not upstream defaults unless a source anchor states them.
- Base modal InputBox and validated QuickInput are separate primitives with different acceptance behavior.
- No private Slack/ChatGPT UI internals were inspected in this CodeOSS source review.
- All claims are paraphrased; no large source passages are reproduced.

State names in the JSON are authored review coverage derived from source branches; they are not assertions that upstream uses those exact enum names. Specimen dimensions, artwork and sample content remain authored unless a cited source explicitly defines them. A source-based review does not execute the native application's UI.

