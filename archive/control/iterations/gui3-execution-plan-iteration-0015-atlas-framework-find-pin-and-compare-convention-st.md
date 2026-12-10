# Atlas Framework · Iteration 0015

Find a convention state, keep its expected result pinned, and review the executing React source.  
Phase 0 · design review and parallel dispatch · 2 December 2026  
[Open the offline design review kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0015-Atlas-Design-Review.zip)  
[Copy all four executor prompts](0015/GUI3-Iteration-0015-Parallel-Prompts.md)  
[Open the iteration workspace](0015)

# Decision for this iteration

Build a standalone Dev candidate for @gui3/atlas-framework@0.1.0-alpha.2 on the released alpha.1 implementation. The audience is an engineer finding a convention, checking its behavior and reusing its exact TSX. “Better than vscode.dev” has two measurable tasks in this iteration. Broader editor parity is outside the comparison.  
Review the A–F outer layout in the kit. Choose whether to keep the inspector beside the editor on wide screens and after it on narrow screens, or request a different arrangement. Record the owner’s choice in 01 output before detailed layout integration. All four first deliverables can proceed now.  
[View the pinned inspector with a different live case](0015/Atlas-0015-Pinned-Inspector.png)  
[Download the standalone HTML preview](0015/Atlas-0015-Offline-Preview.html)

# What the planner reproduced

The released alpha.1 offline Atlas contains Register draft, Dialog focus return and Track settings, with 11 named states. Searching “Preserved draft” returned zero case matches in Chromium 145.0.7632.6 and Firefox 146.0.1. The existing \#case=register-draft\&state=pending route correctly opened CTRL at address 0x00, with stored byte 09 and draft A5.  
On the same query the design preview returned one state in both engines. Pinning it and opening Queue ready kept the original fixture visible. The live draft C4 survived the round trip through TSX source. Copy and fallback selection supplied the exact source including its final newline in the instrumented clipboard checks. Escape returned focus to the dialog opener.  
The preview opened all 11 routes from disk without an HTTP request or an uncaught page error. The root fitted 1440, 960 and 320 CSS px. A fresh offline npm install with an empty cache and a rebuild reproduced the HTML digest. The raw runs, browser versions, measured widths and source are in the review kit. These are prototype results; independent candidate acceptance and the measured VS Code result remain open.

# The shell contract

A · Title and commands. Include the current workspace, an accessible Find state action and theme selection. Consume the title-bar geometry from the released tokens.  
B · Primary activities. Keep one vertical Code-OSS-style rail. The default token profile measured 48 px for the rail. Its activity glyph slot is 24 px. Embedded hosts can supply this rail through N07.  
C · Primary sidebar. Use the N07 horizontal child activity strip inside the sidebar. Keep the selected child per group, an overflow chooser, arrow navigation and return focus. Find matches case titles, state titles and IDs, and source filenames.  
D · Editor. Keep Live specimen and TSX source as views of the active fixture. Preserve edits through the view switch. Show setup, action and expected result under the live example. Source must match the case implementation, including its final newline.  
E · Inspector. Follow the active case/state by default. Pin captures its stable case/state key and shows its expected result, focus transition, registered fixture data and source path while another case runs. Release pin resumes following. A pin has different semantics from saving an edited field.  
F · Status and compact behavior. Show action feedback and registry counts. At 320 px Find opens the explorer, Escape returns to its opener, and the inspector follows the editor in reading order. Verify keyboard access, visible focus, geometry and host colors in GitHub Light Default and One Dark Pro.  
[UI Container Atlas 0.8.1 · workbench patterns](../../latest-standard/gui3-containers/gui3-ui-container-atlas/ui-container-atlas-v0.8.1.html)  
[N07 alpha.5 · seven runnable scenarios](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/00.-Container-Atlas---Download-for-review.zip)

# Pinned inputs and review kit

