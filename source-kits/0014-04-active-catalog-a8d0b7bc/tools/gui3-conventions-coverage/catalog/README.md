# GUI3 Conventions Coverage — Declarative Catalog & Contract Fixtures (`v1.1.0`)

Owned by **Executor 01 (Gemini Carbon A)** for **GUI3 Iteration 0013**. Read-only input to **Executor 02 (`runner/`, `tests/`, `fixtures/browser/`)**, **Executor 03 (Independent QA)**, and **Executor 04 (Integration & Hosted Gates)**.

## 1. Revision `1.1.0` Summary (Stable Case IDs Unchanged from `1.0.0`)

- **All `v1.0.0` IDs Preserved 100%**: All `26` contract case IDs (`CONTRACT.*.PASS` / `CONTRACT.*.FAULT`), `13` fault finding IDs, `13` UI journey IDs (`N06`–`N11` + `STARTER.REGISTER`), `13` controls, `8` manual requirements, and `INC.01..INC.10` incremental IDs remain identical to `v1.0.0`.
- **Version-Scoped Dependency Graph (`F-03-002`, `X03-INC-09/10/11`)**: `catalog/dependency-graph.json` and `package-populations.json#versionedReverseConsumers` model standalone `@gui3/containers@0.1.0-alpha.5` (`affectedSelectedPackages: ["@gui3/containers"]`) separately from shared-host compatibility copy `@gui3/containers@0.1.0-alpha.3` (`usedBy: ["@gui3/charts", "@gui3/tree", "@gui3/table", "@gui3/forms"]`), backed by incremental fixtures `11`, `12`, and `13`.
- **Explicit DSL Extension Interface & 18 Schema Validation Cases (`F-03-003`, `G09`)**: `catalog/dsl-extensions.json`, strict per-op `oneOf` schemas in `catalog/schemas/scenarios.schema.json`, and `9` passing + `9` failing validation cases in `fixtures/contracts/dsl/dsl-extension-cases.json` cover every new op (`fill`, `checkValue`, `checkCount`, `setViewport`, `setTheme`), role (`separator`, `toolbar`, `searchbox`, `textbox`, `region`, `columnheader`, `checkbox`, `status`, `table`, `grid`, `link`), key (`ArrowLeft`, `ArrowRight`, `Home`, `End`), attribute (`aria-valuenow`, `data-mode`, `aria-invalid`, `aria-sort`), and target selector (`frame`, `testId`, `exact`).
- **Symlink-Safe Validator CLI & Held-Package Leak Guard (`F-03-001`, `X03-INJ-14`)**: `catalog/validate-catalog.mjs` uses `realpathSync` entrypoint detection so symlinked / `npm bin` invocations never fail open, and `discoverCoverageBindings()` detects both unmapped 14th selected packages (`FINDING.COV.UNCOVERED_SELECTED_PACKAGE`) and leaked held candidates (`FINDING.COV.HELD_PACKAGE_LEAKED`).

## 2. Validation Commands (Zero External Dependencies)

From the repository root:

```sh
node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs
node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs --verify-negative-controls --json
```
