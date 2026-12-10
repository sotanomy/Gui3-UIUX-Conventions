# GUI3 Iteration 0013 — Executor 01 (Gemini Carbon A) — Frozen Catalog, Contract Fixtures & Handoff Receipt

- **Slot & Role**: Executor 01 · Gemini Carbon A (`tools/gui3-conventions-coverage/catalog/` & `tools/gui3-conventions-coverage/fixtures/contracts/`)
- **Assignment & Blueprint**: [Executor 01 Assignment and Handoff](https://docs.google.com/document/d/1KEFyTV4O3Ayj-ToHs2yDPqP3-Aky6DCQtMYXKRFDYVw/edit) · [Shared Iteration 0013 Blueprint](https://docs.google.com/document/d/1Wez4MROkaiJWai8qQMn67FI66p8q-iYREoLObgzUl68/edit) · [GOV-COV-001 Incremental Coverage Rule](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2)
- **Executor 01 Output Folder**: [GUI3 Iteration 0013 — Executor 01 — Outputs](https://drive.google.com/drive/folders/1JxLIBeyVqPkjEKMm6QV3MOST_wciGNzm)
- **Downstream Handoff Targets**:
  - **Executor 02 · Gemini Carbon B** ([Assignment](https://docs.google.com/document/d/1KiYQBlvttkqQ8h6AFrlkMuiyNH5UZN6E8yb2eLyhpJY/edit) · [Output Folder](https://drive.google.com/drive/folders/1dnp7iri4vw-38f0qa54IkFwMqBFJQFgh)) — Early stable IDs & read-only catalog (`v1.0.0`)
  - **Executor 04 · GPT Sol 6.2** ([Assignment](https://docs.google.com/document/d/1oHgFj87PnsSV6vW4ByRfeN5rt-L2MJI2cmy91-eNR50/edit) · [Output Folder](https://drive.google.com/drive/folders/1HygAGJCtt35CvU_3N1EfwUApA7fk6hcw)) — Scoped Git patch, SHA-256, frozen manifest & replay commands
  - **Executor 03 · Claude Opus 5.5** ([Assignment](https://docs.google.com/document/d/1KFdViHjW1x73qvCiXl7tnl6DBlTt69opXnWs_GXHeVo/edit) · [Output Folder](https://drive.google.com/drive/folders/1g4PTZ7ZS7xM20ieHDQ8BskSak7XPxymI)) — Independent expected-result matrix alignment
- **Base / Parent Release**: Tag `release/repo-2026-12-01-r5` · Base & Parent Commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` · Base Tree `a388390d65d9bb4f3720c91554321b701d8497e8` ([Full r5 Git Bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view) SHA-256 `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32`; [r5 Repository ZIP](https://drive.google.com/file/d/1NV3xLhzwAxmqHtVnmqwqviMVpLcRWZFj/view) SHA-256 `11fabd5405cc5c7a0132e56be96ac65192934007e1d2f3a442ba110776190c57`)
- **Executor 01 Candidate Commit & Tree**: Commit `0631330d757de420f1b406b37d705339e4c2d2d3` · Tree `cf3b4b0e647e9491ee7d2c4a576f5dab674cdf62`
- **Filed Artifacts & SHA-256 Digests**:
  - **Scoped Git Patch**: [0013-01-conventions-coverage-catalog.patch](https://drive.google.com/file/d/1d38UXDfbSpeHwIvr-UG2XaJ7LcN02uth/view?usp=drivesdk) · `492,731` bytes · SHA-256 `c6b661927bad8b9dc22ecdb1b2d57a5b32784701995f468666175ca2ad9dcff6`
  - **Frozen Manifest JSON**: [0013-01-frozen-manifest.json](https://drive.google.com/file/d/1OjbzbQkI3XwWvTGDToZNQAc5hZo5rtih/view?usp=drivesdk) · `41,270` bytes · SHA-256 `6c13c8b9c25c0acb5dcb12fcde4bead5930ff7ae1a1e0f6c99afc36db8dffb5a`
  - **Early Stable Case IDs JSON (for 02)**: [0013-01-early-case-ids.json](https://drive.google.com/file/d/1Mb1kMFOsF2C6hzeUd9QuS3PyjA7zTr9D/view?usp=drivesdk) · `17,630` bytes · SHA-256 `ed46ab8e38233438887edd6b6ca3ac55b1b7ac562a8545eb1ca7c08f891cd8e7`
  - **Early Catalog Shape Summary (for 02)**: [0013-01-early-case-ids.md](https://drive.google.com/file/d/1rl8sbmOSzQge3IRMeHUh8vt2KXDkA4DL/view?usp=drivesdk) · `7,499` bytes · SHA-256 `e1a62f833a4e473638889215bf675830d16c6995bc70f983b1ce562226d8a6d1`
  - **SHA-256 Checksums**: [0013-01-SHA256SUMS.txt](https://drive.google.com/file/d/120GyAqB_wnaKQGXior_TH-slBlPsomYF/view?usp=drivesdk) · `390` bytes · SHA-256 `cb978159c677f422270e9947d70a767940542bab540e24ff8ce3ee5e0156574d`
  - **Formatted Handoff Receipt Doc**: [01. Iteration 0013 — Executor 01 Frozen Manifest and Handoff Receipt](https://docs.google.com/document/d/1utL61GNGWyiDtl49YsG4IPf3DHqsc9sRK_zfZzgdR0k/edit)
- **Schema Version**: `1.0.0` (JSON Schema Draft 2020-12)

## 1. Layers Touched & Owned Path Inventory (62 Added Files, 0 Out-of-Scope Edits)

Added **62** files strictly within `tools/gui3-conventions-coverage/catalog/` (`23` files) and `tools/gui3-conventions-coverage/fixtures/contracts/` (`39` files). Zero edits were made to `runner/`, `tests/`, `fixtures/browser/`, `package.json`, `package-lock.json` (owned by Executor 02), `tools/conformance/`, `tools/design-governance/`, or `packages/*`.

- **Catalog Records & Validator (`tools/gui3-conventions-coverage/catalog/`, 12 files)**:
  - `index.json` (SHA-256 `3f9db75d...`, catalog digest `5d3c8959352ed48aed74d9cabd8fb4996af0b2d5bf05dec38b80a5d093e8138f`)
  - `package-populations.json` (dynamic discovery over `config/package-catalog.json`: `5` formal pins, `7` working alphas, `1` scoped SVG bridge; separate `compatibility` `@gui3/containers@0.1.0-alpha.3` and `held` `@gui3/patterns@0.1.0-alpha.1`; precomputed reverse consumer graph)
  - `rules.json`, `controls.json`, `required.json`, `package-coverage.json`
  - `contract-cases.json`, `ui-journeys.json`, `scenarios.json`, `manual-requirements.json`
  - `validate-catalog.mjs`, `README.md`
- **JSON Schemas (`tools/gui3-conventions-coverage/catalog/schemas/`, 11 files)**:
  - `catalog-index.schema.json`, `package-populations.schema.json`, `rules.schema.json`, `controls.schema.json`, `package-coverage.schema.json`, `contract-cases.schema.json`, `ui-journeys.schema.json`, `scenarios.schema.json`, `manual-requirements.schema.json`, `contract-fixture.schema.json`, `incremental-fixture.schema.json`
- **Package Contract Fixtures (`tools/gui3-conventions-coverage/fixtures/contracts/packages/<slug>/{pass,fault}.contract.json`, 26 files)**:
  - `gui3-atlas-framework`, `gui3-charts`, `gui3-containers`, `gui3-echarts-offline-bridge`, `gui3-forms`, `gui3-lint`, `gui3-primitives`, `gui3-qa`, `gui3-standards`, `gui3-table`, `gui3-tokens`, `gui3-tree`, `gui3-ux-core`
- **Incremental `GOV-COV-001` Fixtures & Worked Example (`tools/gui3-conventions-coverage/fixtures/contracts/incremental/`, 13 files)**:
  - `01-no-change.fixture.json` through `10-worked-example-new-convention.fixture.json`, plus `worked-example/README.md`, `worked-example/pass.tooltip-escape.contract.json`, and `worked-example/fault.tooltip-escape.contract.json`

## 2. Registry Items Reused / Added

### 2.1 Preserved Controls & Scenarios
- Preserved all 9 controls from [Six-Layer Governance Pilot](https://drive.google.com/file/d/1fkkCEQ64oQFwAA6a-kp-cLPbTVBAYSqg/view) (`TOKENS.BUILD`, `STYLE.CONTRACT`, `ARCH.IMPORTS`, `PKG.IDENTITY`, `AGENT.ROUTING`, `UI.WORKBENCH.CHROMIUM`, `UI.WORKBENCH.FIREFOX`, `VISUAL.N13` with explicit `HOLD` disposition, `DEBT.RATCHET`) plus `GOV.COVERAGE.DELTA` from [Incremental Coverage Checker](https://drive.google.com/file/d/1OpPDBNpgjiZw49rSSKEySInU0r66UBSp/view), and preserved scenarios `N07.WORKSPACE` (`restoredSearch`, `focusReturned`) and `STARTER.REGISTER` (`inspectedZero`) verbatim.
- Added controls `PKG.CONTRACTS`, `UI.SURFACES.CHROMIUM`, and `UI.SURFACES.FIREFOX` for profiles `changed` and `full`.

### 2.2 26 Package Contract Cases (`13` Selected Identities × `PASS` + `FAULT`)

| Selected Package | Version | Population | Passing Case ID | Fault Case ID | Expected Fault Finding ID |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `@gui3/atlas-framework` | `0.1.0-alpha.1` | `workingSelection` | `CONTRACT.ATLAS_FRAMEWORK.PASS` | `CONTRACT.ATLAS_FRAMEWORK.FAULT` | `FINDING.ATLAS.UNREGISTERED_CASE_OR_PEER_MISMATCH` |
| `@gui3/charts` | `0.1.0` | `formalPin` | `CONTRACT.CHARTS.PASS` | `CONTRACT.CHARTS.FAULT` | `FINDING.N11.DATA_GAP_OR_COUPLING_VIOLATION` |
| `@gui3/containers` | `0.1.0-alpha.5` | `workingSelection` | `CONTRACT.CONTAINERS.PASS` | `CONTRACT.CONTAINERS.FAULT` | `FINDING.N07.UNSUPPORTED_HOST_COMPATIBILITY_SUBSTITUTION` |
| `@gui3/echarts-offline-bridge` | `5.6.1` | `scopedBridgeSelection` | `CONTRACT.ECHARTS_BRIDGE.PASS` | `CONTRACT.ECHARTS_BRIDGE.FAULT` | `FINDING.BRIDGE.IDENTITY_OR_ISOLATED_SAMPLE_REGRESSION` |
| `@gui3/forms` | `0.1.0-alpha.2` | `workingSelection` | `CONTRACT.FORMS.PASS` | `CONTRACT.FORMS.FAULT` | `FINDING.N09.DRAFT_BOUNDARY_OR_EXPORT_VIOLATION` |
| `@gui3/lint` | `0.1.0` | `formalPin` | `CONTRACT.LINT.PASS` | `CONTRACT.LINT.FAULT` | `FINDING.N04.LINT_POLICY_VIOLATION` |
| `@gui3/primitives` | `0.1.0-alpha.2` | `workingSelection` | `CONTRACT.PRIMITIVES.PASS` | `CONTRACT.PRIMITIVES.FAULT` | `FINDING.N06.MISSING_EXPORT_OR_ACCESSIBLE_LABEL` |
| `@gui3/qa` | `0.1.0-alpha.1` | `workingSelection` | `CONTRACT.QA.PASS` | `CONTRACT.QA.FAULT` | `FINDING.N13.DISHONEST_SCOPE_OR_SUPPRESSED_VISUAL_HOLD` |
| `@gui3/standards` | `0.4.1` | `formalPin` | `CONTRACT.STANDARDS.PASS` | `CONTRACT.STANDARDS.FAULT` | `FINDING.N01.STANDARDS_CONTRACT_BREACH` |
| `@gui3/table` | `0.1.0-alpha.2` | `workingSelection` | `CONTRACT.TABLE.PASS` | `CONTRACT.TABLE.FAULT` | `FINDING.N10.STANDALONE_BOUNDARY_OR_SELECTION_SCOPE_VIOLATION` |
| `@gui3/tokens` | `0.4.0` | `formalPin` | `CONTRACT.TOKENS.PASS` | `CONTRACT.TOKENS.FAULT` | `FINDING.N03.INVALID_TOKEN_ALIAS` |
| `@gui3/tree` | `0.1.0-alpha.1` | `workingSelection` | `CONTRACT.TREE.PASS` | `CONTRACT.TREE.FAULT` | `FINDING.N08.PEER_OR_SNAPSHOT_INVARIANT_FAILURE` |
| `@gui3/ux-core` | `0.1.0` | `formalPin` | `CONTRACT.UX_CORE.PASS` | `CONTRACT.UX_CORE.FAULT` | `FINDING.N05.PORTAL_AND_EXPORT_CONTRACT_VIOLATION` |

### 2.3 13 Observable Browser UI Journeys (`2` per Surface `N06`–`N11` + `STARTER.REGISTER`)

| Surface | Journey ID | Package | Published Atlas / Route | Observed Facts (`chromium` & `firefox`) |
| :--- | :--- | :--- | :--- | :--- |
| `N06` | `N06.COMBOBOX.KEYBOARD` | `@gui3/primitives@0.1.0-alpha.2` | `GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html` | `n06ComboboxFocused`, `n06ComboboxEscapePreserved`, `n06ComboboxCommittedSampleValid` |
| `N06` | `N06.POPOVER.FOCUS_RETURN` | `@gui3/primitives@0.1.0-alpha.2` | `GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html` | `n06NestedDialogEscapeFocusedRestore`, `n06PopoverEscapeFocusedTrigger` |
| `N07` | `N07.WORKSPACE` | `@gui3/containers@0.1.0-alpha.5` | `GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html` | `restoredSearch`, `focusReturned` |
| `N07` | `N07.SASH.TOOLBAR_BREAKPOINTS` | `@gui3/containers@0.1.0-alpha.5` | `GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html#panes` | `n07SashKeyboardResized`, `n07ToolbarShortAt735`, `n07ToolbarIconsAt530And320` |
| `N08` | `N08.COLLAPSE.ZERO_SELECTION` | `@gui3/tree@0.1.0-alpha.1` | `GUI3-N08-Tree-Atlas.html#collapse` | `n08SelectedZeroBeforeCollapse`, `n08CollapsedFocusVisibleAncestor`, `n08RetainedZeroSelection`, `n08RecoveredZeroSelectionAfterExpand` |
| `N08` | `N08.FILTER.EXPANSION_ORDER` | `@gui3/tree@0.1.0-alpha.1` | `GUI3-N08-Tree-Atlas.html#filter` | `n08FilterProjectedPath`, `n08FilterEmptyOnNoMatch`, `n08ClearedFilterPreservedExpansionAndOrder` |
| `N09` | `N09.VALIDATION.SUMMARY_REPAIR` | `@gui3/forms@0.1.0-alpha.2` | `GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html#focus` | `n09SummaryRevealedCollapsedZeroEntityField`, `n09RepairClearedInvalidAndCommitted` |
| `N09` | `N09.DRAFT.RESET_DISCARD` | `@gui3/forms@0.1.0-alpha.2` | `GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html#inspector` | `n09InvalidDraftRetainedCommitted`, `n09DiscardOrEscapeRestoredVisibleValue` |
| `N10` | `N10.QUERY.SORT_FILTER_ZERO` | `@gui3/table@0.1.0-alpha.2` | `GUI3-N10-Table-Atlas-0.1.0-alpha.2.html#local-browse-bulk` | `n10SortedAndFilteredRowZero`, `n10ResetRestoredRowCount` |
| `N10` | `N10.BULK.SELECTION_AND_CHART_RETURN` | `@gui3/table@0.1.0-alpha.2` | `GUI3-N10-Table-Atlas-0.1.0-alpha.2.html#local-browse-bulk` | `n10BulkSelectionOutcomeVerified`, `n10ChartDialogEscapeReturnedFocus` |
| `N11` | `N11.BOUNDARY.SPARSE_ZERO_VS_NULL` | `@gui3/charts@0.1.0` | `GUI3-Charts-Atlas-0.1.0.html#sparse` | `n11SparseZeroDistinctFromNullGap`, `n11KeyboardReadoutAnnouncedPoint` |
| `N11` | `N11.BRIDGE.HOST_ACCESSIBLE_TABLE_IDENTITY` | `@gui3/echarts-offline-bridge@5.6.1` | `GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html#host` | `n11BridgeDistinctIdentityVerified`, `n11IsolatedZeroSvgAndHostEscapeReturnedFocus` |
| `STARTER` | `STARTER.REGISTER` | `@gui3/primitives@0.1.0-alpha.2` | `assets/starter/preview/index.html` | `inspectedZero` |

### 2.4 How a New Convention Adds Its Tests & Identifies Affected Consumers (`INC.10.WORKED_EXAMPLE_NEW_CONVENTION`)
- In `fixtures/contracts/incremental/10-worked-example-new-convention.fixture.json` (and `worked-example/`), introducing `PRM-CONV-007` (*Tooltip Escape dismissal without host command activation* on `@gui3/primitives`) enters atomically with:
  1. Positive fixture `CONTRACT.PRIMITIVES.TOOLTIP_ESC.PASS` (`PASS`, `findingId: null`) and deliberate fault fixture `CONTRACT.PRIMITIVES.TOOLTIP_ESC.FAULT` (`FAIL`, `findingId: "FINDING.N06.TOOLTIP_ESCAPE_ACTIVATES_TRIGGER"`),
  2. Browser scenario `N06.TOOLTIP.ESCAPE_DISMISS` (`n06TooltipEscapeRetainedTriggerFocus`, `n06TooltipEscapeDidNotActivateTrigger`), and
  3. Reverse `gui3Peers` traversal over `config/package-catalog.json` automatically selecting `@gui3/primitives` plus all **6** downstream consumers (`@gui3/charts`, `@gui3/containers`, `@gui3/forms`, `@gui3/qa`, `@gui3/table`, `@gui3/tree`) while excluding all **6** unrelated packages (`@gui3/atlas-framework`, `@gui3/echarts-offline-bridge`, `@gui3/lint`, `@gui3/standards`, `@gui3/tokens`, `@gui3/ux-core`) and preserving all prior case IDs and `r5` evidence revisions.

## 3. Verification Proof & Exact Replay Commands for Executor 04

Tested on Linux x86_64 (Git 2.39.5, Python 3.11.2, Node.js):

1. **Restore Clean `r5` Checkout & Apply Scoped Patch (`exit 0`)**:
   ```sh
   git clone --no-checkout GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle repo
   git -C repo checkout --detach release/repo-2026-12-01-r5
   GIT_COMMITTER_NAME="Gemini Carbon A (Executor 01)" GIT_COMMITTER_EMAIL="executor-01@gui3.local" \
     git -C repo am --committer-date-is-author-date ../0013-01-conventions-coverage-catalog.patch
   git -C repo rev-parse HEAD "HEAD^{tree}"
   # Expected: 0631330d757de420f1b406b37d705339e4c2d2d3 / cf3b4b0e647e9491ee7d2c4a576f5dab674cdf62
   ```
2. **Validate Catalog, JSON Schemas (`v1.0.0`), Dynamic Discovery, 26 Contracts, 13 Journeys, 8 Manual Records & 10 Incremental Fixtures (`exit 0`)**:
   ```sh
   node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs
   node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs --verify-negative-controls --json
   ```
3. **Verify `r5` Repository Workflow (`13` identities), Contract Tests (`5/5`), and Release Verifier (`12/12`) (`exit 0`)**:
   ```sh
   PYTHONDONTWRITEBYTECODE=1 npm run packages
   PYTHONDONTWRITEBYTECODE=1 npm run check
   PYTHONDONTWRITEBYTECODE=1 npm test
   PYTHONDONTWRITEBYTECODE=1 npm run verify:release:test
   ```
4. **Verify Baseline Reference Tests (`230` hashes, `56/56` Node cases) & Incremental Coverage Checker (`17/17` cases) (`exit 0`)**:
   ```sh
   (cd r5-reference-tests && node verify-files.mjs && node run-tests.mjs)
   (cd incremental-checker && node replay.mjs)
   ```
5. **Native Windows PowerShell Replay (`MANUAL.HOST.WINDOWS_NATIVE_SHELL`)**:
   ```powershell
   git apply --index 0013-01-conventions-coverage-catalog.patch; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs --verify-negative-controls --json
   ```

## 4. Overrides / Gaps / Follow-ups

- **Active Overrides**: None (`0`).
- **`VISUAL.N13` Open Pilot Hold (`MANUAL.N13.VISUAL_BASELINE_ADJUDICATION`)** — **Owner**: Executor 03 (Claude Opus 5.5) & Executor 02 (Gemini Carbon B). Preserved as `HOLD` in `catalog/controls.json` and `catalog/manual-requirements.json` until the 2.2533%–2.2826% four-theme pixel drift and archived `aria-required-children` fixture are adjudicated.
- **Explicit Manual / Native-Host / Hardware Gates (`8` registered in `catalog/manual-requirements.json`)** — **Owners**: N06, N07, N08, N09, N10, N11, N13 package owners + Executor 02/03/04. Live screen-reader reviews, native Code-OSS 1.140.0 `AuxiliaryWindow` / `ICommandService` checks, physical 60 Hz GPU display cadence (`M6-Charts`, `M6-Table`), and native Windows shell execution remain tracked explicitly without silent skips.
