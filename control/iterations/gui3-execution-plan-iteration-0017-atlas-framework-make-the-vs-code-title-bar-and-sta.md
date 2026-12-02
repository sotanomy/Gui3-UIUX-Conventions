# GUI3 Atlas Framework

## Iteration 0017 \| Working VS Code title bar and status bar

Implement a top bar that drives the workbench and a bottom bar that exposes actionable workspace and editor state. Verify both through the same app entry that users open today.  
[Copy all four executor prompts](0017/GUI3-Iteration-0017-Four-Executor-Prompts.md)     [Open the current Atlas](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html)     [See actual bar screenshots](0017/GUI3-0017-Title-and-Status-Bars.png)     [Iteration workspace](0017)     [Prior handoffs](gui3-iteration-handoffs-status-and-evidence.md)

# Where the functions are today

Released alpha.1 has Theme and Density at the top. The left Activity Bar owns Search cases and the Explorer/Inspector buttons. The 22 px footer updates the active group, case name and case count. Switching to Dialog focus return changed its text. The footer has zero actionable items in both tested widths and engines.  
Frozen 0015 alpha.2 adds Find state at the top. Pressing Enter focused Filter cases and states in its Explorer. After selecting Stored byte and pinning it, the bottom message became “Pinned Stored byte”. The initial footer shows 3 cases, 11 states and the package identity. Neither tested footer exposes a command. Find state is a case-search entry. Command search, workbench navigation, layout and actionable status contributions are the gaps addressed here.  
The planner replay opened both distributed demos offline in Chromium 145.0.7632.6 and Firefox 146.0.1 at 320 and 1440 CSS px, in the default light theme. All eight profiles passed the observation checks. The title and status regions measured 35 and 22 CSS px on the sampled Chromium layouts. The kit includes 22 PNGs and checksums. Released alpha.1 HTML SHA-256 is 4675482c50695f0a66376ab098b68384f1db5848912bb76f331815547a879d12. Alpha.2 HTML SHA-256 is aa2f4655666bdcc5705b373923bac796d322b83ea09c7bc41e5db3ace2997de0.  
[Released offline Atlas](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Framework-Offline.zip)     [Frozen alpha.2 offline Atlas](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Framework-0.1.0-alpha.2-Offline.zip)     [0015 integrated freeze](0015/executor-04/04-integrated-freeze.json)  
UI Container Atlas 0.8.1 already catalogs codeoss.title-bar and codeoss.status-bar. The selected reference HTML opened the Title Bar heading with four states and Status Bar with seven. The container source includes WorkbenchTitlebar.tsx, which wires catalog navigation, search and pane controls. Its previous/next controls navigate containers. Editor history and status commands need the active workbench model.  
[Title Bar reference](https://ui-container-atlas.duongtu.chatgpt.site/#container=codeoss.title-bar&state=default&tab=preview)     [Status Bar reference](https://ui-container-atlas.duongtu.chatgpt.site/#container=codeoss.status-bar&state=default&tab=preview)     [Pinned Container Atlas 0.8.1](../../latest-standard/gui3-containers/gui3-ui-container-atlas/ui-container-atlas-v0.8.1.html)

# Inputs, scope and design

Build from GUI3 r5 6db2fa4720dd21761ae8a3631e52c732efa4282a, tree a388390d65d9bb4f3720c91554321b701d8497e8, and the selected package @gui3/atlas-framework@0.1.0-alpha.1. Source TSX lives under packages/gui3-atlas-framework. The existing public AtlasFrame already accepts titlebar and statusbar content. ConventionAtlas currently supplies their contents. Preserve the existing default exports, case navigation, theme and density, static casebook, and region ownership.  
Extract the 385,834-byte start kit and run node verify-start.mjs with Node 24\. SHA-256 fa9d53a45e7ddabe77447bed1bface712b2046f66b624c60d5fd0c9733225fa8. It contains replay-baseline.cjs, observed PNGs, an engine/profile manifest, a shared TypeScript boundary, fixture.json, case-matrix.json and a source crosswalk.  
[Verified start kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0017-Start-Kit.zip)     [Release HTML and states](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Framework-Offline.zip)     [Release source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Framework-Developer-Kit.zip)     [Offline React dependencies and fixtures](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0015-Atlas-Design-Review.zip)     [R5 source transport](0013/shared-input-r5-full-git-bundle-in-four-parts-for-independent-repl)     [Prior status and output register](gui3-iteration-handoffs-status-and-evidence.md)  
0015 alpha.2 is a comparison build frozen at b6fe3e952668c96ac2cef924a87d20b3dbbb0a61, awaiting its original independent candidate decision. At dispatch the four 0016 output folders held assignments. Its element inventory, ArtCraft and Perfetto work keep their own owners. 0017 reuses a compatible filed artifact when available. Its initial work starts on the released API.  
[0016 parallel edition](gui3-execution-plan-iteration-0016-vs-code-workbench-coverage-and-artcraft-canvas-con.md)     [Machine-readable history](GUI3-Iteration-History.json)     [Search all previous outputs](GUI3-Iteration-History.html)  
Use the classic Code-OSS baseline 1.140.0 at 07f806f999227108933c2e30515b26eecc1fda74. upstream.json gives 13 exact source paths, blob IDs and symbol locations, including BrowserTitlebarPart, CommandCenterControl, NativeTitlebarPart, StatusbarViewModel, MainThreadStatusBar and EditorStatusContribution. The released r5 AGENTS.md is Git blob cb5a544ca02751cc1ce1a6860e6e4ed0566148b6. Follow the published router and GOV-COV-001 along with the package rules at the chosen checkout.  
[Code-OSS title bar](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts)     [Command Center](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/commandCenterControl.ts)     [Native Windows title bar](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/electron-browser/parts/titlebar/titlebarPart.ts)     [Status item model](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarModel.ts)     [Status keyboard actions](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/statusbarActions.ts)     [Editor status commands](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorStatus.ts)  
[Development router v7](../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md)     [GOV-COV-001](../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md)     [Geometry contract](../../latest-standard/gui3-standards/workbench.json)     [Semantic tokens](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/n03.-gui3-tokens-sota-high-quality-performance-ponytail-spec.md)     [GUI3 Icon Atlas 6.5.2](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.2-source.zip)     [GUI3 fork/host specification](../../latest-standard/gui3-plans-specs/04.-gui3-code-oss-bridge-fork-delivery-specs-n15n16.md)  
[Official Command Center example](https://code.visualstudio.com/updates/v1_69#_command-center)     [VS Code layout controls](https://code.visualstudio.com/docs/configure/custom-layout#_customize-layout-control)     [Status Bar UX guidelines](https://code.visualstudio.com/api/ux-guidelines/status-bar)     [StatusBarItem API](https://code.visualstudio.com/api/references/vscode-api#StatusBarItem)  
Keep a single parent-owned title bar and status bar. A hosted surface contributes to the existing Code-OSS regions. Standalone uses registered GUI3 icons and semantic tokens mapped to \--vscode-\* and retains independent host chrome sizing. Use the original alpha.1 Theme and Density actions and alpha.2 search behavior as compatibility cases in their respective surfaces. Preserve ID 0 and the active draft across navigation, resize and theme changes.

# Required behavior in the main demo

## Top row \| Owner 01

TB-01 binds workspace, active file and dirty/saved state. TB-02 opens a searchable file or command picker from the title and keyboard. Accept opens the selected resource or dispatches the command once. Escape restores the actual invoking control. TB-03 tracks editor history in both directions, retains position, disables unavailable endpoints and clears the forward branch after a new edit location. TB-04 opens View/Layout, changes actual Explorer, Panel and Status Bar visibility and restores hidden parts. The compact menu exposes every required action at 320 px.

## Bottom row \| Owner 02

SB-01 places workspace Problems at the left. Open it, select D1 to reach signals.ts line 17, column 5, then resolve the error and verify counts. SB-02 derives line, column and language from the focused editor. Go to Line moves its actual caret and changing language affects the active file. SB-03 supports stable item IDs, alignment, priority, update, per-workspace hide/restore and disposal. SB-04 supports Focus Status Bar, arrows, Home/End, Enter and Escape. For a GUI3 canvas context, Inspect Layer 0 opens the actual selected layer and editor-only contributions follow the view.

## Shared workbench \| Owner 04

CH-01 hides and restores the status bar through the title menu while preserving active file, draft and caret. Keep a reachable command to manage or reveal items when every item is hidden. Source file, rendered case, rule ID, keyboard path and replay should be reachable from the same Atlas. A normal first open shows both actionable bars. Ship a working offline HTML, static casebook, editable TSX and a clean consumer install.

# Four independent executor starts

01 and 02 own disjoint additive directories. 04 owns shared types, shell composition, registry, command dispatch integration, package entries, build and the Dev candidate. 03 tests the distributed output independently. Use each existing numbered executor session when available, with a maximum of four active project executors across iterations. Each can finish its first filing from the published inputs. The joined freeze and final verdicted filing are the dependent steps.

## 01 \| Gemini Carbon A

Build the title bar and command navigation. First filing: 01-titlebar-preview.zip and 01-titlebar-contract.json. Final handoff: 01-titlebar.patch and 01-titlebar-handoff.json.  
[Full assignment 01](0017/executor-01/gui3-iteration-0017-executor-01-gemini-carbon-a-implement-the-title-bar-and-workspace.md)     [File in 01 output](0017/executor-01)

## 02 \| Gemini Carbon B

Build the actionable status bar. First filing: 02-statusbar-preview.zip and 02-statusbar-contract.json. Final handoff: 02-statusbar.patch and 02-statusbar-handoff.json.  
[Full assignment 02](0017/executor-02/gui3-iteration-0017-executor-02-gemini-carbon-b-implement-status-items-and-editor-act.md)     [File in 02 output](0017/executor-02)

## 03 \| Claude Opus 5.5

Independently verify behavior, accessibility and pixels. First filing: 03-browser-baseline.json and 03-baseline-crops.zip. Final handoff: 03-verdict.md, 03-matrix.csv and 03-visual-evidence.zip.  
[Full assignment 03](0017/executor-03/gui3-iteration-0017-executor-03-claude-opus-5.5-independently-verify-title-and-status.md)     [File in 03 output](0017/executor-03)

## 04 \| GPT Sol 6.2

Integrate the bars in the main Atlas app. First filing: 04-shell-preflight.md and 04-evidence-checker.zip. Final handoff: 04-integrated-freeze.json and 04-filing-receipt.md.  
[Full assignment 04](0017/executor-04/gui3-iteration-0017-executor-04-gpt-sol-6.2-integrate-and-freeze-the-runnable-workben.md)     [File in 04 output](0017/executor-04)

# Coverage and acceptance

For every scoped case file the subject version and SHA, source and output links, script command and exit, behavioral expectation and observation, and visual status. Instrument the changed executable source and report covered/total lines and branches per named file with uncovered ranges. Preserve baseline, candidate and difference crops, stable locators, bounds, viewport, DPR, engine/version, theme, focus, threshold and reviewer. Retain a context shot for each flow. Preserve independent results of FAIL, BLOCKED and NEEDS\_BASELINE with a next owner.  
Run script checks plus positive and deliberate failing controls on named source files. For UI, use the nine standalone cases in case-matrix.json, keyboard and pointer, in Chromium and Firefox at 320, 960 and 1440 CSS px and four themes. Freeze applicable rows before execution. Capture a full context and named subregions in baseline/action/result states, including padding for focus rings. Record expected and exercised counts per case and profile. Keep per-state geometries and diffs. Screen-reader and Windows native claims require those specific real environments.  
03 tries deliberate broken cases: a title command that opens nothing, a stale caret or diagnostic count, duplicate listeners, hidden entries taking focus, an invisible focus indicator and a missing PNG or required matrix row. Expected results distinguish a behavioral failure from missing evidence. A reviewed design change may require a new visual baseline. The 0016 deterministic smoke threshold applies only to that earlier reference replay.  
[Previous coverage scripts and screenshot evidence](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0016-Evidence-Kit.zip)     [Released script and browser checks](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Conventions-Coverage-r5-Reference-Tests.zip)     [Dev package owner](../../dev/gui3-atlas-framework)     [Selected Atlas Framework folder](../../latest-standard/gui3-atlas-framework)

# Freeze, filing and the next iteration

04 is the sole integrator for this edition. Re-download 01/02 files and validate advertised sizes and hashes. Freeze demo, tarball, source, lock, commands, route and replay manifests, commit/tree and downloads. 03 issues an independent verdict and matrix for that exact freeze. Prioritize a directly openable demo. A matching ACCEPT authorizes scoped Dev filing and a link in the Dev index. HOLD keeps evidence with its exact repair owner and next action. The release owner controls Latest and the live Site. A shared-code or public-contract change receives a fresh candidate version before packaging.  
At closeout the planner refreshes all numbered workspaces and the standing register. Carry the observed script/UI/visual status, exact subject, direct demo URL, output files and next owner. 0015 and 0016 retain their own verdicts.

## Proposed 0018 \| Native Windows and provider coverage

01 exercises custom/native title modes, system menu, noninteractive drag zone, double-click, minimize and maximize/restore on a real Windows GUI3 fork, including the effect of maximization. Close only a disposable clean test window. 02 wires extension-host status contributions and actual providers for Problems, language, EOL/encoding or Git according to available capability. 03 collects independent Windows keyboard, assistive technology and region evidence in primary and auxiliary windows. 04 packages host adapters with the checked fork revision and extends the parity register. Native baseline and installed-provider probing can start with the existing fork. The joined replay uses the 0017 freeze when it is available.  
Keep a remaining VS Code inventory per host, including title menu contributions, window controls, Accounts/Manage placement, status progress, Git/remote/debug, indentation, EOL, encoding, language and notifications. Scope each pass to real command, provider and host. Full VS Code coverage remains an evidence-based decision.
