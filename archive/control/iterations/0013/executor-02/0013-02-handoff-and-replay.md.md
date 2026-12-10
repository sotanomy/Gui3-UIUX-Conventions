# GUI3 Iteration 0013 — Executor 02 (`Gemini Carbon B`) Patch Digest, Verification Receipt, and Replay Guide

## Layers Touched

- **Layer 1–3 Static & Package Contract Harness (`tools/gui3-conventions-coverage/runner/contracts-runner.mjs`, `runner/catalog-loader.mjs`, `runner/delta-adapter.mjs`, `runner/delta-cli.mjs`)**: Bound strictly read-only to Executor 01's frozen catalog (`commit 0631330d757de420f1b406b37d705339e4c2d2d3`, `catalog/index.json` SHA-256 `42ab6d7629a9a08b5e527696ded3cac2c26b14feb96521354f9b67e627f54790`, `catalogDigestSha256` `5d3c8959352ed48aed74d9cabd8fb4996af0b2d5bf05dec38b80a5d093e8138f`) and `config/package-catalog.json` (`8971ca0b53b149f7f575726fcf112ac35cd2e383c8944f0fc2c41755b565ecc6`). Dynamically discovers all `13` selected `r5` identities (`5` formal pins, `7` working selections, `1` scoped SVG bridge; separate `0.1.0-alpha.3` shared-host compatibility copy and held `@gui3/patterns@0.1.0-alpha.1`) and evaluates all `26` contract cases (`13` positive \+ `13` fault) against extracted `.tgz` tarballs.  
- **Layer 5 Browser, Accessibility & Visual Adapter (`tools/gui3-conventions-coverage/runner/browser-adapter.mjs`, `runner/dsl-schema.mjs`, `fixtures/browser/**`)**: Executes all `13` packed UI journeys (`2` per surface across `N06`–`N11` plus `STARTER.REGISTER`) in `playwright-core@1.58.2` (`chromium` and `firefox`) with zero external network requests, compact width (`320 / 530 / 735 px`), keyboard operation, exact `ownerDocument.activeElement` focus restoration, `light` \+ `dark` Code-OSS theme verification, scoped `axe-core@4.11.0` WCAG 2.2 AA scans with `#gui3-axe-canary` negative controls, and `VISUAL.N13` 4-theme pixel comparison (`HOLD`).  
- **Layer 6 Incremental Governance & Deterministic Reporting (`tools/gui3-conventions-coverage/runner/cli.mjs`, `runner/report.mjs`, `package.json`, `package-lock.json`, `tests/*.test.mjs`)**: Exposes `npm run coverage:changed -- --base <approved-ref> --head <candidate-ref>` and `npm run coverage:full` with separate normalized reports (`report.normalized.json`) and run-specific metadata (`run-meta.json`). Preserves `tools/conformance/`, `tools/design-governance/`, Executor 01's `catalog/` and `fixtures/contracts/`, and all root `r5` files untouched (`0` overlap across `71` changed paths).

## Registry Items Reused / Added

- **Reused Immutable Baselines & Controls**: `GOV-COV-001` (`GOV.COVERAGE.DELTA`), `TOKENS.BUILD`, `STYLE.CONTRACT`, `ARCH.IMPORTS`, `PKG.IDENTITY`, `AGENT.ROUTING`, `UI.WORKBENCH.CHROMIUM`, `UI.WORKBENCH.FIREFOX`, `VISUAL.N13`, `DEBT.RATCHET`, `N07.WORKSPACE`, `STARTER.REGISTER`, `playwright-core@1.58.2`, `axe-core@4.11.0`, and `@gui3/qa@0.1.0-alpha.1`.  
- **Bound Executor 01 Catalog IDs (`26` Contracts \+ `13` UI Journeys)**:  
  - Contracts: `CONTRACT.ATLAS_FRAMEWORK.{PASS,FAULT}`, `CONTRACT.CHARTS.{PASS,FAULT}`, `CONTRACT.CONTAINERS.{PASS,FAULT}`, `CONTRACT.ECHARTS_BRIDGE.{PASS,FAULT}`, `CONTRACT.FORMS.{PASS,FAULT}`, `CONTRACT.LINT.{PASS,FAULT}`, `CONTRACT.PRIMITIVES.{PASS,FAULT}`, `CONTRACT.QA.{PASS,FAULT}`, `CONTRACT.STANDARDS.{PASS,FAULT}`, `CONTRACT.TABLE.{PASS,FAULT}`, `CONTRACT.TOKENS.{PASS,FAULT}`, `CONTRACT.TREE.{PASS,FAULT}`, `CONTRACT.UX_CORE.{PASS,FAULT}`.  
  - UI Journeys: `N06.COMBOBOX.KEYBOARD`, `N06.POPOVER.FOCUS_RETURN`, `N07.WORKSPACE`, `N07.SASH.TOOLBAR_BREAKPOINTS`, `N08.COLLAPSE.ZERO_SELECTION`, `N08.FILTER.EXPANSION_ORDER`, `N09.VALIDATION.SUMMARY_REPAIR`, `N09.DRAFT.RESET_DISCARD`, `N10.QUERY.SORT_FILTER_ZERO`, `N10.BULK.SELECTION_AND_CHART_RETURN`, `N11.BOUNDARY.SPARSE_ZERO_VS_NULL`, `N11.BRIDGE.HOST_ACCESSIBLE_TABLE_IDENTITY`, `STARTER.REGISTER`.  
