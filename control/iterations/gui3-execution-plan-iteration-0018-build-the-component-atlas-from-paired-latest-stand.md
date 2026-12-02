# GUI3 Iteration 0018

## Build a component Atlas from paired Latest Standard and Dev packages

Deliver 16 individually addressable working components across 50 specified states within the existing Atlas. A reviewer can start at a VS Code workbench region or an ArtCraft engineering view, operate a real package export, inspect its TSX and open the matching package demo in either root.  
[Open the v12 Atlas app](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) · [Download its offline preview and TSX source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Container-Catalog-Dev-Preview-2026-12-02.zip)  
[Start kit with all 13 selected package/demo pairs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0018-Component-Atlas-Start-Kit.zip) · [Iteration workspace](0018) · [All four prompts](0018/GUI3-Iteration-0018-Four-Executor-Prompts.md)

## Baseline and release boundaries

The planning snapshot covers all 170 items under Latest Standard and 365 under Dev. It records 13 selected package/demo pairs under 52 separate Drive file IDs. Each package and each dedicated HTML matched its companion and the registered SHA-256. Shared-host Containers alpha.3 was verified separately in both roots.  
The published v12 Site records 213 container entries, including 203 reference containers and 10 live labs, 915 rendered reference states and all 54 Chip-GW mappings. Its evidence records 18 Playwright workflows in each of Chromium and Firefox, four axe runs per engine and ten portion captures. These are the Site baseline. The selected npm Atlas Framework release is 0.1.0-alpha.1.  
Iteration 0015 has an integrated alpha.2 freeze awaiting an independent decision. The 0016 and 0017 executor folders contained assignments at planning readback. Start 0018 on the selected packages and published v12 source. Consume a newly filed prior result only after reconciling its owner, scope and hash.  
[Live handoff history](gui3-iteration-handoffs-status-and-evidence.md) · [Search prior outputs](GUI3-Iteration-History.html) · [History JSON](GUI3-Iteration-History.json) · [0015 freeze](0015/executor-04/04-integrated-freeze.json) · [0016 plan](gui3-execution-plan-iteration-0016-vs-code-workbench-coverage-and-artcraft-canvas-con.md)

## Four parallel starts

[01 · Gemini Carbon A · Workbench controls in VS Code containers](0018/01-gemini-carbon-a-workbench-controls-and-keyboard-interaction/gui3-iteration-0018-executor-01-gemini-carbon-a-workbench-controls-and-keyboard-inter.md) · [Output folder](0018/01-gemini-carbon-a-workbench-controls-and-keyboard-interaction)  
File 01-workbench-contract.json and a runnable stand-alone TSX preview for at least IconButton and CommandPalette. Use contracts/component-targets.json and component-contribution.ts. Work starts from the selected workbench controls and package demos in the kit.  
[02 · Gemini Carbon B · Engineering controls and ArtCraft inspector](0018/02-gemini-carbon-b-engineering-components-and-artcraft-inspector/gui3-iteration-0018-executor-02-gemini-carbon-b-engineering-components-and-artcraft-i.md) · [Output folder](0018/02-gemini-carbon-b-engineering-components-and-artcraft-inspector)  
File 02-engineering-contract.json and a runnable stand-alone TSX preview for Tree and NumericField. Use the selected Tree, Forms and shared-host alpha.3 in an isolated consumer. Include fixtures for an invalid draft and selecting a real layer.  
[03 · Claude Opus 5.5 · Independent script, browser and visual evidence](0018/03-claude-opus-5.5-independent-component-and-paired-root-verificat/gui3-iteration-0018-executor-03-claude-opus-5.5-independent-component-and-paired-root.md) · [Output folder](0018/03-claude-opus-5.5-independent-component-and-paired-root-verificat)  
File 03-preflight.json with the clean paired-register replay, a two-engine baseline on v12, and an exercised deliberately failing component fixture. The supplied prior v12 results give a comparison. Re-run the baseline and keep your new evidence separate.  
[04 · GPT Sol 6.2 · Atlas integration, history and paired-root closeout](0018/04-gpt-sol-6.2-component-atlas-integration-and-paired-root-closeou/gui3-iteration-0018-executor-04-gpt-sol-6.2-component-atlas-integration-and-paired-ro.md) · [Output folder](0018/04-gpt-sol-6.2-component-atlas-integration-and-paired-root-closeou)  
File 04-host-preview.zip and 04-paired-preflight.json from a clean v12 source checkout and both live root indexes. Implement directory, router and import slots against two explicitly labeled sample fixtures. Scaffold counts stay outside the component acceptance total.

## What users will see

