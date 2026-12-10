# GUI3 Iteration 0013 — Executor 01 (Gemini Carbon A) — Frozen Catalog, Contract Fixtures & Handoff Receipt (`v1.1.0`)

- **Slot & Role**: Executor 01 · Gemini Carbon A (`tools/gui3-conventions-coverage/catalog/` & `tools/gui3-conventions-coverage/fixtures/contracts/`)
- **Assignment & Blueprint**: [Executor 01 Assignment and Handoff](https://docs.google.com/document/d/1KEFyTV4O3Ayj-ToHs2yDPqP3-Aky6DCQtMYXKRFDYVw/edit) · [Shared Iteration 0013 Blueprint](https://docs.google.com/document/d/1Wez4MROkaiJWai8qQMn67FI66p8q-iYREoLObgzUl68/edit) · [GOV-COV-001 Incremental Coverage Rule](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2)
- **Executor 01 Output Folder**: [GUI3 Iteration 0013 — Executor 01 — Outputs](https://drive.google.com/drive/folders/1JxLIBeyVqPkjEKMm6QV3MOST_wciGNzm)
- **Downstream Handoff Targets**:
  - **Executor 02 · Gemini Carbon B** ([Assignment](https://docs.google.com/document/d/1KiYQBlvttkqQ8h6AFrlkMuiyNH5UZN6E8yb2eLyhpJY/edit) · [Output Folder](https://drive.google.com/drive/folders/1dnp7iri4vw-38f0qa54IkFwMqBFJQFgh)) — Frozen `v1.1.0` interface, DSL extensions, versioned consumer graph & stable case IDs (100% ID-compatible with `v1.0.0`)
  - **Executor 04 · GPT Sol 6.2** ([Assignment](https://docs.google.com/document/d/1oHgFj87PnsSV6vW4ByRfeN5rt-L2MJI2cmy91-eNR50/edit) · [Output Folder](https://drive.google.com/drive/folders/1HygAGJCtt35CvU_3N1EfwUApA7fk6hcw)) — Scoped `v1.1.0` Git patch, SHA-256, frozen manifest & replay commands
  - **Executor 03 · Claude Opus 5.5** ([Assignment](https://docs.google.com/document/d/1KFdViHjW1x73qvCiXl7tnl6DBlTt69opXnWs_GXHeVo/edit) · [Pre-Freeze Matrix MD](https://drive.google.com/file/d/1-DGYl8AQk1-ojCIbBQ0EyMYyKviGgIaL/view) · [Pre-Freeze Matrix JSON](https://drive.google.com/file/d/1tySztfdJa5pgK-k5FTmZvggL3iFu0oJR/view)) — 1:1 `qaMatrixRef` alignment (`X03-PKG-01..13`, `X03-UI-N06-1..N11-2`, `X03-INC-01..13`) and closure of `F-03-001`, `F-03-002`, `F-03-003`/`G09`, and `X03-INJ-13/14`
- **Base / Parent Release**: Tag `release/repo-2026-12-01-r5` · Base & Parent Commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` · Base Tree `a388390d65d9bb4f3720c91554321b701d8497e8` ([Full r5 Git Bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view) SHA-256 `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32`; [r5 Repository ZIP](https://drive.google.com/file/d/1NV3xLhzwAxmqHtVnmqwqviMVpLcRWZFj/view) SHA-256 `11fabd5405cc5c7a0132e56be96ac65192934007e1d2f3a442ba110776190c57`)
- **Active Frozen Candidate (`schemaVersion: "1.1.0"`)**:
  - **Candidate Commit & Tree**: Commit `a39a7a6561cba074f4f510c468a856d6ecd0b3e0` · Tree `cd2a7bc5473b827d21be26988c7c2b947c599d46` (`71` added paths strictly inside owned roots)
  - **Scoped Git Patch (`v1.1.0`)**: [0013-01-conventions-coverage-catalog-v1.1.0.patch](https://drive.google.com/file/d/1MxANBVu9NOg2xBoK0MvmY34LGp68-GhD/view?usp=drivesdk) · `665,291` bytes · SHA-256 `80b8b2ee3d0c039018932fd35986d8ff76667c523b4a1b2df02a65e40c224bab`
  - **Frozen Manifest JSON (`v1.1.0`)**: [0013-01-frozen-manifest-v1.1.0.json](https://drive.google.com/file/d/16FnsmIClMvoCacVcXskA70ADs8qvKEKc/view?usp=drivesdk) · `51,662` bytes · SHA-256 `b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958`
  - **Interface, DSL Extensions & Stable Case IDs JSON (`v1.1.0` for 02)**: [0013-01-interface-and-case-ids-v1.1.0.json](https://drive.google.com/file/d/13yzqu35pnE6cT9Ozw9GwW1wAhaT1J_6Z/view?usp=drivesdk) · `26,385` bytes · SHA-256 `1731253d372f29cb248b1c61ef303f7e0ccf0c46eb99a117167bac7bd963ef49`
  - **SHA-256 Checksums (`v1.1.0`)**: [0013-01-SHA256SUMS-v1.1.0.txt](https://drive.google.com/file/d/1U-oihTClp83H8kVOtA0LagNYsfMMi8Wx/view?usp=drivesdk) · `421` bytes · SHA-256 `6e12f410a7bb64f33d21282e6f336397613d15bc9b2a28c1a94b430fb5df5577`
- **Preserved Early & `v1.0.0` Freeze Records (Untouched in Drive)**:
  - Early Stable Case IDs: [0013-01-early-case-ids.json](https://drive.google.com/file/d/1Mb1kMFOsF2C6hzeUd9QuS3PyjA7zTr9D/view?usp=drivesdk) (`17,630` B · SHA-256 `ed46ab8e38233438887edd6b6ca3ac55b1b7ac562a8545eb1ca7c08f891cd8e7`) · [0013-01-early-case-ids.md](https://drive.google.com/file/d/1rl8sbmOSzQge3IRMeHUh8vt2KXDkA4DL/view?usp=drivesdk)
  - Archived `v1.0.0` Patch & Manifest (`0631330d` / tree `cf3b4b0e`): [0013-01-conventions-coverage-catalog.patch](https://drive.google.com/file/d/1d38UXDfbSpeHwIvr-UG2XaJ7LcN02uth/view?usp=drivesdk) (`492,731` B · SHA-256 `c6b661927bad8b9dc22ecdb1b2d57a5b32784701995f468666175ca2ad9dcff6`) · [0013-01-frozen-manifest.json](https://drive.google.com/file/d/1OjbzbQkI3XwWvTGDToZNQAc5hZo5rtih/view?usp=drivesdk) (`41,270` B · SHA-256 `6c13c8b9c25c0acb5dcb12fcde4bead5930ff7ae1a1e0f6c99afc36db8dffb5a`)

## 1. Owned Path Inventory & `v1.1.0` Pre-Freeze Alignment (71 Added Files, 0 Out-of-Scope Edits)

Added **71** files strictly under `tools/gui3-conventions-coverage/catalog/` (`28` files) and `tools/gui3-conventions-coverage/fixtures/contracts/` (`43` files). Zero edits were made to `runner/`, `tests/`, `fixtures/browser/`, `package.json`, `package-lock.json` (owned by Executor 02), `tools/conformance/`, `tools/design-governance/`, or `packages/*`.

1. **Dynamic Denominator & Separate Populations (`G03`, `X03-INJ-13`, `X03-INJ-14`)**:
   - Discovers all **13** selected `r5` identities from `config/package-catalog.json` (`5` formal pins: `@gui3/charts@0.1.0`, `@gui3/lint@0.1.0`, `@gui3/standards@0.4.1`, `@gui3/tokens@0.4.0`, `@gui3/ux-core@0.1.0`; `7` working alphas; `1` distinct scoped SVG bridge `@gui3/echarts-offline-bridge@5.6.1`), records `@gui3/containers@0.1.0-alpha.3` separately in `compatibilityCopies`, and excludes held `@gui3/patterns@0.1.0-alpha.1` (`N12`) while failing closed with `FINDING.COV.UNCOVERED_SELECTED_PACKAGE` or `FINDING.COV.HELD_PACKAGE_LEAKED`.
2. **Version-Scoped Dependency Graph (`F-03-002`, `X03-INC-09/10/11`)**:
   - `catalog/dependency-graph.json` (`14` versioned nodes, `33` edges) and `resolveAffectedPackagesByVersion()` resolve `gui3Peers` ranges and `compatibility[].usedBy` by exact version: standalone `@gui3/containers@0.1.0-alpha.5` selects `["@gui3/containers"]` alone (`INC.13.STANDALONE_ALPHA5_VERSIONED_IMPACT`), whereas compatibility `@gui3/containers@0.1.0-alpha.3` selects `["@gui3/charts", "@gui3/containers", "@gui3/forms", "@gui3/table", "@gui3/tree"]` (`INC.12.COMPATIBILITY_ALPHA3_IMPACT`), and unapproved `alpha.3 -> alpha.4` substitution blocks with `HOLD` (`INC.11.WRONG_HOST_PIN_COMPAT_DRIFT`).
3. **Explicit Scenario DSL Extension Contract & 18 Validation Cases (`F-03-003`, `G09`)**:
   - `catalog/dsl-extensions.json`, strict per-op `oneOf` branches in `catalog/schemas/scenarios.schema.json`, and `fixtures/contracts/dsl/dsl-extension-cases.json` (`9` PASS + `9` FAULT cases) schema-validate and exercise added ops (`fill`, `checkValue`, `checkCount`, `setViewport`, `setTheme`), roles (`separator`, `toolbar`, `searchbox`, `textbox`, `region`, `columnheader`, `checkbox`, `status`, `table`, `grid`, `link`), keys (`ArrowLeft`, `ArrowRight`, `Home`, `End`), attributes (`aria-valuenow`, `data-mode`, `aria-invalid`, `aria-sort`), and target selectors (`frame`, `testId`, `exact`).
4. **Symlink-Safe Validator CLI (`F-03-001`, `X03-INC-16`)**:
   - `catalog/validate-catalog.mjs` resolves `realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))` so symlinked / `npm bin` invocations return identical JSON output (exit `0`) on valid runs and nonzero exit (`1`) on invalid flags.

## 2. Stable Case & Journey Inventory (`100%` ID-Preserved from `v1.0.0`)

### 2.1 26 Package Contract Cases (`13` Selected Identities × `PASS` + `FAULT`)

| QA Ref | Selected Package | Version | Population | Passing Case ID | Fault Case ID | Expected Fault Finding ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `X03-PKG-01` | `@gui3/atlas-framework` | `0.1.0-alpha.1` | `workingSelection` | `CONTRACT.ATLAS_FRAMEWORK.PASS` | `CONTRACT.ATLAS_FRAMEWORK.FAULT` | `FINDING.ATLAS.UNREGISTERED_CASE_OR_PEER_MISMATCH` |
| `X03-PKG-02` | `@gui3/charts` | `0.1.0` | `formalPin` | `CONTRACT.CHARTS.PASS` | `CONTRACT.CHARTS.FAULT` | `FINDING.N11.DATA_GAP_OR_COUPLING_VIOLATION` |
| `X03-PKG-03` | `@gui3/containers` | `0.1.0-alpha.5` | `workingSelection` | `CONTRACT.CONTAINERS.PASS` | `CONTRACT.CONTAINERS.FAULT` | `FINDING.N07.UNSUPPORTED_HOST_COMPATIBILITY_SUBSTITUTION` |
| `X03-PKG-04` | `@gui3/echarts-offline-bridge` | `5.6.1` | `scopedBridgeSelection` | `CONTRACT.ECHARTS_BRIDGE.PASS` | `CONTRACT.ECHARTS_BRIDGE.FAULT` | `FINDING.BRIDGE.IDENTITY_OR_ISOLATED_SAMPLE_REGRESSION` |
| `X03-PKG-05` | `@gui3/forms` | `0.1.0-alpha.2` | `workingSelection` | `CONTRACT.FORMS.PASS` | `CONTRACT.FORMS.FAULT` | `FINDING.N09.DRAFT_BOUNDARY_OR_EXPORT_VIOLATION` |
| `X03-PKG-06` | `@gui3/lint` | `0.1.0` | `formalPin` | `CONTRACT.LINT.PASS` | `CONTRACT.LINT.FAULT` | `FINDING.N04.LINT_POLICY_VIOLATION` |
| `X03-PKG-07` | `@gui3/primitives` | `0.1.0-alpha.2` | `workingSelection` | `CONTRACT.PRIMITIVES.PASS` | `CONTRACT.PRIMITIVES.FAULT` | `FINDING.N06.MISSING_EXPORT_OR_ACCESSIBLE_LABEL` |
| `X03-PKG-08` | `@gui3/qa` | `0.1.0-alpha.1` | `workingSelection` | `CONTRACT.QA.PASS` | `CONTRACT.QA.FAULT` | `FINDING.N13.DISHONEST_SCOPE_OR_SUPPRESSED_VISUAL_HOLD` |
| `X03-PKG-09` | `@gui3/standards` | `0.4.1` | `formalPin` | `CONTRACT.STANDARDS.PASS` | `CONTRACT.STANDARDS.FAULT` | `FINDING.N01.STANDARDS_CONTRACT_BREACH` |
| `X03-PKG-10` | `@gui3/table` | `0.1.0-alpha.2` | `workingSelection` | `CONTRACT.TABLE.PASS` | `CONTRACT.TABLE.FAULT` | `FINDING.N10.STANDALONE_BOUNDARY_OR_SELECTION_SCOPE_VIOLATION` |
| `X03-PKG-11` | `@gui3/tokens` | `0.4.0` | `formalPin` | `CONTRACT.TOKENS.PASS` | `CONTRACT.TOKENS.FAULT` | `FINDING.N03.INVALID_TOKEN_ALIAS` |
| `X03-PKG-12` | `@gui3/tree` | `0.1.0-alpha.1` | `workingSelection` | `CONTRACT.TREE.PASS` | `CONTRACT.TREE.FAULT` | `FINDING.N08.PEER_OR_SNAPSHOT_INVARIANT_FAILURE` |
| `X03-PKG-13` | `@gui3/ux-core` | `0.1.0` | `formalPin` | `CONTRACT.UX_CORE.PASS` | `CONTRACT.UX_CORE.FAULT` | `FINDING.N05.PORTAL_AND_EXPORT_CONTRACT_VIOLATION` |

### 2.2 13 Observable Browser UI Journeys (`2` per Surface `N06`–`N11` + `STARTER.REGISTER`)

| QA Ref | Surface | Journey ID | Package | Published Atlas / Route | Observed Facts (`chromium` & `firefox`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `X03-UI-N06-1` | `N06` | `N06.COMBOBOX.KEYBOARD` | `@gui3/primitives@0.1.0-alpha.2` | `GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html` | `n06ComboboxFocused`, `n06ComboboxEscapePreserved`, `n06ComboboxCommittedSampleValid` |
| `X03-UI-N06-2` | `N06` | `N06.POPOVER.FOCUS_RETURN` | `@gui3/primitives@0.1.0-alpha.2` | `GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html` | `n06NestedDialogEscapeFocusedRestore`, `n06PopoverEscapeFocusedTrigger` |
| `X03-UI-N07-1` | `N07` | `N07.WORKSPACE` | `@gui3/containers@0.1.0-alpha.5` | `GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html` | `restoredSearch`, `focusReturned` |
| `X03-UI-N07-2` | `N07` | `N07.SASH.TOOLBAR_BREAKPOINTS` | `@gui3/containers@0.1.0-alpha.5` | `GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html#panes` | `n07SashKeyboardResized`, `n07SashArrowLeftRestored`, `n07ToolbarShortAt735`, `n07ToolbarIconsAt530And320` |
| `X03-UI-N08-1` | `N08` | `N08.COLLAPSE.ZERO_SELECTION` | `@gui3/tree@0.1.0-alpha.1` | `GUI3-N08-Tree-Atlas.html#collapse` | `n08SelectedZeroBeforeCollapse`, `n08CollapsedFocusVisibleAncestor`, `n08RetainedZeroSelection`, `n08RecoveredZeroSelectionAfterExpand` |
| `X03-UI-N08-2` | `N08` | `N08.FILTER.EXPANSION_ORDER` | `@gui3/tree@0.1.0-alpha.1` | `GUI3-N08-Tree-Atlas.html#filter` | `n08FilterProjectedPath`, `n08FilterEmptyOnNoMatch`, `n08ClearedFilterPreservedExpansionAndOrder` |
| `X03-UI-N09-1` | `N09` | `N09.VALIDATION.SUMMARY_REPAIR` | `@gui3/forms@0.1.0-alpha.2` | `GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html#focus` | `n09SummaryRevealedCollapsedZeroEntityField`, `n09RepairClearedInvalidAndCommitted` |
| `X03-UI-N09-2` | `N09` | `N09.DRAFT.RESET_DISCARD` | `@gui3/forms@0.1.0-alpha.2` | `GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html#inspector` | `n09InvalidDraftRetainedCommitted`, `n09DiscardOrEscapeRestoredVisibleValue` |
| `X03-UI-N10-1` | `N10` | `N10.QUERY.SORT_FILTER_ZERO` | `@gui3/table@0.1.0-alpha.2` | `GUI3-N10-Table-Atlas-0.1.0-alpha.2.html#local-browse-bulk` | `n10ColumnHeaderAriaSortAscending`, `n10ColumnHeaderAriaSortDescending`, `n10SortedAndFilteredRowZero`, `n10ResetRestoredRowCount` |
| `X03-UI-N10-2` | `N10` | `N10.BULK.SELECTION_AND_CHART_RETURN` | `@gui3/table@0.1.0-alpha.2` | `GUI3-N10-Table-Atlas-0.1.0-alpha.2.html#local-browse-bulk` | `n10BulkSelectionOutcomeVerified`, `n10ChartDialogEscapeReturnedFocus` |
| `X03-UI-N11-1` | `N11` | `N11.BOUNDARY.SPARSE_ZERO_VS_NULL` | `@gui3/charts@0.1.0` | `GUI3-Charts-Atlas-0.1.0.html#sparse` | `n11SparseZeroDistinctFromNullGap`, `n11KeyboardReadoutAnnouncedPoint` |
| `X03-UI-N11-2` | `N11` | `N11.BRIDGE.HOST_ACCESSIBLE_TABLE_IDENTITY` | `@gui3/echarts-offline-bridge@5.6.1` | `GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html#host` | `n11BridgeDistinctIdentityVerified`, `n11IsolatedZeroSvgAndHostEscapeReturnedFocus` |
| `PILOT` | `STARTER` | `STARTER.REGISTER` | `@gui3/primitives@0.1.0-alpha.2` | `assets/starter/preview/index.html` | `inspectedZero` |

### 2.3 Worked Example: New Convention + Tests + Automatic Consumer Selection (`INC.10.WORKED_EXAMPLE_NEW_CONVENTION`)
- `fixtures/contracts/incremental/10-worked-example-new-convention.fixture.json` (`worked-example/`) demonstrates `PRM-CONV-007` (*Tooltip Escape dismissal without host command activation* on `@gui3/primitives@0.1.0-alpha.2`) entering in the same change as `CONTRACT.PRIMITIVES.TOOLTIP_ESC.PASS`, `CONTRACT.PRIMITIVES.TOOLTIP_ESC.FAULT` (`FINDING.N06.TOOLTIP_ESCAPE_ACTIVATES_TRIGGER`), `N06.TOOLTIP.ESCAPE_DISMISS`, and automatic consumer discovery selecting `@gui3/primitives` plus all **6** downstream consumers (`@gui3/charts`, `@gui3/containers`, `@gui3/forms`, `@gui3/qa`, `@gui3/table`, `@gui3/tree`) while excluding all **6** unrelated packages.

## 3. Exact Replay & Verification Commands for Executor 04 (`exit 0`)

```sh
# 1. Verify patch SHA-256 and apply onto clean r5 checkout (commit 6db2fa4720dd21761ae8a3631e52c732efa4282a)
echo "80b8b2ee3d0c039018932fd35986d8ff76667c523b4a1b2df02a65e40c224bab  0013-01-conventions-coverage-catalog-v1.1.0.patch" | sha256sum -c -
GIT_COMMITTER_NAME="Gemini Carbon A (Executor 01)" GIT_COMMITTER_EMAIL="executor-01@gui3.local" \
  git am --committer-date-is-author-date 0013-01-conventions-coverage-catalog-v1.1.0.patch

# 2. Confirm exact commit, tree, and 71 owned paths
git rev-parse HEAD HEAD^{tree} HEAD^
# Expected:
#   HEAD       = a39a7a6561cba074f4f510c468a856d6ecd0b3e0
#   HEAD^{tree}= cd2a7bc5473b827d21be26988c7c2b947c599d46
#   HEAD^      = 6db2fa4720dd21761ae8a3631e52c732efa4282a
git diff --name-only HEAD^ HEAD

# 3. Validate schemas, 26 contract fixtures, 18 DSL cases, 13 UI journeys, 13 incremental fixtures & negative controls
node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs
node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs --verify-negative-controls --json

# 4. Re-verify r5 repository suites remain untouched (5/5 + 12/12 PASS)
npm run packages && npm run check && npm test && npm run verify:release:test
```
