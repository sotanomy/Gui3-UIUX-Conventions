# Executor 02 · Gemini Carbon B

## Engineering controls and ArtCraft inspector

Execute GUI3 Iteration 0018 as Executor 02, Gemini Carbon B. Work only in your assigned source scope and file outputs in your executor folder.  
[Iteration workspace](..) · [0018 execution plan](../../gui3-execution-plan-iteration-0018-build-the-component-atlas-from-paired-latest-stand.md) · [Start kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0018-Component-Atlas-Start-Kit.zip) · [File 02 outputs here](.)  
[Latest Standard](../../../../latest-standard) · [Dev](../../../../dev) · [Distribution and Demo Atlases](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) · [Root sync](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
[Open the v12 Atlas app](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [Download its offline preview and TSX source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Container-Catalog-Dev-Preview-2026-12-02.zip)  
[Live handoff history](../../gui3-iteration-handoffs-status-and-evidence.md) · [Search prior outputs](../../GUI3-Iteration-History.html) · [History JSON](../../GUI3-Iteration-History.json)

## First independent deliverable

File 02-engineering-contract.json and a runnable stand-alone TSX preview for Tree and NumericField. Use the selected Tree, Forms and shared-host alpha.3 in an isolated consumer. Include fixtures for an invalid draft and selecting a real layer.  
Start now from the kit, the selected files and the v12 demo. Post your first deliverable before consuming a sibling handoff. When a peer delivers late, check the actual file, owner, scope and digest before using it. Leave an explicit PENDING or HOLD for the remaining join.

## Build eight distinct fixtures

Own component-atlas/engineering/\*\* and local tests. Import Tree, NumericField, HexAddressField, ArrayField, PropertyInspector, DataGrid, LineChart and Heatmap from their selected packages. Isolate Containers alpha.3 and the single offline Charts bridge. Keep the exact public package names and documented contracts.

## Build an engineering journey

Use the real controls to select an ArtCraft layer, edit an inspector value, reveal and repair a validation error, preserve selection across a layout change and restore focus. Also exercise a numeric zero row identity in the grid, chart values, and no-data/sparse chart fixtures. Label app-level compositions and show which exported controls they use.

## Deliver the contribution

File 02-engineering.patch or scoped source ZIP, deterministic fixtures, the TSX snippets, a two-engine smoke run and 02-handoff.json. Include a portion screenshot of the property inspector and of the grid/chart action. Put unsupported behavior in the gap list with the responsible owner.

## Component acceptance cases

Tree in artcraft.layer-stack — Expand a group, select a child with the keyboard and collapse the group. Selected identity and visible focus are recorded across expansion and collapse. States: collapsed, expanded, child-selected.  
NumericField in gui3.decision-inspector — Enter an invalid value, correct it and commit. An invalid draft cannot change the committed engineering value. States: valid, invalid-draft, corrected.  
HexAddressField in gui3.source-browser — Enter a malformed address, then commit a valid hexadecimal address. The validation feedback is associated with the field and the final value matches the public API. States: initial, invalid-draft, committed.  
ArrayField in artcraft.layer-stack — Add an item and remove a different item using its controls. The intended identities and remaining values agree after both operations. States: initial, added, removed.  
PropertyInspector in artcraft.shot-framer — Edit a property, expose a validation error and focus its field from the summary. The invalid draft and focus target survive the inspector layout change. States: clean, invalid, corrected.  
DataGrid in gui3.routing-matrix — Select two signal rows, including the row whose ID is zero, and inspect the selection. The selected set and inspector agree after sorting. Both IDs survive reordering. States: initial, multiselected, sorted.  
LineChart in gui3.sequence-lanes — Inspect a sample, then switch the fixture to a no-data trace. The inspected value and accessible summary agree with the fixture. Empty state is distinct. States: populated, inspected, empty.  
Heatmap in gui3.topology-canvas — Inspect a matrix cell, change the fixture to sparse data, then restore it. The cell value and accessible summary track the selected fixture. States: populated, sparse, restored.

## Interface and package constraints

Use a stable \#component=\<id\>\&state=\<id\> URL that survives reload, Back and Forward. Keep \#container=… and existing package routes compatible. Every record connects a live public export, copyable TSX usage, its containing workbench region, the selected package version and both roots’ installer and dedicated-demo links.  
Use compact Code-OSS geometry, the selected Codicons and vscode-\* CSS variables. Exercise GitHub Light Default, One Dark Pro and both supported high-contrast themes. The inspector sits beside the editor on wide screens and beneath it on narrow screens. Preserve a visible keyboard focus path.  
Preserve standalone Containers alpha.5, shared Charts/Tree/Table/Forms host alpha.3, the separate 5.6.1 bridge nested once under Latest Charts, Icons as reference, and the N12 Patterns hold. Keep M6-Table, M6-Charts and M7 at their last recorded owner decisions. Latest Atlas Framework stays at 0.1.0-alpha.1 until the applicable release decision changes it.  
For each artifact file, record owner, output URL, byte count, SHA-256, parent source commit, supported scope and reproduction command. Separate scripts, browser interactions and screenshot evidence. Record FAILED, BLOCKED or NOT RUN with the actual case and reason. Record old-version, Site/Dev and selected-release statuses separately.

## Inputs and release authority

The planning snapshot covers all 170 items under Latest Standard and 365 under Dev. It records 13 selected package/demo pairs under 52 separate Drive file IDs. Each package and each dedicated HTML matched its companion and the registered SHA-256. Shared-host Containers alpha.3 was verified separately in both roots.  
[Release index](../../../../latest-standard/00.-gui3-latest-standard-release-index.md) · [Dev index](../../../../dev/00.-gui3-dev-package-and-atlas-index.md) · [Control filing rules](../../../00-start-here-what-may-enter-gui3-latest-standard.md) · [Latest plans and specifications](../../../../latest-standard/gui3-plans-specs/00.-gui3-master-small-repo-delivery-index-foundation-specs-n00-n02-n04.md) · [Engineering reference collection](../../../../ideas/refs/chip-gw-bench-architecture--vscode-gui3-workbench-demo)  
Run python checks/verify-paired-atlas.py \--self-test from the extracted kit. Read inputs/prior-iteration-history.json and reopen the live history before closeout. The v12 handoff ZIP is 2,547,202 bytes, SHA-256 56faffbb1d082c8137965e5ca2c5414001623830d0b83d159e44b5fde5c1ebdd.
