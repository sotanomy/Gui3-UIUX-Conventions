# GUI3 Iteration 0018 · Four parallel executor prompts

Paste one prompt into each named executor session. All four can start immediately. Only the final decision needs the integrated freeze.

[Iteration workspace](https://drive.google.com/drive/folders/1EyWjeUUVDMfcK-4BU6Z_CFfCoCnjMsud) · [0018 execution plan](https://docs.google.com/document/d/1D0xYnkbuG_zlP-UQdinVeueA6s1GRpsH3T17qhxgFXY/edit?usp=drivesdk) · [Start kit](https://drive.google.com/file/d/1Mh6OOMrM94Kkg9Ut_pu4-Ln8Bgby4aql/view?usp=drivesdk)

[Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [Dev](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq) · [Distribution and Demo Atlases](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit) · [Root sync](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=806345071)

---

## 01 · Gemini Carbon A · Workbench controls in VS Code containers

[Full assignment](https://docs.google.com/document/d/1hhP5q4qTC9dZJxGdZvFYv_m9hvCISCHlQkjWqddvBAc/edit?usp=drivesdk)

Execute GUI3 Iteration 0018 as Executor 01, Gemini Carbon A. Work only in your assigned source scope and file outputs in your executor folder.

[Iteration workspace](https://drive.google.com/drive/folders/1EyWjeUUVDMfcK-4BU6Z_CFfCoCnjMsud) · [0018 execution plan](https://docs.google.com/document/d/1D0xYnkbuG_zlP-UQdinVeueA6s1GRpsH3T17qhxgFXY/edit?usp=drivesdk) · [Start kit](https://drive.google.com/file/d/1Mh6OOMrM94Kkg9Ut_pu4-Ln8Bgby4aql/view?usp=drivesdk) · [File 01 outputs here](https://drive.google.com/drive/folders/1zM3-sk6ahl4qo_7eMw2fGrJQhAVsGdm3)

[Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [Dev](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq) · [Distribution and Demo Atlases](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit) · [Root sync](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=806345071)

[Open the v12 Atlas app](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [Download its offline preview and TSX source](https://drive.google.com/file/d/1McKiXxW7gzA8AD2Z2x-MkuuPsS-fdpvM/view)

[Live handoff history](https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit) · [Search prior outputs](https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view) · [History JSON](https://drive.google.com/file/d/1cNLJi3elylA77lKgn3JKujvd4xYuBB62/view)

### First independent deliverable

File 01-workbench-contract.json and a runnable stand-alone TSX preview for at least IconButton and CommandPalette. Use contracts/component-targets.json and component-contribution.ts. Work starts from the selected workbench controls and package demos in the kit.

Start now from the kit, the selected files and the v12 demo. Post your first deliverable before consuming a sibling handoff. When a peer delivers late, check the actual file, owner, scope and digest before using it. Leave an explicit PENDING or HOLD for the remaining join.

### Build eight distinct fixtures

Own component-atlas/workbench/** and role-specific tests in that folder. Import IconButton, ToggleButton, SplitButton, Combobox, Tooltip and Popover from the selected Primitives package. Import Tabs and CommandPalette from the standalone Containers package. Keep those components in an isolated host. Read public package exports before wiring actions.

### Exercise the workbench

Show title-bar split action, status tooltip, editor tabs, quick input, view toggles, a focusable icon command and overlay dismissal. Bind actions to a small public command adapter. Reuse 0017 title/status command IDs when an owner-approved mapping is available. Keep the adapter local until integration.

### Deliver the contribution

File 01-workbench.patch or scoped source ZIP, its component manifest, TSX snippets, operator command and 01-handoff.json. Supply a stable selector, keyboard action, expected semantic result and focus destination for every state. Include a crop for the title-bar and status-bar entry points.

### Component acceptance cases

IconButton in codeoss.editor-actions — Click or press Enter on a named icon action. The same command ID is emitted once. The disabled state suppresses it. States: ready, focused, disabled.

ToggleButton in codeoss.view-actions — Toggle a view option with Space and toggle again. The controlled value, accessible pressed state and restored value agree. States: off, on, restored.

SplitButton in codeoss.title-bar — Use the primary action, then select a different menu action. The command log distinguishes the primary and menu IDs and restores focus. States: ready, menu-open, chosen.

Combobox in codeoss.quick-pick — Type a filter, navigate the results and accept one. Only the accepted option commits. A no-match query has a visible empty result. States: closed, filtered, empty, committed.

Tooltip in codeoss.status-bar — Focus a status action, read its description and dismiss it. The action stays reachable and the tooltip does not intercept keyboard focus. States: hidden, focused-visible, dismissed.

Popover in codeoss.context-view — Open a control in a popover, act inside it and dismiss with Escape. The value is preserved, Escape dismisses, and focus returns to its trigger. States: closed, open, returned.

Tabs in codeoss.editor-tabs — Use arrows and the package activation contract to choose an editor tab. Selection, panel identity and roving focus match the package contract. States: first-active, second-focused, second-active.

CommandPalette in codeoss.command-palette — Open the picker, filter and invoke one command, then reopen and cancel. The chosen command runs once and dismissal restores the invoker. States: open, filtered, invoked, cancelled.

### Interface and package constraints

Use a stable #component=<id>&state=<id> URL that survives reload, Back and Forward. Keep #container=… and existing package routes compatible. Every record connects a live public export, copyable TSX usage, its containing workbench region, the selected package version and both roots’ installer and dedicated-demo links.

Use compact Code-OSS geometry, the selected Codicons and vscode-* CSS variables. Exercise GitHub Light Default, One Dark Pro and both supported high-contrast themes. The inspector sits beside the editor on wide screens and beneath it on narrow screens. Preserve a visible keyboard focus path.

Preserve standalone Containers alpha.5, shared Charts/Tree/Table/Forms host alpha.3, the separate 5.6.1 bridge nested once under Latest Charts, Icons as reference, and the N12 Patterns hold. Keep M6-Table, M6-Charts and M7 at their last recorded owner decisions. Latest Atlas Framework stays at 0.1.0-alpha.1 until the applicable release decision changes it.

For each artifact file, record owner, output URL, byte count, SHA-256, parent source commit, supported scope and reproduction command. Separate scripts, browser interactions and screenshot evidence. Record FAILED, BLOCKED or NOT RUN with the actual case and reason. Record old-version, Site/Dev and selected-release statuses separately.

### Inputs and release authority

The planning snapshot covers all 170 items under Latest Standard and 365 under Dev. It records 13 selected package/demo pairs under 52 separate Drive file IDs. Each package and each dedicated HTML matched its companion and the registered SHA-256. Shared-host Containers alpha.3 was verified separately in both roots.

[Release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) · [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) · [Control filing rules](https://docs.google.com/document/d/1KM8yknhXw7X4plPuk8q6rUGPU7VZQvdzdLpcgkjrwUk/edit) · [Latest plans and specifications](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) · [Engineering reference collection](https://drive.google.com/drive/folders/1fxuvLhKHfBjrPRUGrq65v5nVv5nySJre)

Run python checks/verify-paired-atlas.py --self-test from the extracted kit. Read inputs/prior-iteration-history.json and reopen the live history before closeout. The v12 handoff ZIP is 2,547,202 bytes, SHA-256 56faffbb1d082c8137965e5ca2c5414001623830d0b83d159e44b5fde5c1ebdd.


---

## 02 · Gemini Carbon B · Engineering controls and ArtCraft inspector

[Full assignment](https://docs.google.com/document/d/1skCWpuwAwB8WAzh189HAuKe4CDv5kzZKBRPgJ877Iwk/edit?usp=drivesdk)

Execute GUI3 Iteration 0018 as Executor 02, Gemini Carbon B. Work only in your assigned source scope and file outputs in your executor folder.

[Iteration workspace](https://drive.google.com/drive/folders/1EyWjeUUVDMfcK-4BU6Z_CFfCoCnjMsud) · [0018 execution plan](https://docs.google.com/document/d/1D0xYnkbuG_zlP-UQdinVeueA6s1GRpsH3T17qhxgFXY/edit?usp=drivesdk) · [Start kit](https://drive.google.com/file/d/1Mh6OOMrM94Kkg9Ut_pu4-Ln8Bgby4aql/view?usp=drivesdk) · [File 02 outputs here](https://drive.google.com/drive/folders/1fIdLLHvUeKI3Y7dlwM4vut7MqVQySnOG)

[Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [Dev](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq) · [Distribution and Demo Atlases](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit) · [Root sync](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=806345071)

[Open the v12 Atlas app](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [Download its offline preview and TSX source](https://drive.google.com/file/d/1McKiXxW7gzA8AD2Z2x-MkuuPsS-fdpvM/view)

[Live handoff history](https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit) · [Search prior outputs](https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view) · [History JSON](https://drive.google.com/file/d/1cNLJi3elylA77lKgn3JKujvd4xYuBB62/view)

### First independent deliverable

File 02-engineering-contract.json and a runnable stand-alone TSX preview for Tree and NumericField. Use the selected Tree, Forms and shared-host alpha.3 in an isolated consumer. Include fixtures for an invalid draft and selecting a real layer.

Start now from the kit, the selected files and the v12 demo. Post your first deliverable before consuming a sibling handoff. When a peer delivers late, check the actual file, owner, scope and digest before using it. Leave an explicit PENDING or HOLD for the remaining join.

### Build eight distinct fixtures

Own component-atlas/engineering/** and local tests. Import Tree, NumericField, HexAddressField, ArrayField, PropertyInspector, DataGrid, LineChart and Heatmap from their selected packages. Isolate Containers alpha.3 and the single offline Charts bridge. Keep the exact public package names and documented contracts.

### Build an engineering journey

Use the real controls to select an ArtCraft layer, edit an inspector value, reveal and repair a validation error, preserve selection across a layout change and restore focus. Also exercise a numeric zero row identity in the grid, chart values, and no-data/sparse chart fixtures. Label app-level compositions and show which exported controls they use.

### Deliver the contribution

File 02-engineering.patch or scoped source ZIP, deterministic fixtures, the TSX snippets, a two-engine smoke run and 02-handoff.json. Include a portion screenshot of the property inspector and of the grid/chart action. Put unsupported behavior in the gap list with the responsible owner.

### Component acceptance cases

Tree in artcraft.layer-stack — Expand a group, select a child with the keyboard and collapse the group. Selected identity and visible focus are recorded across expansion and collapse. States: collapsed, expanded, child-selected.

NumericField in gui3.decision-inspector — Enter an invalid value, correct it and commit. An invalid draft cannot change the committed engineering value. States: valid, invalid-draft, corrected.

HexAddressField in gui3.source-browser — Enter a malformed address, then commit a valid hexadecimal address. The validation feedback is associated with the field and the final value matches the public API. States: initial, invalid-draft, committed.

ArrayField in artcraft.layer-stack — Add an item and remove a different item using its controls. The intended identities and remaining values agree after both operations. States: initial, added, removed.

PropertyInspector in artcraft.shot-framer — Edit a property, expose a validation error and focus its field from the summary. The invalid draft and focus target survive the inspector layout change. States: clean, invalid, corrected.

DataGrid in gui3.routing-matrix — Select two signal rows, including the row whose ID is zero, and inspect the selection. The selected set and inspector agree after sorting. Both IDs survive reordering. States: initial, multiselected, sorted.

LineChart in gui3.sequence-lanes — Inspect a sample, then switch the fixture to a no-data trace. The inspected value and accessible summary agree with the fixture. Empty state is distinct. States: populated, inspected, empty.

Heatmap in gui3.topology-canvas — Inspect a matrix cell, change the fixture to sparse data, then restore it. The cell value and accessible summary track the selected fixture. States: populated, sparse, restored.

### Interface and package constraints

Use a stable #component=<id>&state=<id> URL that survives reload, Back and Forward. Keep #container=… and existing package routes compatible. Every record connects a live public export, copyable TSX usage, its containing workbench region, the selected package version and both roots’ installer and dedicated-demo links.

Use compact Code-OSS geometry, the selected Codicons and vscode-* CSS variables. Exercise GitHub Light Default, One Dark Pro and both supported high-contrast themes. The inspector sits beside the editor on wide screens and beneath it on narrow screens. Preserve a visible keyboard focus path.

Preserve standalone Containers alpha.5, shared Charts/Tree/Table/Forms host alpha.3, the separate 5.6.1 bridge nested once under Latest Charts, Icons as reference, and the N12 Patterns hold. Keep M6-Table, M6-Charts and M7 at their last recorded owner decisions. Latest Atlas Framework stays at 0.1.0-alpha.1 until the applicable release decision changes it.

For each artifact file, record owner, output URL, byte count, SHA-256, parent source commit, supported scope and reproduction command. Separate scripts, browser interactions and screenshot evidence. Record FAILED, BLOCKED or NOT RUN with the actual case and reason. Record old-version, Site/Dev and selected-release statuses separately.

### Inputs and release authority

The planning snapshot covers all 170 items under Latest Standard and 365 under Dev. It records 13 selected package/demo pairs under 52 separate Drive file IDs. Each package and each dedicated HTML matched its companion and the registered SHA-256. Shared-host Containers alpha.3 was verified separately in both roots.

[Release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) · [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) · [Control filing rules](https://docs.google.com/document/d/1KM8yknhXw7X4plPuk8q6rUGPU7VZQvdzdLpcgkjrwUk/edit) · [Latest plans and specifications](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) · [Engineering reference collection](https://drive.google.com/drive/folders/1fxuvLhKHfBjrPRUGrq65v5nVv5nySJre)

Run python checks/verify-paired-atlas.py --self-test from the extracted kit. Read inputs/prior-iteration-history.json and reopen the live history before closeout. The v12 handoff ZIP is 2,547,202 bytes, SHA-256 56faffbb1d082c8137965e5ca2c5414001623830d0b83d159e44b5fde5c1ebdd.


---

## 03 · Claude Opus 5.5 · Independent script, browser and visual evidence

[Full assignment](https://docs.google.com/document/d/1nI0EllYma_x8sc7uHgsKlFgKkiIiUbFToWTr_29-ePk/edit?usp=drivesdk)

Execute GUI3 Iteration 0018 as Executor 03, Claude Opus 5.5. Work only in your assigned source scope and file outputs in your executor folder.

[Iteration workspace](https://drive.google.com/drive/folders/1EyWjeUUVDMfcK-4BU6Z_CFfCoCnjMsud) · [0018 execution plan](https://docs.google.com/document/d/1D0xYnkbuG_zlP-UQdinVeueA6s1GRpsH3T17qhxgFXY/edit?usp=drivesdk) · [Start kit](https://drive.google.com/file/d/1Mh6OOMrM94Kkg9Ut_pu4-Ln8Bgby4aql/view?usp=drivesdk) · [File 03 outputs here](https://drive.google.com/drive/folders/1hY5IqXjqeoFJFbzJostypnzvdMpcX7oI)

[Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [Dev](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq) · [Distribution and Demo Atlases](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit) · [Root sync](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=806345071)

[Open the v12 Atlas app](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [Download its offline preview and TSX source](https://drive.google.com/file/d/1McKiXxW7gzA8AD2Z2x-MkuuPsS-fdpvM/view)

[Live handoff history](https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit) · [Search prior outputs](https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view) · [History JSON](https://drive.google.com/file/d/1cNLJi3elylA77lKgn3JKujvd4xYuBB62/view)

### First independent deliverable

File 03-preflight.json with the clean paired-register replay, a two-engine baseline on v12, and an exercised deliberately failing component fixture. The supplied prior v12 results give a comparison. Re-run the baseline and keep your new evidence separate.

Start now from the kit, the selected files and the v12 demo. Post your first deliverable before consuming a sibling handoff. When a peer delivers late, check the actual file, owner, scope and digest before using it. Leave an explicit PENDING or HOLD for the remaining join.

### Define separate coverage lanes

Own component-atlas-qa/** and 03 evidence. Run the released r5 script and Playwright reference project using its documented clean entry points; record what actually ran. Then check the v12 container route baseline and the additive component targets separately. No new Storybook dependency is required. Existing stories can supply fixtures after a Playwright assertion verifies the behavior.

### Author the independent checks

Independently test all 16 target deep links and their 50 listed state routes in Chromium and Firefox. For each component in each engine assert its named action, accessible name/state, focus and value. Test reload, Back/Forward, unknown IDs, keyboard Escape/focus return, grid identity zero, the separate host versions and bridge identity. Run axe on representative component, overlay, inspector and shared-host views.

### Capture portions and compare

Capture a locator-scoped screenshot for each component in each engine, plus title, status, ArtCraft inspector and narrow high-contrast journeys. Log engine, viewport, theme, state, selector and digest. Use a stable viewport and fonts for genuine reference pairs. Label new crops as baselines. Report pixel deltas only for like-for-like before/after pairs. Check 1440, 960 and 320 CSS px; cover both high-contrast themes and both regular themes across representative cases.

### Issue the independent decision

Run the eight kit negatives and add an independent failure for a missing emitted command or an incorrect focus target. When 04 provides exact candidate bytes, rerun the full matrix. File 03-independent-decision.json with ACCEPT or HOLD bound to source and demo SHA-256, case-level results and failed/untested scope. Keep preflight separate from the decision.

### Interface and package constraints

Use a stable #component=<id>&state=<id> URL that survives reload, Back and Forward. Keep #container=… and existing package routes compatible. Every record connects a live public export, copyable TSX usage, its containing workbench region, the selected package version and both roots’ installer and dedicated-demo links.

Use compact Code-OSS geometry, the selected Codicons and vscode-* CSS variables. Exercise GitHub Light Default, One Dark Pro and both supported high-contrast themes. The inspector sits beside the editor on wide screens and beneath it on narrow screens. Preserve a visible keyboard focus path.

Preserve standalone Containers alpha.5, shared Charts/Tree/Table/Forms host alpha.3, the separate 5.6.1 bridge nested once under Latest Charts, Icons as reference, and the N12 Patterns hold. Keep M6-Table, M6-Charts and M7 at their last recorded owner decisions. Latest Atlas Framework stays at 0.1.0-alpha.1 until the applicable release decision changes it.

For each artifact file, record owner, output URL, byte count, SHA-256, parent source commit, supported scope and reproduction command. Separate scripts, browser interactions and screenshot evidence. Record FAILED, BLOCKED or NOT RUN with the actual case and reason. Record old-version, Site/Dev and selected-release statuses separately.

### Inputs and release authority

The planning snapshot covers all 170 items under Latest Standard and 365 under Dev. It records 13 selected package/demo pairs under 52 separate Drive file IDs. Each package and each dedicated HTML matched its companion and the registered SHA-256. Shared-host Containers alpha.3 was verified separately in both roots.

[Release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) · [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) · [Control filing rules](https://docs.google.com/document/d/1KM8yknhXw7X4plPuk8q6rUGPU7VZQvdzdLpcgkjrwUk/edit) · [Latest plans and specifications](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) · [Engineering reference collection](https://drive.google.com/drive/folders/1fxuvLhKHfBjrPRUGrq65v5nVv5nySJre)

Run python checks/verify-paired-atlas.py --self-test from the extracted kit. Read inputs/prior-iteration-history.json and reopen the live history before closeout. The v12 handoff ZIP is 2,547,202 bytes, SHA-256 56faffbb1d082c8137965e5ca2c5414001623830d0b83d159e44b5fde5c1ebdd.


---

## 04 · GPT Sol 6.2 · Atlas integration, history and paired-root closeout

[Full assignment](https://docs.google.com/document/d/14hN6vXaBlII6jmhk8DMlx551haAn-vDphTJOfF-C38Y/edit?usp=drivesdk)

Execute GUI3 Iteration 0018 as Executor 04, GPT Sol 6.2. Work only in your assigned source scope and file outputs in your executor folder.

[Iteration workspace](https://drive.google.com/drive/folders/1EyWjeUUVDMfcK-4BU6Z_CFfCoCnjMsud) · [0018 execution plan](https://docs.google.com/document/d/1D0xYnkbuG_zlP-UQdinVeueA6s1GRpsH3T17qhxgFXY/edit?usp=drivesdk) · [Start kit](https://drive.google.com/file/d/1Mh6OOMrM94Kkg9Ut_pu4-Ln8Bgby4aql/view?usp=drivesdk) · [File 04 outputs here](https://drive.google.com/drive/folders/19TwRcsSWXWPBi3pQvCb0xB9h8311HHls)

[Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [Dev](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq) · [Distribution and Demo Atlases](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit) · [Root sync](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=806345071)

[Open the v12 Atlas app](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [Download its offline preview and TSX source](https://drive.google.com/file/d/1McKiXxW7gzA8AD2Z2x-MkuuPsS-fdpvM/view)

[Live handoff history](https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit) · [Search prior outputs](https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view) · [History JSON](https://drive.google.com/file/d/1cNLJi3elylA77lKgn3JKujvd4xYuBB62/view)

### First independent deliverable

File 04-host-preview.zip and 04-paired-preflight.json from a clean v12 source checkout and both live root indexes. Implement directory, router and import slots against two explicitly labeled sample fixtures. Scaffold counts stay outside the component acceptance total.

Start now from the kit, the selected files and the v12 demo. Post your first deliverable before consuming a sibling handoff. When a peer delivers late, check the actual file, owner, scope and digest before using it. Leave an explicit PENDING or HOLD for the remaining join.

### Integrate the public demo

Own the shared Atlas route, navigation, contribution loader and aggregate manifests. Add a Components entry alongside Containers. Offer search by component, package, host and state. Open from a container into its controls and back to that exact region. Mount the two package stacks in isolated host boundaries. Retain the 213 container routes, 915 authored state renders, 54 reference mappings and previous labs.

### Apply the paired-root contract

Use inputs/latest-source-coverage.csv and inputs/paired-roots.json to resolve every current Latest item to a use and Dev route. Refresh both roots including pagination and current decisions. Classify each change as selected pair, standalone/shared compatibility, Dev candidate, reference, held, distribution, or tooling. After filing, reopen both indexes and the existing Distribution, Demo Atlases, Root sync and Refresh tabs. Confirm the package and HTML identities for both owners.

### Freeze and preserve history

Integrate the scoped 01 and 02 assets against verified digests. File 04-integrated-freeze.json with commit, approved scope, artifact URLs, sizes, hashes, test commands and screenshot index; provide that exact freeze to 03. Carry every prior iterator’s status and output links forward. Reopen 0015 for the independent alpha.2 decision and 0016/0017 for late owner deliverables. Preserve separate reference, Site and package claims.

### Close and publish within scope

After 03 signs the same source and demo hashes, update the Dev owner and shared Atlas Site candidate as authorized and smoke-test the live deep links, title/status paths and offline package demos. File 04-paired-readback.json with before/after status per root, the Sheet rows, live Site version and hashes, plus 04-closeout.md. A Dev/Site update can ship independently of an npm promotion. Promotion to Latest requires its own named owner decision, scope, exact bytes, dedicated demo and release-index readback. A failed or absent verdict stays in Dev/Control with its owner and next action.

### Interface and package constraints

Use a stable #component=<id>&state=<id> URL that survives reload, Back and Forward. Keep #container=… and existing package routes compatible. Every record connects a live public export, copyable TSX usage, its containing workbench region, the selected package version and both roots’ installer and dedicated-demo links.

Use compact Code-OSS geometry, the selected Codicons and vscode-* CSS variables. Exercise GitHub Light Default, One Dark Pro and both supported high-contrast themes. The inspector sits beside the editor on wide screens and beneath it on narrow screens. Preserve a visible keyboard focus path.

Preserve standalone Containers alpha.5, shared Charts/Tree/Table/Forms host alpha.3, the separate 5.6.1 bridge nested once under Latest Charts, Icons as reference, and the N12 Patterns hold. Keep M6-Table, M6-Charts and M7 at their last recorded owner decisions. Latest Atlas Framework stays at 0.1.0-alpha.1 until the applicable release decision changes it.

For each artifact file, record owner, output URL, byte count, SHA-256, parent source commit, supported scope and reproduction command. Separate scripts, browser interactions and screenshot evidence. Record FAILED, BLOCKED or NOT RUN with the actual case and reason. Record old-version, Site/Dev and selected-release statuses separately.

### Inputs and release authority

The planning snapshot covers all 170 items under Latest Standard and 365 under Dev. It records 13 selected package/demo pairs under 52 separate Drive file IDs. Each package and each dedicated HTML matched its companion and the registered SHA-256. Shared-host Containers alpha.3 was verified separately in both roots.

[Release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) · [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) · [Control filing rules](https://docs.google.com/document/d/1KM8yknhXw7X4plPuk8q6rUGPU7VZQvdzdLpcgkjrwUk/edit) · [Latest plans and specifications](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) · [Engineering reference collection](https://drive.google.com/drive/folders/1fxuvLhKHfBjrPRUGrq65v5nVv5nySJre)

Run python checks/verify-paired-atlas.py --self-test from the extracted kit. Read inputs/prior-iteration-history.json and reopen the live history before closeout. The v12 handoff ZIP is 2,547,202 bytes, SHA-256 56faffbb1d082c8137965e5ca2c5414001623830d0b83d159e44b5fde5c1ebdd.

