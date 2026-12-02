# N12 `MasterDetail` Author Preflight Report — `@gui3/patterns@0.1.0-alpha.1`

- **Iteration / Role**: GUI3 Iteration 0004 · Executor 01 (`Gemini Carbon A`)  
- **Assignment Source**: [Iteration 0004 — Executor 01 — Build the N12 MasterDetail Dev candidate](../iteration-0004-executor-01-gemini-carbon-a-build-the-n12-masterdetail-dev-candidate.md) · [GUI3 Execution Plan — Iteration 0004](../../../gui3-execution-plan-iteration-0004-n12-masterdetail-and-n11-charts-stage-and-verify-t.md)  
- **Specification Contract**: [03\. GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](../../../../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md) (`PAT-REQ-001..005`, `QA-REQ-004`) & [Workbench Geometry Contract `0.4.1`](../../../../../latest-standard/gui3-standards/workbench.json)  
- **Evidence Classification (`QA-REQ-004`)**: **Author preflight** (executed by producer Slot 01; independent cross-browser acceptance belongs to Executor 03 `Opus 5.5`)  
- **Candidate Version & Build Revision**: `@gui3/patterns@0.1.0-alpha.1` (`n12-0.1.0-alpha.1-be066edb8017`)  
- **Cache-Read Usage**: `unmeasured`

## 1\. Frozen Candidate Artifacts & SHA-256 Digests

| Artifact | Bytes | SHA-256 |
| :---- | ----: | :---- |
| `gui3-patterns-0.1.0-alpha.1.tgz` | `23217` | `be066edb8017f9b4e30ef3a0377766bfbc17599401a0660cdbafd135f460aaab` |
| `GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html` | `708245` | `75cee37dc5273ff0e707c15899ad4d09cfb45a9d867576e02a335746b9a44ebc` |
| `patterns.registry.json` | `17333` | `3a967bbadcb82833845e820197fd4d9d461d1c9e29ddf4b8d4bec8558b125346` |
| `dependency-lock.json` | `10691` | `9f3aae56b92dd6b93838b2b369d199ab808aa9c6ed3ae5cf63497894042e84e8` |
| `package-lock.json` | `12626` | `1b15cb77155ec9c0cbed1ec83175f297d3738fbbeb911cff18b1b3ed56e14277` |
| `chromium-acceptance-results.json` | `23433` | `65b4ee9d3940b78e9a55ee5ba6370f2df5b2262b5e57875ae7ca82011828fcf7` |

## 2\. Locked Upstream Package Composition (`PAT-REQ-001`)

All composed packages were installed offline from locked tarballs listed in the [Dev Package and Atlas Index](../../../../../dev/00.-gui3-dev-package-and-atlas-index.md) and [Latest Standard Release Index](../../../../../latest-standard/00.-gui3-latest-standard-release-index.md), using only public package entry points:

