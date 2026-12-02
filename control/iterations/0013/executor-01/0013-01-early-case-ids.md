# GUI3 Iteration 0013 — Executor 01 Early Catalog Shape & Stable Case IDs for Executor 02

- **Author**: Executor 01 · Gemini Carbon A (`tools/gui3-conventions-coverage/catalog/` & `tools/gui3-conventions-coverage/fixtures/contracts/`)
- **Target Consumers**: Executor 02 · Gemini Carbon B (`runner/`, `tests/`, `fixtures/browser/`), Executor 03 · Claude Opus 5.5, Executor 04 · GPT Sol 6.2
- **Machine-Readable Contract**: `0013-01-early-case-ids.json` (SHA-256: `ed46ab8e38233438887edd6b6ca3ac55b1b7ac562a8545eb1ca7c08f891cd8e7`)
- **Schema Version**: `1.0.0` (JSON Schema Draft 2020-12)
- **Base Release**: `release/repo-2026-12-01-r5` (`6db2fa4720dd21761ae8a3631e52c732efa4282a`, tree `a388390d65d9bb4f3720c91554321b701d8497e8`)
- **Dynamic Denominator Source**: `config/package-catalog.json` (`13` selected identities = `5` formal pins + `7` working alphas + `1` scoped SVG bridge; separate `compatibility` `@gui3/containers@0.1.0-alpha.3` and `held` `@gui3/patterns@0.1.0-alpha.1`)

## 1. Frozen 26 Package Contract Case IDs (`13 × PASS / FAULT`)

| Package | Version | Population | Pass Case ID | Fault Case ID | Expected Fault Finding ID |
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

## 2. Frozen 13 Browser UI Journey IDs (`12` N06–N11 Journeys + `STARTER.REGISTER`)

| Surface | Journey Case ID | Owning Package | Atlas / Host Entrypoint | Observed Fact Keys (`chromium` & `firefox`) |
| :--- | :--- | :--- | :--- | :--- |
| `N06` | `N06.COMBOBOX.KEYBOARD` | `@gui3/primitives@0.1.0-alpha.2` | `packages/gui3-primitives/GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html` | `n06ComboboxEscapePreserved`, `n06ComboboxCommittedSampleValid` |
| `N06` | `N06.POPOVER.FOCUS_RETURN` | `@gui3/primitives@0.1.0-alpha.2` | `packages/gui3-primitives/GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html` | `n06NestedDialogEscapeFocusedRestore`, `n06PopoverEscapeFocusedTrigger` |
| `N07` | `N07.WORKSPACE` | `@gui3/containers@0.1.0-alpha.5` | `packages/gui3-containers/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html` | `restoredSearch`, `focusReturned` |
| `N07` | `N07.SASH.TOOLBAR_BREAKPOINTS` | `@gui3/containers@0.1.0-alpha.5` | `packages/gui3-containers/GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html#panes` | `n07SashKeyboardResized`, `n07ToolbarShortAt735`, `n07ToolbarIconsAt530And320` |
| `N08` | `N08.COLLAPSE.ZERO_SELECTION` | `@gui3/tree@0.1.0-alpha.1` | `packages/gui3-tree/GUI3-N08-Tree-Atlas.html#collapse` | `n08CollapsedFocusVisibleAncestor`, `n08RetainedZeroSelection` |
| `N08` | `N08.FILTER.EXPANSION_ORDER` | `@gui3/tree@0.1.0-alpha.1` | `packages/gui3-tree/GUI3-N08-Tree-Atlas.html#filter` | `n08FilterProjectedPath`, `n08ClearedFilterPreservedExpansionAndOrder` |
| `N09` | `N09.VALIDATION.SUMMARY_REPAIR` | `@gui3/forms@0.1.0-alpha.2` | `packages/gui3-forms/GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html#focus` | `n09SummaryRevealedCollapsedZeroEntityField`, `n09RepairClearedInvalidAndCommitted` |
| `N09` | `N09.DRAFT.RESET_DISCARD` | `@gui3/forms@0.1.0-alpha.2` | `packages/gui3-forms/GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html#inspector` | `n09InvalidDraftRetainedCommitted`, `n09DiscardOrEscapeRestoredVisibleValue` |
| `N10` | `N10.QUERY.SORT_FILTER_ZERO` | `@gui3/table@0.1.0-alpha.2` | `packages/gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html#local-browse-bulk` | `n10SortedAndFilteredRowZero`, `n10ResetRestoredRowCount` |
| `N10` | `N10.BULK.SELECTION_AND_CHART_RETURN` | `@gui3/table@0.1.0-alpha.2` | `packages/gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html#local-browse-bulk` | `n10BulkSelectionOutcomeVerified`, `n10ChartDialogEscapeReturnedFocus` |
| `N11` | `N11.BOUNDARY.SPARSE_ZERO_VS_NULL` | `@gui3/charts@0.1.0` | `packages/gui3-charts/GUI3-Charts-Atlas-0.1.0.html#sparse` | `n11SparseZeroDistinctFromNullGap`, `n11KeyboardReadoutAnnouncedPoint` |
| `N11` | `N11.BRIDGE.HOST_ACCESSIBLE_TABLE_IDENTITY` | `@gui3/echarts-offline-bridge@5.6.1` | `packages/gui3-echarts-offline-bridge/GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html` | `n11BridgeDistinctIdentityVerified`, `n11IsolatedZeroSvgAndHostEscapeReturnedFocus` |
| `STARTER` | `STARTER.REGISTER` | `@gui3/primitives@0.1.0-alpha.2` | `assets/starter/preview/index.html` | `inspectedZero` |