- **Scenario DSL Extensions (`runner/dsl-schema.mjs`, closing `F-03-003` / `G09`)**: Added schema-validated ops (`fill`, `setViewport`, `setTheme`, `checkValue`, `checkCount`, `checkMetric`), roles (`separator`, `textbox`, `searchbox`, `spinbutton`, `checkbox`, `radio`, `columnheader`, `table`, `toolbar`, `tree`, `grid`, `gridcell`, `option`, `region`, `status`, `link`, `group`), keys (`ArrowLeft`, `ArrowRight`, `Home`, `End`), attributes (`aria-valuenow`, `aria-sort`, `data-mode`, `aria-invalid`, `data-gui3-theme`), `frame` (`iframe`), and `testId` targets, with passing and failing tests.

## Verification Proof

| Identity / Artifact | Value |
| :---- | :---- |
| Base Tag & Commit | `release/repo-2026-12-01-r5` · `6db2fa4720dd21761ae8a3631e52c732efa4282a` (tree `a388390d65d9bb4f3720c91554321b701d8497e8`) |
| Parent Commit (Executor 01 Catalog) | `0631330d757de420f1b406b37d705339e4c2d2d3` (tree `cf3b4b0e647e9491ee7d2c4a576f5dab674cdf62`) |
| Executor 01 Patch SHA-256 | `c6b661927bad8b9dc22ecdb1b2d57a5b32784701995f468666175ca2ad9dcff6` (`492,731` B) |
| Executor 02 Commit & Combined Revision | `c7140d0b512d9b12865852d7520783072ad8a027` (tree `a4639b7a4cc07c5eaa5884a8533c354db2e8e571`) |
| Executor 02 Patch (`0013-02-conventions-coverage-runner.patch`) | `acd5229818f6b1624944cafc594cb3a4081628386808be50044bf1d368492e5e` (`8637125` B, `71` files) |
| Executor 02 Bundle (`0013-02-conventions-coverage-runner.bundle`) | `c758a740efdedefd869ecdc5e3ec8d636c2ad3ed65166004ef8e32fd894dc087` (`6405582` B) |
| OS & Browsers Actually Tested | Linux `x86_64` (Debian 12, Node `v18.20.4`), HeadlessChromium `156.0.8078.73` (`13/13` journeys PASS); Firefox `BLOCKED` on offline VM (`ENV.BROWSER_UNAVAILABLE`, recovery `npm run browsers`) |

| Command Executed in Disposable Clean Checkout | Exit | Outcome & Normalized Report SHA-256 |
| :---- | :---: | :---- |
| `npm ci --cache /tmp/fresh-npm-cache-02 --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund` | `0` | Offline empty-cache install succeeded in `241ms` |
| `node catalog/validate-catalog.mjs --json --verify-negative-controls` | `0` | `VALID` (`13` packages, `26` contracts, `13` journeys, `10` incremental fixtures) |
| `npm test` | `0` | `8/8` suites passed (`F-03-001`, `F-03-002`, `F-03-003`, `G03–G12`, `X03-INJ-01..15`) |
| `npm run coverage:full -- --out ...` (replayed twice) | `1` | `HOLD` (`26/26` contracts PASS, Chromium `13/13` PASS, Firefox `13/13` BLOCKED, `VISUAL.N13` HOLD) · `a7730456daa930744dcda3315ce225ea24ad2482f673927724fcaf3ee72c2b7b` (byte-identical) |
| `npm run coverage:full -- --browsers chromium --out ...` (replayed twice) | `1` | `HOLD` (`26/26` contracts PASS, `13/13` journeys PASS, `VISUAL.N13` HOLD) · `8c2865d5835971e39df718832460404e4c80918b7e2fce2147f723b512ba0658` (byte-identical) |
| `npm run coverage:full -- --browsers chromium --skip-visual --out ...` | `0` | `PASS` (`26/26` contracts PASS, `13/13` journeys PASS) · `4dcd616c060729985902b211dc6f0764fb3320167c54793d8809528fd752c684` |
| `npm run coverage:changed -- --base refs/tags/release/repo-2026-12-01-r5 --head refs/tags/release/repo-2026-12-01-r5` (×2) | `0` | `NO_CHANGE` (`0` contracts, `0` journeys) · `69bb570bd8a6d6cd64ec4fcba7c59b8200514b2d29eb298588237fca4c3ccea2` (byte-identical) |
| `npm run coverage:changed -- --base <approved> --head <shared-primitives> --browsers chromium` (×2) | `0` | `PASS` (`7` affected consumers \-\> `14/14` contracts, `12/12` journeys) · `2ea2d00df5ca5617b77436f42077e5ff3a7141e1f2c85b7009e9b60b9dd5895f` (byte-identical) |
| `npm run coverage:changed -- --drive-base .../latest-previous.json --drive-head .../latest-coverage.json` | `1` | `HOLD` (`GOV.COV.MISSING_MAPPING`, blocks unmapped source keys) · `0c3baf041db56b788858ab11936006a44c2265629c263a0c572b48daa468dcfa` |
| `npm run coverage:case -- --case CONTRACT.TOKENS.PASS` | `0` | `PASS` (`ASSERT.TOKENS.DTCG_ALIAS_AND_THEME_PARITY`) · `799525a9d616cfb8854da5e5bc599a092bfb8a24fb9d953b6786dea1d402e7e9` |
| `npm run coverage:case -- --case CONTRACT.TOKENS.FAULT --expect-red` | `1` | `FAIL` (`FINDING.N03.INVALID_TOKEN_ALIAS`) · `38655ebc6fd0bacd13ec8640277a8536c10a8356b8ec366ae84cfe4923167a1d` |

