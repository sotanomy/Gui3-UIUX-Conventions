# Executor 01 · Gemini Carbon A

## Workbench controls in VS Code containers

Execute GUI3 Iteration 0018 as Executor 01, Gemini Carbon A. Work only in your assigned source scope and file outputs in your executor folder.  
[Iteration workspace](..) · [0018 execution plan](../../gui3-execution-plan-iteration-0018-build-the-component-atlas-from-paired-latest-stand.md) · [Start kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0018-Component-Atlas-Start-Kit.zip) · [File 01 outputs here](.)  
[Latest Standard](../../../../latest-standard) · [Dev](../../../../dev) · [Distribution and Demo Atlases](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) · [Root sync](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
[Open the v12 Atlas app](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [Download its offline preview and TSX source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Container-Catalog-Dev-Preview-2026-12-02.zip)  
[Live handoff history](../../gui3-iteration-handoffs-status-and-evidence.md) · [Search prior outputs](../../GUI3-Iteration-History.html) · [History JSON](../../GUI3-Iteration-History.json)

## First independent deliverable

File 01-workbench-contract.json and a runnable stand-alone TSX preview for at least IconButton and CommandPalette. Use contracts/component-targets.json and component-contribution.ts. Work starts from the selected workbench controls and package demos in the kit.  
Start now from the kit, the selected files and the v12 demo. Post your first deliverable before consuming a sibling handoff. When a peer delivers late, check the actual file, owner, scope and digest before using it. Leave an explicit PENDING or HOLD for the remaining join.

## Build eight distinct fixtures

Own component-atlas/workbench/\*\* and role-specific tests in that folder. Import IconButton, ToggleButton, SplitButton, Combobox, Tooltip and Popover from the selected Primitives package. Import Tabs and CommandPalette from the standalone Containers package. Keep those components in an isolated host. Read public package exports before wiring actions.

## Exercise the workbench

Show title-bar split action, status tooltip, editor tabs, quick input, view toggles, a focusable icon command and overlay dismissal. Bind actions to a small public command adapter. Reuse 0017 title/status command IDs when an owner-approved mapping is available. Keep the adapter local until integration.

## Deliver the contribution

File 01-workbench.patch or scoped source ZIP, its component manifest, TSX snippets, operator command and 01-handoff.json. Supply a stable selector, keyboard action, expected semantic result and focus destination for every state. Include a crop for the title-bar and status-bar entry points.

## Component acceptance cases

IconButton in codeoss.editor-actions — Click or press Enter on a named icon action. The same command ID is emitted once. The disabled state suppresses it. States: ready, focused, disabled.  
ToggleButton in codeoss.view-actions — Toggle a view option with Space and toggle again. The controlled value, accessible pressed state and restored value agree. States: off, on, restored.  
SplitButton in codeoss.title-bar — Use the primary action, then select a different menu action. The command log distinguishes the primary and menu IDs and restores focus. States: ready, menu-open, chosen.  
Combobox in codeoss.quick-pick — Type a filter, navigate the results and accept one. Only the accepted option commits. A no-match query has a visible empty result. States: closed, filtered, empty, committed.  
Tooltip in codeoss.status-bar — Focus a status action, read its description and dismiss it. The action stays reachable and the tooltip does not intercept keyboard focus. States: hidden, focused-visible, dismissed.  
Popover in codeoss.context-view — Open a control in a popover, act inside it and dismiss with Escape. The value is preserved, Escape dismisses, and focus returns to its trigger. States: closed, open, returned.  
Tabs in codeoss.editor-tabs — Use arrows and the package activation contract to choose an editor tab. Selection, panel identity and roving focus match the package contract. States: first-active, second-focused, second-active.  
CommandPalette in codeoss.command-palette — Open the picker, filter and invoke one command, then reopen and cancel. The chosen command runs once and dismissal restores the invoker. States: open, filtered, invoked, cancelled.

## Interface and package constraints

Use a stable \#component=\<id\>\&state=\<id\> URL that survives reload, Back and Forward. Keep \#container=… and existing package routes compatible. Every record connects a live public export, copyable TSX usage, its containing workbench region, the selected package version and both roots’ installer and dedicated-demo links.  
Use compact Code-OSS geometry, the selected Codicons and vscode-\* CSS variables. Exercise GitHub Light Default, One Dark Pro and both supported high-contrast themes. The inspector sits beside the editor on wide screens and beneath it on narrow screens. Preserve a visible keyboard focus path.  
Preserve standalone Containers alpha.5, shared Charts/Tree/Table/Forms host alpha.3, the separate 5.6.1 bridge nested once under Latest Charts, Icons as reference, and the N12 Patterns hold. Keep M6-Table, M6-Charts and M7 at their last recorded owner decisions. Latest Atlas Framework stays at 0.1.0-alpha.1 until the applicable release decision changes it.  
For each artifact file, record owner, output URL, byte count, SHA-256, parent source commit, supported scope and reproduction command. Separate scripts, browser interactions and screenshot evidence. Record FAILED, BLOCKED or NOT RUN with the actual case and reason. Record old-version, Site/Dev and selected-release statuses separately.

## Inputs and release authority

The planning snapshot covers all 170 items under Latest Standard and 365 under Dev. It records 13 selected package/demo pairs under 52 separate Drive file IDs. Each package and each dedicated HTML matched its companion and the registered SHA-256. Shared-host Containers alpha.3 was verified separately in both roots.  
[Release index](../../../../latest-standard/00.-gui3-latest-standard-release-index.md) · [Dev index](../../../../dev/00.-gui3-dev-package-and-atlas-index.md) · [Control filing rules](../../../00-start-here-what-may-enter-gui3-latest-standard.md) · [Latest plans and specifications](../../../../latest-standard/gui3-plans-specs/00.-gui3-master-small-repo-delivery-index-foundation-specs-n00-n02-n04.md) · [Engineering reference collection](../../../../ideas/refs/chip-gw-bench-architecture--vscode-gui3-workbench-demo)  
Run python checks/verify-paired-atlas.py \--self-test from the extracted kit. Read inputs/prior-iteration-history.json and reopen the live history before closeout. The v12 handoff ZIP is 2,547,202 bytes, SHA-256 56faffbb1d082c8137965e5ca2c5414001623830d0b83d159e44b5fde5c1ebdd.