Workbench — IconButton, ToggleButton, SplitButton, Combobox, Tooltip, Popover, Tabs and CommandPalette. Editor actions, title-bar commands, status-bar help, quick input and focus return supply familiar interaction tests.  
Engineering — Tree, NumericField, HexAddressField, ArrayField, PropertyInspector, DataGrid, LineChart and Heatmap. The cross-component journey follows an ArtCraft layer into a validated property change and back to the workbench.  
Use a stable \#component=\<id\>\&state=\<id\> URL that survives reload, Back and Forward. Keep \#container=… and existing package routes compatible. Every record connects a live public export, copyable TSX usage, its containing workbench region, the selected package version and both roots’ installer and dedicated-demo links.  
Use compact Code-OSS geometry, the selected Codicons and vscode-\* CSS variables. Exercise GitHub Light Default, One Dark Pro and both supported high-contrast themes. The inspector sits beside the editor on wide screens and beneath it on narrow screens. Preserve a visible keyboard focus path.

## Use every area in Latest Standard

The source-to-use CSV maps all 170 current items, including all 17 top-level folders and five loose files, to concrete purposes and Dev items or accountable owners. Its link-meaning column distinguishes verified package pairs, matching names for investigation, and references to a governing owner.  
Geometry, theme, icons, commands and lint — Standards, Tokens, Icons, UX Core and Lint establish container sizes, icon semantics, visual states, keyboard focus and command IDs.  
Working components — Primitives, Containers, Tree, Forms, Table and Charts provide the public exports. The nested ECharts bridge retains its distinct package identity. Each selected installer has a dedicated Atlas.  
Host and evidence — Atlas Framework owns the existing package contract; QA, conventions coverage and developer tools supply clean-consumer, script, browser and visual checks.  
Specs and distribution — Plans/specs identify released, planned and held nodes. Releases, the index and four top-level distribution/reviewer archives provide the source, comparison edition and reproducible release identities. All 365 observed Dev items are in the inventory, including extra candidates and reference material.

## Keep Latest Standard and Dev paired on every change

01 and 02 submit dual-root identifiers with their components. 04 checks both live roots at intake and closeout. For selected changes, record candidate and consumer identities, dedicated-demo hashes, host scope, owner decision and both index links in one reconciliation. For Dev-only work, explicitly record the current Latest selection and why the new artifact is scoped to Dev. When filing is interrupted, record the incomplete side and rerun the readback before declaring synchronization.  
The existing Distribution, Demo Atlases, Root sync and Refresh tabs are authoritative. The daily 09:00 Vietnam-time check reports new drift and recovery. The integration owner performs an immediate check after each change.  
[Latest Standard](../../latest-standard) · [Dev](../../dev) · [Distribution and Demo Atlases](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) · [Root sync](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
[Release index](../../latest-standard/00.-gui3-latest-standard-release-index.md) · [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md) · [Standing Control procedure](../00-start-here-what-may-enter-gui3-latest-standard.md)

## Evidence and decision to ship

Require all 16 public-export specimens, 50 addressable states, command/value/focus assertions in both browsers, one portion screenshot per component per browser and the four named workbench/inspector views. Record four-theme and 320/960/1440 CSS pixel coverage. Re-run current regression and compatibility gates. Keep script checks, UI journeys, accessibility scans and visual comparisons separately reportable.  
01/02 modules → 04 integrated freeze → 03 independent decision on the exact source/demo hashes → 04 scoped publication and paired readback. Only that final join needs peers. A partial result stays identifiable by scope and can be picked up by the next iterator.  
Preserve standalone Containers alpha.5, shared Charts/Tree/Table/Forms host alpha.3, the separate 5.6.1 bridge nested once under Latest Charts, Icons as reference, and the N12 Patterns hold. Keep M6-Table, M6-Charts and M7 at their last recorded owner decisions. Latest Atlas Framework stays at 0.1.0-alpha.1 until the applicable release decision changes it.  
Use the existing reference tests and browser harness. New visual baselines carry capture metadata. A fresh screenshot becomes a regression comparison only after a matched prior image exists.  
For each artifact file, record owner, output URL, byte count, SHA-256, parent source commit, supported scope and reproduction command. Separate scripts, browser interactions and screenshot evidence. Record FAILED, BLOCKED or NOT RUN with the actual case and reason. Record old-version, Site/Dev and selected-release statuses separately.

## Open the sources

[Latest specifications](../../latest-standard/gui3-plans-specs/00.-gui3-master-small-repo-delivery-index-foundation-specs-n00-n02-n04.md) · [Container reference](../../ideas/refs/chip-gw-bench-architecture--vscode-gui3-workbench-demo) · [v12 source with offline preview](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Container-Catalog-Dev-Preview-2026-12-02.zip) · [r5 Git recovery parts](0013/shared-input-r5-full-git-bundle-in-four-parts-for-independent-repl)  
Planning status — 4 assignments ready. The 16 new components, their browser results, the integrated freeze and the independent verdict are pending executor delivery.
