# Deep waveform UI source review

Reviewed 19 November 2026. Vaporview `31cc4fd68713556aac64f80d18ff16d8fa79fd8c`; Surfer `77d9d36f984d72e240ad22f9d58d52e512da8b4c`.

Actual pinned source files read through GitHub contents connector and official public GitLab API; no native applications executed.

## Ownership findings

- Vaporview context menus cross the webview/host boundary: the canvas writes context data; VS Code renders contributed menus.
- Vaporview custom toolbar tooltips, native title tooltips and host Quick Input prompts are three different surface families.
- Surfer uses egui menus/windows and typed messages. Its confirmation Window does not locally prove a modal scrim or complete focus trap.
- Surfer file picking is platform-specific; the WASM VS Code bridge differs from rfd file dialogs.

## Signal context menu

Stable atlas ID: `vaporview.signal-context-menu`; parent: `vaporview.waveform`.

Anatomy: Pointer hit target, Signal context payload, Format/render submenus, Copy and reveal actions, Remove signal action.

- Webview calculates signal context; VS Code owns the menu surface.
- Context differs for signal/group/separator/empty hit locations.

Coverage fixtures: closed, open, submenu-open, group-context, empty-space.

- Limit: Do not reproduce this as an always-open custom webview menu and claim exact upstream parity.
- Limit: Position, focus traversal and dismissal are inherited from VS Code, not proven by these extension files.