Released r5 commit 6db2fa4720dd21761ae8a3631e52c732efa4282a, tree a388390d65d9bb4f3720c91554321b701d8497e8. The four-part Git transport reassembles to SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32.  
[Released r5 transport parts](0013/shared-input-r5-full-git-bundle-in-four-parts-for-independent-repl)  
Atlas alpha.1 installer · 128,165 bytes · SHA-256 586562476e5bc697260705d6d72266336146de9b8f0f2bba7ca4419ea925950c. Use the existing AtlasFrame, ConventionAtlas, AtlasCase/AtlasState, case registry and script-free casebook.  
[Latest Standard and its selected packages](../../latest-standard)  
[Atlas implementation plan](../../latest-standard/gui3-plans-specs/gui3-atlas-framework/gui3-atlas-framework-implementation-plan.md)  
[Editable released Atlas examples](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Framework-Developer-Kit.zip)  
N07 standalone @gui3/containers@0.1.0-alpha.5 · SHA-256 634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926. Shell geometry uses @gui3/standards@0.4.1, @gui3/tokens@0.4.0, @gui3/ux-core@0.1.0 and primitives alpha.2. Existing Charts, Tree, Table and Forms shared hosts retain their qualified alpha.3 dependency.  
[N07 package](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.5.tgz)  
[Host compatibility record](../../latest-standard/gui3-containers/n07-containers-shared-workbench-compatibility-guide-0.1.0-alpha.3.md)  
User-supplied UI Container reference 0.8.1 HTML · SHA-256 3924612967574a283333b9fa8f2eb8d80def07be1791741cf8127ab4cfaf5288. Follow its Activity Bar, Primary Sidebar, Quick Pick, Editor Tabs and Secondary Sidebar entries.  
[UI Container owner folder](../../latest-standard/gui3-containers)  
GUI3 Icon Atlas 6.5.2. The editable source ZIP SHA-256 is ab82c6d293929e6c7fb98e09da33ed60c6c24c0d71b7993b62f4b05a1a4b8b63. The font ZIP SHA-256 is 841f83194c7e7db17c3b7955488a2161dd763babe4756763d5ac7bca65f61cc2. The WOFF2 matched between both downloads. Use the supplied Gui3Icon, ICON\_ID, local font, CSS and notices.  
[Icon owner folder](../../latest-standard/gui3-icons)  
[6.5.2 editable icon source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.2-source.zip)  
[6.5.2 font and notices](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.2-font.zip)  
Planner start kit · 6,697,448 bytes · SHA-256 8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831. START-HERE.html · 1,121,315 bytes · SHA-256 403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d. The kit includes the traceable 13-input manifest, build inputs, 41 verified members and the neutral source corpus. Open the HTML directly after extraction. Rebuild with node verify-members.mjs, npm ci \--offline \--ignore-scripts \--no-audit \--no-fund, then npm run build.

# Four prompts that can start together

Each slot starts with the immutable kit and writes to its own folder. File the named first result even if every other executor is offline. The planner owns the blueprint and the Phase 0 review. Assignment links below contain the copyable prompt and direct inputs.

## 01 · Gemini Carbon A · N07 shell

Open the N07 scenario pack and A–F map. File the runnable shell fixture, shell-preflight.md and responsive captures. Own new src/shell/ and test/shell/.  
[Copy Executor 01 assignment](0015/executor-01/gui3-iteration-0015-executor-01-gemini-carbon-a-n07-shell-and-responsive-workspace.md)  
[Open Executor 01 output](0015/executor-01)

## 02 · Gemini Carbon B · State browsing and icons

Replay the released state registry and icon sources. File interaction-contract.json, a runnable test fixture and state-icon-preflight.md. Own new src/state-browser/, src/atlas-icons/ and test/state-browser/.  
[Copy Executor 02 assignment](0015/executor-02/gui3-iteration-0015-executor-02-gemini-carbon-b-state-search-pinning-and-sourced-icon.md)  
[Open Executor 02 output](0015/executor-02)

## 03 · Claude Opus 5.5 · Independent comparison

Start on the released Atlas, the planner prototype and the neutral VS Code fixture. File baseline-matrix.csv, vscode-baseline.csv and 03-preflight.md. Own independent review evidence and verdict.  
[Copy Executor 03 assignment](0015/executor-03/gui3-iteration-0015-executor-03-claude-opus-5.5-independent-workflow-and-accessibilit.md)  
[Open Executor 03 output](0015/executor-03)