## Overrides / Gaps / Follow-ups

- **Pre-Freeze Findings Closed by 02**:  
  - `F-03-001` (symlinked CLI fail-open): Closed via `realpathSync`\-based `isMainModule()` in `runner/cli.mjs` and `runner/delta-cli.mjs` plus regression test.  
  - `F-03-002` (`@gui3/containers` `alpha.5` vs `alpha.3` over-selection): Closed via `resolveVersionAwareImpact()` in `runner/delta-adapter.mjs` (`alpha.5` standalone selects `@gui3/containers` alone; `alpha.3` compatibility selects `@gui3/charts`, `@gui3/containers`, `@gui3/forms`, `@gui3/table`, `@gui3/tree`; unresolved peer syntax selects `full`).  
  - `F-03-003` (Scenario DSL extensions): Closed in `runner/dsl-schema.mjs` with schema \+ pass/fail tests.  
- **Honest Host & Baseline Holds Preserved (`QA-REQ-004`, `F-03-005`)**:  
  - Firefox binary is not pre-installed on this network-isolated Linux executor VM; `browser-adapter.mjs` launches Playwright `firefox` automatically on provisioned hosts (including Executor 03's Playwright Firefox `146.0.1` cache) and records `BLOCKED` (`ENV.BROWSER_UNAVAILABLE`, recovery `npm run browsers`) rather than skipping or faking results when absent.  
  - `VISUAL.N13` (`2.2533%–2.2826%` drift across four themes vs `0.1%` budget \+ archived `hc-dark` `aria-required-children`) is rendered as `HOLD` (`FINDING.N13.UNQUALIFIED_VISUAL_BASELINE`) until N13 visual baseline adjudication completes.  
  - Native Windows PowerShell commands are documented in `0013-02-patch-digest-for-04.json` (not directly executed on this Linux host).  
- **Advisory Surface Observation**: On `GUI3-Charts-Atlas-0.1.0.html` (`N11`), opening the inline `.gui3-chart-table-wrap` overflow region without `tabindex="0"` triggers `axe-core` `scrollable-region-focusable`; N11 package owner may add `tabindex="0"` and an accessible label to `.gui3-chart-table-wrap` in a future package iteration.

## 0013-02-handoff-and-replay.md Summary

- For detailed handoff and verification details, refer directly to [01\. Iteration 0013 — Executor 02 Frozen Patch Digest and Handoff Receipt](01.-iteration-0013-executor-02-frozen-patch-digest-and-handoff-receipt.md) and [0013-02-frozen-manifest.json](0013-02-frozen-manifest.json).  
- **Recorded Replay & Revision Hashes**:  
  - Candidate Commit: `c7140d0b512d9b12865852d7520783072ad8a027`  
  - Tree: `a4639b7a4cc07c5eaa5884a8533c354db2e8e571`  
  - Parent Commit: `0631330d757de420f1b406b37d705339e4c2d2d3`  
  - Base Revision: `6db2fa4720dd21761ae8a3631e52c732efa4282a`  
  - Patch SHA-256: `acd5229818f6b1624944cafc594cb3a4081628386808be50044bf1d368492e5e` ([0013-02-conventions-coverage-runner.patch.gz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/0013-02-conventions-coverage-runner.patch.gz))  
  - Bundle SHA-256: `c758a740efdedefd869ecdc5e3ec8d636c2ad3ed65166004ef8e32fd894dc087` ([0013-02-conventions-coverage-runner.bundle](0013-02-conventions-coverage-runner.bundle))