## 3. Controls, Manual Requirements & Incremental Fixture IDs

- **Preserved Pilot Controls**: `GOV.COVERAGE.DELTA`, `TOKENS.BUILD`, `STYLE.CONTRACT`, `ARCH.IMPORTS`, `PKG.IDENTITY`, `AGENT.ROUTING`, `UI.WORKBENCH.CHROMIUM`, `UI.WORKBENCH.FIREFOX`, `VISUAL.N13` (render as `HOLD`), `DEBT.RATCHET`
- **Added Coverage Controls**: `PKG.CONTRACTS`, `UI.SURFACES.CHROMIUM`, `UI.SURFACES.FIREFOX`
- **Manual / Host Requirement IDs (`8`)**: `MANUAL.N06.ASSISTIVE_TECH`, `MANUAL.N07.CODEOSS_AUX_WINDOW`, `MANUAL.N08.SCREEN_READER_AND_60FPS_HW`, `MANUAL.N09.NATIVE_HOST_AND_AT`, `MANUAL.N10.M6_TABLE_AT_AND_NATIVE`, `MANUAL.N11.PHYSICAL_60HZ_AND_CODEOSS`, `MANUAL.N13.VISUAL_BASELINE_ADJUDICATION`, `MANUAL.HOST.WINDOWS_NATIVE_SHELL`
- **Incremental `GOV-COV-001` Fixture IDs (`10`)**: `INC.01.NO_CHANGE`, `INC.02.NESTED_CONVENTION_ADDED`, `INC.03.DIRECT_AND_TRANSITIVE_CONSUMERS`, `INC.04.UNRELATED_PACKAGE`, `INC.05.UNKNOWN_SCOPE`, `INC.06.MISSING_MAPPING`, `INC.07.RENAMED_RULE`, `INC.08.RETIRED_ASSERTION`, `INC.09.REPLACEMENT_OR_RETIREMENT_DECISION`, `INC.10.WORKED_EXAMPLE_NEW_CONVENTION` (`PRM-CONV-007` -> `CONTRACT.PRIMITIVES.TOOLTIP_ESC.PASS` / `CONTRACT.PRIMITIVES.TOOLTIP_ESC.FAULT` + `N06.TOOLTIP.ESCAPE_DISMISS`)