## 04 · GPT Sol 6.2 · Package and offline integration

Install the immutable alpha.1 package in a fresh consumer. File baseline-routes.json, a reusable smoke check and offline-consumer-preflight.md. Own entry-point wiring, archives, the candidate freeze and Dev filing.  
[Copy Executor 04 assignment](0015/executor-04/gui3-iteration-0015-executor-04-gpt-sol-6.2-offline-packaging-compatibility-and-integ.md)  
[Open Executor 04 output](0015/executor-04)

# What earns a measured improvement

Compare two shared tasks in the same browser on the supplied demo/ corpus. T1 starts in the loaded workspace and ends with the complete RegisterCase.tsx visible. T2 starts with FocusCase.tsx visible and ends with its complete text copied. Log first-time folder permission separately. Run three trials per supported input mode. Count one click, chord, navigation key or uninterrupted text entry as one action. Keep timings, action counts, completion and raw evidence in separate columns.  
The candidate meets the cross-product target when all paired trials complete, at least one shared task takes one fewer median action, and the other takes no additional median actions. Report elapsed time separately. If vscode.dev cannot load the fixture, report the unmeasured task and the observed reason. The search and pin journeys are Atlas-specific and receive their own results.  
[Browser comparator](https://vscode.dev/)  
[Microsoft workbench layout and navigation](https://code.visualstudio.com/docs/editing/getting-started/userinterface)

# Coverage and acceptance

Proposed iteration case IDs map to GOV-COV-001. The implementing owner files expected and observed results. 03 independently verifies the exact frozen candidate. If a case is retired, include its replacement or disposition.  
A15-SHELL / A15-FOCUS · 01 with 03\. One nested rail, remembered child, overflow, responsive reading order, restored focus on Escape, both themes and host overrides.  
A15-FIND / A15-PIN / A15-SOURCE · 02 with 03\. Named state findable via Find → type → Enter; most-specific result opens the right live fixture. Pinned A survives selecting B. Original ID zero, browser back, edited draft and exact-source copy including denial fallback pass.  
A15-ICONS · 02 with 03\. Map each shell action to the project’s 6.5.2 slug and ID, slot, keyboard name and font source. Validate chooser, overflow and glyph fallback at runtime.  
A15-OFFLINE · 04 with 03\. Clean pack consumer resolves all five exports, all 11 portable state pages work with scripts disabled, active hash routes stay valid, each package’s dedicated Atlas stays reachable, and a missing asset/page produces a nonzero check. Record browser versions, remote requests and page errors.  
[GOV-COV-001 · executable coverage](../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md)

# Join, freeze and filing

01 and 02 file separately based patches and handoff receipts. Only the dependent integration step waits for the two verified patches and the owner’s layout choice. 04 integrates and runs the declared r5 root and package gates, builds twice and tests a packed offline consumer. Match the candidate version, commit/tree, direct tarball, demo and source SHA-256 in 04-integrated-freeze.json.  
03 independently downloads the exact freeze and files 03-verdict.md plus 03-matrix.csv. 04 matches both to the freeze before any Dev filing. ACCEPT permits the scoped Dev package and its dedicated Atlas after byte-level readback. HOLD retains the candidate with the reproduced defect and repair owner. The planner records any unmeasured VS Code task separately.  
The proposed target is Dev/gui3-atlas-framework/0.1.0-alpha.2. A separate release decision owns Latest Standard selection, shared host changes and Site deployment. The 0013 integration and 0014 tooling reviews remain separately scoped.  
[Dev destination for a reviewed candidate](../../dev/gui3-atlas-framework)  
[Current release index](../../latest-standard/00.-gui3-latest-standard-release-index.md)  
[Development router and executor convention](../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md)  
Dispatch status · Four assignments filed and ready. Planner prototype verified. Human layout choice, executor first results, independent VS Code comparison, integrated freeze and Dev candidate verdict are open.
