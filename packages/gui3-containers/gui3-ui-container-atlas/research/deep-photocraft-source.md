# PhotoCraft: source-level transient UI review

Reviewed 19 November 2026.

Application revision: `9d9b465e0892208f1cf4293c1ee8cdb97667901e`. Shared framework revision pinned by application Cargo.toml: `18ffc07519b15f5ef39e752aa0f405261fec8ebb`.

This review reads actual Rust implementation files. Native execution and exact pixel parity were not tested.

## Component findings

### Canvas tool context menu

Parent: `photocraft.canvas` · Family: `context-menu`.

Anatomy: Canvas context target, Point-anchored menu surface, Enabled command row, Checked mode row, Separator, Disabled command.

- The open menu is stored in UiState.canvas_tool_menu with tool, kind, screen point, canvas identity and context data. ([MenuKind / CanvasToolMenu](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L27-L113))
- Menu kinds differ for tools, pasteboard, view, guides, pending crop, editing text, committed text, layer picking and brush modes. ([MenuKind / CanvasToolMenu](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L27-L113))
- Each pass closes stale menus, accepts this pass’s context request, anchors the menu to its press point, and routes the chosen command through choose. ([close_stale / entries / run](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L1643-L1789))
- Changing the tool or ending the relevant text/crop/sampler context closes the menu rather than allowing stale actions. ([close_stale / entries / run](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L1643-L1789))
- The shared menu layer absorbs outside presses and closes the command chain on activation. ([layer](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L85-L92))

States for authored review: closed, open, checked, disabled, stale-dismissed.

- Do not reuse a single generic menu for every tool. Menu rows derive from the current MenuKind and command enablement.
- Screen-space pointer anchor and document-space target coordinates are stored separately.

### Hover submenu and menu aim

Parent: `photocraft.canvas-context-menu` · Family: `submenu`.

Anatomy: Parent command menu, Submenu opener row, Disclosure glyph, Child menu surface, Child command row, Shortcut detail.