- [`@gui3/containers@0.1.0-alpha.3`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.3.tgz) (`fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e`): `SplitPane`, `Drawer`, `SidebarViewFrame`  
- [`@gui3/tree@0.1.0-alpha.1`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-tree-0.1.0-alpha.1.tgz) (`12fb2dd9c6d5ff4b4454522dd15be828aa789ff7d627b3be029cd4b67026f7e7`): `Tree`, `createTreeIndex`, `flattenTree`  
- [`@gui3/forms@0.1.0-alpha.1`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-forms-0.1.0-alpha.1.tgz) (`9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8`): `PropertyInspector`, `InspectorRow`, `NumericField`, `HexAddressField`, `fieldErrorId`, `focusFieldById`  
- [`@gui3/table@0.1.0-alpha.2`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz) (`cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7`): `DataGrid`, `createSelectionStore`, `setRowsSelected`, `queryRows`, `defaultQuery`, `slots.chartDetail`  
- [`@gui3/charts@0.1.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz) (`c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`): `@gui3/charts/LineChart` (`renderer="svg"`, `defaultShowTable`)  
- Peers & audit packages: [`@gui3/tokens@0.4.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-tokens-0.4.0.tgz), [`@gui3/ux-core@0.1.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-ux-core-0.1.0.tgz), [`@gui3/primitives@0.1.0-alpha.2`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-primitives-0.1.0-alpha.2.tgz), [`@gui3/lint@0.1.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-lint-0.1.0.tgz), [`@gui3/qa@0.1.0-alpha.1`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-qa-0.1.0-alpha.1.tgz), [`@gui3/standards@0.4.1`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-standards-0.4.1.tgz), and runtime tarballs from [`host-source.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/host-source.zip) (`react@19.2.0`, `react-dom@19.2.0`, `@gui3/echarts-offline-bridge@5.6.0`).  
- **Standalone N10 Independence**: `tools/verify-consumer.mjs` installs `@gui3/table@0.1.0-alpha.2` into a separate clean directory **without** `@gui3/charts` or `echarts` and confirms import \+ `queryRows` execution succeeds cleanly.

## 3\. Preflight Verification Summary (Headless Chromium `156.0.8078.73` on Linux x86\_64)

1. **Static Lint, Manifest & Registry (`N04` \+ `PAT-REQ-004`)**:  
   - `@gui3/lint@0.1.0` CSS \+ TS/TSX audit: **0 errors, 0 warnings** (zero raw hex/rgb colors, zero `px` layout leaks outside hairline borders, zero `!important`, zero external network calls, zero `window.top`/`document` focus escapes).  
   - Canonical [`node.graph.json`](../../../../../latest-standard/gui3-plans-specs/gui3-patterns/node.graph.json) SHA-256 verified (`8057a09e0872f10a19fe25ea9cefbd83ca1e7d0bc410a96268a914b19a6bb220`).  
   - Fresh offline consumer (`tools/verify-consumer.mjs`) verified both `@gui3/patterns` / `@gui3/patterns/MasterDetail` imports and the copied `MasterDetailRecipe.tsx` template from `patterns.registry.json` (`191.5 KB` consumer bundle \+ SSR render of `ID 0`).  
2. **24-Cell Theme × Density × Viewport Matrix & N13 Contrast/ARIA**:  
   - **24/24** cells (`light`, `dark`, `hc-light`, `hc-dark` × `compact`, `comfortable`, `touch` × `1280×800`, `320×720`) passed with **0 px** horizontal page overflow (`scrollWidth <= 320` at `320 px`) and exact geometry token heights (`22/32/28/40`, `32/36/32/44`, `44/44/44/52`).  
   - **36/36** rendered MasterDetail token pairs passed `@gui3/qa@0.1.0-alpha.1` WCAG 2.2 AA contrast (`>= 4.5:1` text, `>= 3.0:1` UI indicator).  
   - **4/4** live DOM accessibility snapshots passed `auditAccessibilitySnapshot` from `@gui3/qa@0.1.0-alpha.1` with **0 violations**.  
3. **State Continuity Across `1280 px` and `320 px` (`PAT-REQ-002`)**:  
   - Numeric `selectedId = 0` (`SYS_CORE_CLK_CTRL`), `treeScrollTop = 110` (`0 px` drift across `1280 px -> 320 px -> 1280 px`), `gridScrollTop = 180` (`0 px` drift), and `expandedIds` (`[900, 1000, 1001, 1002, 1003, 1004]`, including user-expanded bank `1004`) survived `1280 px <-> 320 px` resize, explicit `dockMode` undock/redock (`auto -> drawer -> auto`), all 3 densities, column sorting, and tree filtering (`DMA`).  
   - When filtered to `DMA` (hiding `ID 0`), the explicit polite status banner (`Retained selection: ID 0 (SYS_CORE_CLK_CTRL · System) is hidden by the active filter.`) rendered and its `Clear filter & reveal ID 0` route-back button cleared the filter and restored `ID 0` into view.  
4. **Field-First `Escape` Precedence & Exact `ownerDocument` Focus Return**:  
   - **`1280 px` Split (Tree & Grid `Inspect` button \+ `NumericField` & `HexAddressField`)**: Entering draft `99` in `#g3-md-divider-0` (or `0x4000_0003` in `#g3-md-address-0`) and pressing **1st `Escape`** reverted the draft to committed `4` (or `0x4000_0000`), kept split detail open, and retained focus on that exact input. Pressing **2nd `Escape`** kept split detail visible while returning keyboard focus to the exact invoking control (`role="tree"` or `button[data-master-trigger="grid-inspect-0"]`).  
   - **`320 px` Narrow Drawer**: Entering draft `77` in `dialog[open] #g3-md-divider-0` and pressing **1st `Escape`** intercepted native `<dialog>` `cancel` in capture phase, reverted the draft to committed `4`, kept the `Drawer` open (`drawerDialogOpen = true`), and kept focus in `#g3-md-divider-0`. Pressing **2nd `Escape`** closed the `Drawer`, preserved `ID 0`, filter `"SYS"`, `gridScrollTop = 96`, and `0 px` horizontal overflow, and restored focus to `role="tree"`.  
   - **Direct `320 px` Collapse & Reopen of `ID 0`**: Closing the `Drawer` via its close button and reopening via `Inspect ID 0` (`reopen-detail-btn`) reopened `ID 0`, and pressing `Escape` restored focus to `reopen-detail-btn`.  
   - **Secondary Browser Window (`window.open` `ownerDocument`)**: Verified field-first `Escape` and `2nd Escape` focus restoration inside `MasterDetail Secondary Window · GUI3` without leaking focus to the opener document.  
5. **Row `0` & `1` SVG `History` Modal vs. `F-1` Limitation**:  
   - Opening `History` on Row `0` (`[0, 2, 4, null, 3, 1]`) and Row `1` (`[1, 3, 2, 4, 3, 5]`) at both `320 px` and `1280 px` rendered SVG segment paths via `@gui3/echarts-offline-bridge@5.6.0` plus the accessible data table (`0.00`, `Missing sample`, `3.00`, `1.00`), and closing via `Escape` restored focus to that exact row's `Open chart detail for History` button (`rowId = 0` and `rowId = 1`).  
   - Per [`F-1-lone-sample-repro.md`](../../../0001/executor-03/F-1-lone-sample-repro.md), the shipped Row `0` fixture paints cleanly because its post-gap segment `[3, 1]` has two contiguous valid points; isolated single post-gap points in SVG mode remain tracked separately in Slot 02 (`N11`).

## 4\. Honest Scope Disposition (`QA-REQ-004`)

- **Passed (Author Preflight)**:  
  - Packed `@gui3/patterns@0.1.0-alpha.1` build, `N04` lint, unit/SSR tests, byte-for-byte deterministic rebuild, fresh offline consumer install \+ copied `MasterDetailRecipe.tsx`, standalone `@gui3/table` independence, `36/36` `N13` WCAG AA contrast pairs, `4/4` live `N13` ARIA audits, `24/24` Chromium `156.0.8078.73` Theme × Density × `{1280 px, 320 px}` profile cells (`0 px` overflow), `ID 0` \+ scroll \+ expansion continuity, field-first `Escape` \+ exact `ownerDocument` focus return (`1280 px` Split, `320 px` Drawer, and `window.open` secondary window), and Row `0`/`1` SVG `History` chart \+ accessible table \+ row focus return.  
- **Failed**: None (`0`).  
- **Blocked**: None (`0`).  
- **Untested / Outstanding for Executor 03 & Downstream Gates**:  
  1. Independent acceptance replay in **Chromium and Firefox** by Executor 03 (`Opus 5.5`) — no Firefox binary is installed in the Slot 01 producer VM, and browser load in Slot 01 used `CDP Page.setDocumentContent` with `Network.emulateNetworkConditions(offline=True)` because VM policy `/etc/chromium/policies/managed` blocks `file://*` URLs (`qa/run-chromium-acceptance.py` tries `file://` first for external QA runners).  
  2. **WebKit** browser execution.  
  3. Downstream **`npx gui3 add MasterDetail --dry-run`** CLI execution (`N14` `@gui3/gallery` CLI is not yet built).  
  4. Remaining **7 canonical `N12` recipes** (`FilterBarLayout`, `DiffViewerShell`, `LogStreamViewer`, `SettingsShell`, `EmptyState`, `ErrorBoundary`, `ToastCenter`) required before Gate **M7** can close.  
  5. **Native Code-OSS `1.140.0` Electron workbench host** (`ICommandService`, native Electron `AuxiliaryWindow`) and manual assistive-technology screen-reader (`NVDA`/`VoiceOver`) walk-through.  
- **Gate Status**: **M7 remains OPEN**; **M6-Table** and **M6-Charts** remain **OPEN (unchanged)**.