- [Viewport.handleContextMenu / handleMouseOver · src/webview/viewport.ts:383–410](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/viewport.ts#L383-L410)
- [NetlistVariable.createLabel / setVscodeContext · src/webview/signal_item.ts:278–328](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/signal_item.ts#L278-L328)
- [contributes.menus[webview/context] · package.json:657–795](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L657-L795)

## Ruler settings menu

Stable atlas ID: `vaporview.ruler-settings-menu`; parent: `vaporview.toolbar`.

Anatomy: Settings ellipsis trigger, Ruler context payload, Time-unit submenu, Time-increment submenu, Ruler/fill/animation commands.

- Settings click synthesizes a contextmenu at the pointer coordinates.
- Ruler context enables only relevant time units and toggles commands for current settings.

Coverage fixtures: closed, open, unit-submenu-open, ruler-lines-on, ruler-lines-off.

- Limit: A keyboard-equivalent custom positioning policy is not implemented in clickSettings; use host behavior as separate reference.

- [ControlBar.clickSettings · src/webview/control_bar.ts:195–202](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/control_bar.ts#L195-L202)
- [Viewport.setRulerVscodeContext · src/webview/viewport.ts:270–289](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/viewport.ts#L270-L289)
- [contributes.menus[webview/context] · package.json:657–795](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L657-L795)

## Value format submenu

Stable atlas ID: `vaporview.value-format-submenu`; parent: `vaporview.signal-context-menu`.

Anatomy: Format Values parent item, Type/width predicate, Numeric format items, Text/float/fixed formats.

- Manifest supplies conditional format commands under a named submenu.

Coverage fixtures: closed, open, integer-signal, real-signal, fixed-point-input.

- Limit: Selection checkmark behavior must be verified in the command/host implementation; do not infer all choices exist for every signal type.

- [contributes.submenus · package.json:506–563](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L506-L563)
- [contributes.menus[vaporview.valueFormat] · package.json:841–932](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L841-L932)
- [contributes.menus[webview/context] · package.json:657–795](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L657-L795)

## Toolbar tooltip

Stable atlas ID: `vaporview.toolbar-tooltip`; parent: `vaporview.toolbar`.

Anatomy: Icon anchor, Tooltip text, Shortcut hint, Arrow border, Directional alignment.

- Local CSS hover tooltip uses 1 second delay and .2 second fade; position is below anchor with themed border/shadow.
- Tooltip ignores pointer events.

Coverage fixtures: hidden, hover-delay, visible, pointer-exit.

- Limit: CSS shown is hover-only; keyboard-focus equivalence is a recommended improvement, not observed source behavior.
- Limit: No adaptive collision-flip algorithm is present in the reviewed CSS.

- [.has-tooltip:hover .tooltip and directional classes · media/style.css:228–317](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/media/style.css#L228-L317)
- [control-bar-button.has-tooltip · media/webview.html:73–109](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/media/webview.html#L73-L109)

## Signal name tooltip

Stable atlas ID: `vaporview.signal-name-tooltip`; parent: `vaporview.signals`.

Anatomy: Signal-name anchor, Full name, Type, Width, Encoding.

- Metadata is supplied through the DOM title attribute, leaving display timing and placement to the host browser.

Coverage fixtures: hidden, visible, long-name.

- Limit: This is different from the custom CSS toolbar tooltip.
- Limit: Do not claim configurable delay or interactive links for native title tooltips.

- [NetlistVariable.createLabel / setVscodeContext · src/webview/signal_item.ts:278–328](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/signal_item.ts#L278-L328)

## Remote viewer input sequence

Stable atlas ID: `vaporview.remote-input`; parent: `vaporview.remote`.

Anatomy: Server URL prompt, URL cancellation branch, Optional masked bearer-token prompt, Provider open request.

- The source implements two sequential VS Code InputBox prompts rather than one content modal.

Coverage fixtures: url-input, url-cancelled, token-input, submit.

- Limit: No connection success/error rendering is established by this command function alone.
- Limit: The bearer token must remain masked in any reference specimen.

- [vaporview.openRemoteViewer command · src/extension_core/commands.ts:572–593](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/extension_core/commands.ts#L572-L593)

## Time unit picker

Stable atlas ID: `vaporview.time-unit-picker`; parent: `vaporview.ruler-settings-menu`.

Anatomy: Host quick pick, Available-unit list, Single selection, Cancellation return, Webview update message.

- Unit availability depends on trace maximum time; canPickMany is false.
- Successful choice sends updateRulerSettings to the active webview.

Coverage fixtures: open, selected, cancelled.

- Limit: Focus and dismissal are host Quick Pick behavior, not an extension-owned popup implementation.

- [ViewerProvider.updateTimeUnits · src/extension_core/viewer_provider.ts:811–842](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/extension_core/viewer_provider.ts#L811-L842)

## Item context menu and format submenu

Stable atlas ID: `surfer.item-context-menu`; parent: `surfer.waveform`.

Anatomy: Clicked item context, Format submenu, Preferred translators, Not recommended nested submenu, Color/background radio submenus, Name/height submenus, Typed message dispatch.

- Item menu is egui UI; mutation is expressed by typed Message values.
- Format submenu minimum width is 180 points and nested fallback group appears only when applicable.

Coverage fixtures: closed, open, format-open, not-recommended-open, color-selected, multi-selection.

- Limit: Exact popup hover delay, screen collision and dismissal belong to the selected egui toolkit version unless explicitly verified separately.
- Limit: Not every menu branch applies to groups, transactions or scalar variables.

- [State::item_context_menu · libsurfer/src/menus.rs:587–687](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/menus.rs#L587-687)
- [State::add_format_menu · libsurfer/src/menus.rs:945–987](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/menus.rs#L945-987)

## Variable metadata tooltip

Stable atlas ID: `surfer.variable-tooltip`; parent: `surfer.hierarchy`.

Anatomy: Variable anchor, Full hierarchical path, Bit width, Type, Direction.

- Tooltip display is conditional on show_tooltip and constrained by egui tooltip_width.
- Unknown metadata is represented explicitly rather than fabricated.

Coverage fixtures: hidden, visible, unknown-metadata, disabled-by-setting.

- Limit: Toolkit hover timing and focus accessibility are not locally specified in these functions.

- [variable_tooltip_text / scope_tooltip_text · libsurfer/src/tooltips.rs:28–72](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/tooltips.rs#L28-72)
- [variable response on_hover_ui · libsurfer/src/hierarchy.rs:907–924](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/hierarchy.rs#L907-924)

## File change confirmation window

Stable atlas ID: `surfer.reload-dialog`; parent: `surfer.waveform`.

Anatomy: Question heading, Remember decision checkbox, Reload action, Leave action, Action focus ownership, Close/update message.

- Source uses egui Window and explicitly restores focus to Reload when neither decision button has focus.
- Both decision messages retain the session-memory checkbox state.

Coverage fixtures: open, reload-focused, remember-enabled, leave-selected, closed.

- Limit: No backdrop or full Tab focus-trap is established in this function. Labeling it a true blocking modal requires additional toolkit/runtime evidence.
- Limit: Fixed position uses content center; exact window pivot/geometry must be checked at runtime.

- [draw_reload_waveform_dialog · libsurfer/src/dialog.rs:70–122](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/dialog.rs#L70-122)
- [keyboard shortcut decoding guard · libsurfer/src/view.rs:546–564](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/view.rs#L546-564)

## Server file selection window

Stable atlas ID: `surfer.server-file-window`; parent: `surfer.remote`.

Anatomy: Resizable title bar, Scrollable filename list, Disabled failed-load rows, File metadata hover, Load options, Load action.

- Double-click loads; Escape closes; Enter loads a current selection.
- Failed-load rows are disabled with last_load_ok.

Coverage fixtures: open, selected, failed-file-disabled, file-hover, closed.

- Limit: This egui selection window is distinct from native rfd file picking and the VS Code WASM file-dialog bridge.

- [State::draw_surver_file_window · libsurfer/src/server_file_window.rs:19–119](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/server_file_window.rs#L19-119)

## Command prompt window

Stable atlas ID: `surfer.command-prompt-window`; parent: `surfer.command`.

Anatomy: Top-center titleless window, Locked-focus input, Fuzzy suggestions, Selected suggestion, Expanded command preview, History state.

- Up/Down change suggestion; Tab completes; Enter executes a parsed command; Escape hides.
- Window minimum width is 30 percent of known width or 200 points fallback.

Coverage fixtures: open, query, suggestion-selected, completion, invalid-command, closed.

- Limit: The source requests input focus; this is not proof of a generic browser dialog focus trap.

- [CommandPrompt / show_command_prompt · libsurfer/src/command_prompt.rs:23–105](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/command_prompt.rs#L23-105)
- [show_command_prompt completion and commit · libsurfer/src/command_prompt.rs:166–202](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/command_prompt.rs#L166-202)

## Source-derived facts

### vv-row-context

[Viewport.handleContextMenu / handleMouseOver](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/viewport.ts#L383-L410)

- Right-click locates the row under the pointer and writes that signal row's serialized context to the overlay canvas data-vscode-context attribute. Empty space receives an empty context.
- Pointer movement detects row changes, invokes value-link hover handlers where enabled, and clears the old row link state on exit.

### vv-signal-context

[NetlistVariable.createLabel / setVscodeContext](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/signal_item.ts#L278-L328)

- Signal labels carry a native title string containing name, type, width and encoding.
- Context includes webviewSection signal, uri, netlistId, rowId, type, width, preventDefaultContextMenuItems and valueLinkEnable.

### vv-host-menus

[contributes.menus[webview/context]](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L657-L795)

- The VS Code manifest supplies grouped context commands and submenus; when expressions distinguish ruler, signal, group and separator sections and require the Vaporview custom editor.
- Signal menus include Format Values, Render Type, Edge Guides, Color, Row Height, Name, remove, reveal, copy name and copy value at marker.
- Ruler commands change time units, increment, scroll mode, ruler visibility, vector fill, animation and open settings.

### vv-submenu-definitions

[contributes.submenus](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L506-L563)

- Named submenu IDs include valueFormat, renderType, highlightEdge, valueColor, rowHeight, nameType, createSignals, timeUnit, rulerTimeIncrement and scrollMode.

### vv-format-items

[contributes.menus[vaporview.valueFormat]](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L841-L932)

- Value format commands are conditional on signal type/width; choices include binary, unsigned and signed decimal, hexadecimal, octal, base64, floating formats, ASCII and fixed point.

### vv-ruler-context

[Viewport.setRulerVscodeContext](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/viewport.ts#L270-L289)

- Ruler and settings trigger share context containing rulerLines, fillBitVector, enableAnimations and unit-availability booleans derived from maximum time.

### vv-settings-trigger

[ControlBar.clickSettings](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/control_bar.ts#L195-L202)

- Settings click prevents its default, dispatches a bubbling contextmenu MouseEvent using click client coordinates and stops propagation of the click.

### vv-tooltip-css

[.has-tooltip:hover .tooltip and directional classes](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/media/style.css#L228-L317)

- CSS tooltip visibility is hover-driven; animation is a 0.2 second fade with a 1 second delay.
- Tooltip is absolutely positioned below the anchor at top calc(100% + 8px), left 50%, z-index 102; pointer-events none.
- Arrow variant has max-width 150px; left/right variants use different transforms. Colors and font use VS Code theme variables.

### vv-tooltip-dom

[control-bar-button.has-tooltip](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/media/webview.html#L73-L109)

- Zoom and transition buttons carry separate tooltip span children, including shortcut hints for fit and next/previous transition.

### vv-remote-prompts

[vaporview.openRemoteViewer command](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/extension_core/commands.ts#L572-L593)

- Command arguments containing URL bypass prompting. Otherwise it awaits a VS Code InputBox for the Surfer server URL; empty/cancelled URL returns.
- A second optional bearer-token InputBox uses password true, then the provider opens the remote viewer. The application does not implement a single webview connection modal here.

### vv-unit-picker

[ViewerProvider.updateTimeUnits](https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/extension_core/viewer_provider.ts#L811-L842)

- Available units are filtered by document max time. An empty newUnits argument invokes VS Code showQuickPick with canPickMany false.
- Cancelled/empty selection returns; a chosen unit is posted to the active webview as updateRulerSettings.

### sur-item-menu

[State::item_context_menu](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/menus.rs#L587-687)

- Context menu resolves the clicked visible item and can target a current selection through MessageTarget.
- A supplied variable path inserts its format menu. Color and Background color have radio items from configured theme colors plus Default; variable items also have Name and Height submenus.
- Actions push typed Message values instead of mutating the final state directly in each menu entry.

### sur-format-menu

[State::add_format_menu](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/menus.rs#L945-987)

- Format menu sets minimum width to 180 points, lists preferred translators, and adds a separated Not recommended submenu only when that list is nonempty.

### sur-tooltip-data

[variable_tooltip_text / scope_tooltip_text](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/tooltips.rs#L28-72)

- Variable tooltip text contains full path, bit count, type and direction. Missing metadata uses unknown values; absent metadata falls back to full path.
- Scope tooltip can append parameter values and backend-provided scope information.

### sur-tooltip-trigger

[variable response on_hover_ui](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/hierarchy.rs#L907-924)

- Variable hover UI is conditional on show_tooltip, reuses already-read metadata and limits width to egui tooltip_width.

### sur-reload-window

[draw_reload_waveform_dialog](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/dialog.rs#L70-122)

- File-change confirmation is implemented as egui::Window, auto-sized, noncollapsible, fixed-positioned using content_rect center.
- Content consists of a changed-file question, a remember-decision-for-session checkbox, Reload and Leave buttons.
- If neither action owns focus, code requests focus on Reload. Clicking either action emits CloseReloadWaveformDialog with boolean reload decision plus checkbox state; checkbox edits emit UpdateReloadWaveformDialog.

### sur-key-guard

[keyboard shortcut decoding guard](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/view.rs#L546-564)

- Global shortcut decoding is skipped while certain dialog state is open and while egui wants keyboard input. This is distinct from proving a full modal focus trap.

### sur-server-file

[State::draw_surver_file_window](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/server_file_window.rs#L19-119)

- Select wave file is a resizable egui Window containing a two-axis scroll area and selectable filenames.
- Rows whose last_load_ok is false are disabled. Hover shows file metadata. Click selects; double-click selects and requests load.
- Escape emits visibility false; Enter loads when a selection exists. Load-options controls appear when a server file had already been selected.

### sur-command-window

[CommandPrompt / show_command_prompt](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/command_prompt.rs#L23-105)

- Prompt owns visible, suggestions, selected index, pending text and previous command state.
- Commands window anchors center-top with no title bar, is resizable and uses minimum width equal to 30 percent of known window width or 200 points fallback.
- Single-line text edit locks focus; Escape hides, ArrowUp/ArrowDown choose previous/next suggestion.

### sur-command-completion

[show_command_prompt completion and commit](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/command_prompt.rs#L166-202)

- Tab expands/appends the chosen suggestion and reparses. Enter after the input loses focus parses the command; success hides/clears the prompt, records history and emits the command message.
- Invalid/incomplete parsing retains expanded input and reparses; input requests focus again.

### sur-file-host

[create_file_dialog / vscode_open_dialog_with_filter](https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/file_dialog.rs#L247-273)

- Ordinary file picking uses rfd AsyncFileDialog with file filters. WASM VS Code builds use a dedicated vscode_show_open_dialog bridge with serialized filters, not the same egui window layout.