- A submenu is anchored to its opener row and closes with its parent; sibling submenu state is owned by the menu level. ([Menu::context / submenu / opened_by / submenu_row_enabled](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L210-L262))
- Submenu rows open on pointer takeover, activation or Forward navigation; Back in a submenu asks that level to close. ([MenuItem::update](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/item.rs#L420-L485))
- The 0.3 second AIM_REST is specifically protection for a row crossed while the pointer heads toward another open submenu. It is not a universal submenu-open delay. ([AIM_REST](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/item.rs#L33-L36))
- Menu navigation supports active-row movement and mnemonic letters; a field-driven menu can route movement and Enter while retaining field focus. ([Menu::update](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L300-L355))

States for authored review: open, submenu-open, aim-corridor, disabled, child-dismissed.

- The atlas fixture should distinguish tooltips, context menus and submenus; they have different ownership and dismissal.
- Source does not establish a universal animation duration or radius.

### Document tab context menu

Parent: `photocraft.canvas` · Family: `context-menu`.

Anatomy: Document tab, Context menu, Close action, Close Others action, Move to New Window action, Reveal action.

- The menu stores DocId and point anchor, so tab reorder cannot retarget the command. ([tab_menu / tab_context_items](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/tabs.rs#L165-L215))
- Rows include Consolidate, Close, Close All, Close Others, Move to New Window, New, Open and Reveal. Close Others needs multiple documents; Reveal needs a path. ([tab_menu / tab_context_items](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/tabs.rs#L165-L215))
- Every tab action uses guarded menu commands, preserving the unsaved-change prompt. A tab still opening instead routes close to job cancellation. ([tab_menu / tab_context_items](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/tabs.rs#L165-L215))

States for authored review: open, single-document, unsaved-document, missing-file-path, target-closed.

- The document identity contract matters more than the visible tab index.
- Do not make a tab menu bypass guarded close logic.

### Layer Style dialog and draft

Parent: `photocraft.layers` · Family: `parameter-dialog`.

Anatomy: Movable dialog title band, Effect/page selector, Effect enable toggle, Parameter fields, Preview swatch/canvas, Preview toggle, OK action, Cancel action.

- Opening commits an active Free Transform first or refuses if that operation cannot commit; then captures document and layer identity. ([open / open_for_layer](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L463-L528))
- The HostedLayerStyle is built from a typed draft, specs, blend modes, patterns, contours, style/gradient presets, preview thumbnail and owning canvas. ([open / open_for_layer](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L463-L528))
- The result pump clears preview/child state; only an OK result finishes the style edit. It cancels if the owning document or layer has disappeared. ([Child / discard_child / take](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L724-L824))
- The live canvas reads a preview document built from the draft; toggling preview/comparison controls whether it is used. ([preview_source / build_preview / display_doc](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L884-L935))
- Parent confirm is refused while a child dialog is open; cancelling a parent removes its child tree. ([confirm_by_id / confirm_at / cancel_by_id](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/host.rs#L491-L543))

States for authored review: open, preview-edited, child-open, cancelled, confirmed, stale-target.

- App source confirms state/data flow; precise control layout belongs to the pinned shared HostedLayerStyle implementation.
- PhotoCraft’s documented parameter-dialog backdrop is transparent rather than dim.

### Layer Style Color Picker child

Parent: `photocraft.layer-style` · Family: `nested-dialog`.

Anatomy: Parent Layer Style surface, Child Color Picker, Color field/strip, Color model fields, Current/new swatches, OK action, Cancel action.

- A request key addresses one effect color or gradient color stop. The opener validates the effect/field and refuses a second child. ([open_request / preview_style / answered](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/color_picker.rs#L44-L101))
- The child gets a separate instance and opens through DialogHost.open_child(parent). ([open_request / preview_style / answered](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/color_picker.rs#L44-L101))
- During the child lifetime, preview overlays its current color onto a copied style draft; cancel therefore needs no style rollback. ([open_request / preview_style / answered](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/color_picker.rs#L44-L101))
- Only an OK color different from its opening color writes into the parent’s draft; Cancel leaves the draft’s color unchanged. ([open_request / preview_style / answered](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/color_picker.rs#L44-L101))

States for authored review: open, preview-color, cancelled, confirmed, second-child-refused.

- OK on the child edits the parent draft; it does not yet commit the parent Layer Style to the document.
- Keep per-child IDs when routing results; a generic global last-picker result is incorrect.

### Contour Editor child

Parent: `photocraft.layer-style` · Family: `nested-dialog`.

Anatomy: Contour editor dialog, Contour graph, Point controls, Preset/library actions, OK action, Cancel action.

- Contour requests open a child using the parent DialogId and retain the initial contour plus request key. ([open_editor / answered / set_contour / library_action](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/contour.rs#L79-L176))
- While open, changed curves update the parent draft for preview; OK keeps the contour, Cancel restores the captured initial contour. ([open_editor / answered / set_contour / library_action](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/contour.rs#L79-L176))
- Contour library requests load/replace/save/delete/new presets through commands and refresh the parent’s library. ([open_editor / answered / set_contour / library_action](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/contour.rs#L79-L176))

States for authored review: open, editing, cancelled, confirmed.

- Its rollback contract differs from the color child: contour edits touch the draft live and Cancel explicitly restores initial state.
- The source sampler uses levels 0 through 255 on each axis.

### General Color Picker and sampling

Parent: `photocraft.color` · Family: `parameter-dialog`.

Anatomy: Color Picker dialog, HSB/RGB/Lab/CMYK and hex fields, New/current swatches, Screen sample action, Add to Swatches action, Canvas eyedropper action, OK/Cancel actions.

- Launch records a per-dialog PickTarget and opens either standalone or as a named child; the target begins its preview. ([launch](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L171-L184))
- Requests include screen pick, Add to Swatches and canvas eyedropper. Screen busy state is exposed back to each picker. ([take / close](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L315-L375))
- The result pump ends live preview/disarms the dropper and removes the target for every close; only OK carries a color to commit. ([take / close](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L315-L375))
- Window-owned pickers have independent identities; closing one owner cancels only the picker it opened. ([open_for_request / answer_for / cancel_window_picker](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L239-L272))

States for authored review: open, sampling, preview-edited, cancelled, confirmed.

- The application exposes source-level hooks; browser OS screen sampling behavior is platform dependent and is not reproduced by static HTML.
- Field visual layout is supplied by the shared ColorPickerDialog.

### Unsaved changes prompt

Parent: `photocraft.canvas` · Family: `confirmation-dialog`.

Anatomy: Document identity/message, Save action, Don’t Save action, Cancel action, Apply to All checkbox, Save failure feedback.

- Guarded actions are Close, Revert, Close Others, Close All and Exit. Pending state tracks DocId rather than tab index. ([Prompt / DISCARDING / intercept](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L18-L104))
- The action is parked while dirty documents are answered; Cancel drops it. Repeated quit does not discard answers already given. ([Prompt / DISCARDING / intercept](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L18-L104))
- Save may open a file picker, format options and a background write. The prompt waits for those and proceeds only when save criteria pass. ([save / saved_document](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L209-L244))
- Apply to All is offered only for several remaining documents, never Revert; a failed/cancelled save removes automatic repeat and asks normally again. ([take](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L259-L349))

States for authored review: pending, multiple-documents, saving, save-failed, cancelled.

- Do not model this as a two-button generic confirm.
- Revert has distinct wording/actions from Close and Quit.

### Control tooltip policy

Parent: `photocraft.tools` · Family: `tooltip`.

Anatomy: Owning control, Tooltip text surface, Interface Show Tooltips preference, Tools Show Tooltips preference.

- TOOLTIP_DELAY is exactly 0.35 seconds in the pinned source. ([TOOLTIP_DELAY](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/theme.rs#L1232-L1234))
- Both interface.show_tooltips and tools.show_tooltips must be true. Either false sets global tooltip delay to infinity. ([sync_tooltips](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/prefs/prefs_ui/appearance.rs#L128-L137))
- The policy is resynchronized every frame because a theme change may rebuild style. ([sync_tooltips](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/prefs/prefs_ui/appearance.rs#L128-L137))

States for authored review: waiting, visible, disabled.

- This source confirms policy and delay, not exact tooltip offset, animation or keyboard semantics for every control.
- Do not extrapolate the 350 ms delay to other applications.

### Native file picker queue

Parent: `photocraft.canvas` · Family: `native-dialog`.

Anatomy: OS-owned parented file dialog, Filter/type chooser, Directory/file fields, Open/Save action, Cancel action.

- The native Dialogs service queues requests, shows one at frame end, and returns continuation/answer pairs on a later frame rather than blocking the event loop. ([native file/message dialog contract](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/dialogs/src/lib.rs#L3-L18))
- On macOS Open/Folder are free-standing panels; Save/message boxes are parent-window sheets. Elsewhere the source describes parent-owned modals. ([native file/message dialog contract](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/dialogs/src/lib.rs#L3-L18))
- This native-only rfd layer does not build for web; its native geometry and OS chrome must not be represented as an HTML implementation fact. ([native file/message dialog contract](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/dialogs/src/lib.rs#L3-L18))

States for authored review: queued, open, answered.

- Use a separate host-profile entry from hosted parameter dialogs.
- The atlas can show a schematic file picker but cannot claim OS-native rendering.

## Source availability boundaries

- **Claude Code** — The official README read in this review supplies installation, plugin and feedback instructions. It is not the terminal or IDE UI implementation. Do not label Claude Code UI internals as source-verified from it. [implementation-not-reviewed](https://github.com/anthropics/claude-code/blob/main/README.md)
- **Slack** — Official API/tutorial material establishes app-built modals and views, not the Slack client implementation. This review did not find or read an authorized public Slack client UI source tree. Keep its client UI examples documented/curated. [client-source-not-verified](https://api.slack.com/tutorials/tracks/app-home-and-modals)
- **ChatGPT** — Official Apps SDK examples expose app components for ChatGPT integrations, not the ChatGPT shell implementation. No ChatGPT client source was reviewed; do not treat third-party clones or leaked code as official evidence. [client-source-not-verified](https://github.com/openai/openai-apps-sdk-examples)

## Source evidence index

- `pc-canvas-state`: [storytold/photocraft · crates/ui-egui/src/canvas/canvas_tool_menu.rs · MenuKind / CanvasToolMenu · lines 27–113](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L27-L113)
- `pc-canvas-lifecycle`: [storytold/photocraft · crates/ui-egui/src/canvas/canvas_tool_menu.rs · close_stale / entries / run · lines 1643–1789](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L1643-L1789)
- `pc-menu-layer`: [storytold/craft-libs · crates/ui-widgets/src/menu/popup.rs · layer · lines 85–92](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L85-L92)
- `pc-submenu`: [storytold/craft-libs · crates/ui-widgets/src/menu/popup.rs · Menu::context / submenu / opened_by / submenu_row_enabled · lines 210–262](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L210-L262)
- `pc-menu-keys`: [storytold/craft-libs · crates/ui-widgets/src/menu/popup.rs · Menu::update · lines 300–355](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L300-L355)
- `pc-menu-aim`: [storytold/craft-libs · crates/ui-widgets/src/menu/item.rs · AIM_REST · lines 33–36](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/item.rs#L33-L36)
- `pc-menu-item`: [storytold/craft-libs · crates/ui-widgets/src/menu/item.rs · MenuItem::update · lines 420–485](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/item.rs#L420-L485)
- `pc-tab-menu`: [storytold/photocraft · crates/ui-egui/src/canvas/tabs.rs · tab_menu / tab_context_items · lines 165–215](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/tabs.rs#L165-L215)
- `pc-tab-event`: [storytold/photocraft · crates/ui-egui/src/canvas/tabs.rs · apply · lines 76–119](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/tabs.rs#L76-L119)
- `pc-layer-open`: [storytold/photocraft · crates/ui-egui/src/dialogs/layer_style.rs · open / open_for_layer · lines 463–528](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L463-L528)
- `pc-layer-result`: [storytold/photocraft · crates/ui-egui/src/dialogs/layer_style.rs · Child / discard_child / take · lines 724–824](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L724-L824)
- `pc-layer-preview`: [storytold/photocraft · crates/ui-egui/src/dialogs/layer_style.rs · preview_source / build_preview / display_doc · lines 884–935](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L884-L935)
- `pc-child-picker`: [storytold/photocraft · crates/ui-egui/src/dialogs/layer_style/color_picker.rs · open_request / preview_style / answered · lines 44–101](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/color_picker.rs#L44-L101)
- `pc-contour-child`: [storytold/photocraft · crates/ui-egui/src/dialogs/layer_style/contour.rs · open_editor / answered / set_contour / library_action · lines 79–176](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/contour.rs#L79-L176)
- `pc-color-open`: [storytold/photocraft · crates/ui-egui/src/dialogs/color_picker_ui.rs · launch · lines 171–184](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L171-L184)
- `pc-color-request`: [storytold/photocraft · crates/ui-egui/src/dialogs/color_picker_ui.rs · open_for_request / answer_for / cancel_window_picker · lines 239–272](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L239-L272)
- `pc-color-results`: [storytold/photocraft · crates/ui-egui/src/dialogs/color_picker_ui.rs · take / close · lines 315–375](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L315-L375)
- `pc-discard-state`: [storytold/photocraft · crates/ui-egui/src/dialogs/discard_ui.rs · Prompt / DISCARDING / intercept · lines 18–104](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L18-L104)
- `pc-discard-save`: [storytold/photocraft · crates/ui-egui/src/dialogs/discard_ui.rs · save / saved_document · lines 209–244](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L209-L244)
- `pc-discard-answer`: [storytold/photocraft · crates/ui-egui/src/dialogs/discard_ui.rs · take · lines 259–349](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L259-L349)
- `pc-tooltip-delay`: [storytold/photocraft · crates/ui-egui/src/theme.rs · TOOLTIP_DELAY · lines 1232–1234](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/theme.rs#L1232-L1234)
- `pc-tooltip-enable`: [storytold/photocraft · crates/ui-egui/src/prefs/prefs_ui/appearance.rs · sync_tooltips · lines 128–137](https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/prefs/prefs_ui/appearance.rs#L128-L137)
- `pc-dialog-host`: [storytold/craft-libs · crates/ui-panels/src/dialog/host.rs · DialogHost::open / open_child / run · lines 350–410](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/host.rs#L350-L410)
- `pc-dialog-guard`: [storytold/craft-libs · crates/ui-panels/src/dialog/host.rs · confirm_by_id / confirm_at / cancel_by_id · lines 491–543](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/host.rs#L491-L543)
- `pc-dialog-shell`: [storytold/craft-libs · crates/ui-panels/src/dialog/modal.rs · Dialog contract · lines 53–61](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/modal.rs#L53-L61)
- `pc-dialog-create`: [storytold/craft-libs · crates/ui-panels/src/dialog/modal.rs · Dialog::new / prompt / on · lines 104–120](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/modal.rs#L104-L120)
- `pc-dialog-escape`: [storytold/craft-libs · crates/ui-panels/src/dialog/modal.rs · escape_rule / on_top · lines 317–334](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/modal.rs#L317-L334)
- `pc-dialog-stack`: [storytold/craft-libs · crates/ui-panels/src/dialog/stack.rs · DialogStack::push / remove_tree / top / has_child · lines 13–92](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/stack.rs#L13-L92)
- `pc-native-queue`: [storytold/craft-libs · crates/dialogs/src/lib.rs · native file/message dialog contract · lines 3–18](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/dialogs/src/lib.rs#L3-L18)
- `pc-native-code`: [storytold/craft-libs · crates/dialogs/src/lib.rs · Dialogs::ask / show_pending / take_answers · lines 286–346](https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/dialogs/src/lib.rs#L286-L346)
