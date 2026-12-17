# Repository Directory Architecture (`v0.14.0` Sovereign Monorepo Layout)

As of `v0.14.0`, `Gui3-UIUX-Conventions` enforces a strict **10-directory top-level monorepo layout** via `npm run verify:layout` (`tools/repository/restructure-v0140.mjs --check` and `tests/functional/repository-layout.test.mjs`), consolidating the 24 organic `r1`–`v0.13` root directories into clean, single-responsibility lowercase domains.

## Canonical Top-Level Directories (`10` Visible + `5` Hidden)

| Directory | Responsibility & Constitutional Gate |
| :--- | :--- |
| `packages/` | **23 sovereign `@gui3/*` workspace packages** (`N00..N16` + `C01..C06`), each carrying `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `atlas/pane.tsx`, `AGENTS.md`, and `README.md` (`GUI3-LAW-002`). |
| `atlases/` | **First-class Separated Multi-Atlas Suite (20 Atlas-Gui3-* demos)** on the VS Code `1.150.0` Core (`atlases/apps/atlas-*` (20 apps), `atlases/dist/`, `atlases/scripts/`, and `atlases/site/index.html` single-workbench shell template for `GUI3-LAW-001`). |
| `catalogs/` | **Machine-readable domain catalogs** (`catalogs/uiux-containers/` — `727` adopted `UIC-*` containers, `29/29` Dual-Host N07 shells, schemas, and `collections/*.json`). |
| `config/` | **Workspace & release configuration** (`config/package-catalog.json`, `config/functional-baseline.json`, `config/github-releases.json`). |
| `docs/` | **Documentation, node architecture specs & visual assets** (`docs/*.md`, `docs/specs/` for all package specs, `docs/assets/screenshots/` Retina `1440x900` PNGs). |
| `plans/` | **`github-multiagent-plugin` Project `#7` release wave manifests** (`plans/v*.plan.json` only; enforced clean with zero loose scratch subdirectories). |
| `receipts/` | **Verification & `blueprint_enforcer` receipts** (`token-contrast*.json`, `playwright-two-engine*.json`, `pages-full-tree*.json`, `separated-atlases*.json`). |
| `tests/` | **Four organized verification suites** (`tests/functional/`, `tests/multiagent/`, `tests/qa/`, `tests/tooling/`) with zero loose root test files. |
| `tools/` | **Unified build, Pages, governance, RAG & workflow tooling** (`tools/build/`, `tools/containers/`, `tools/docs/`, `tools/governance/`, `tools/ops/`, `tools/pages/`, `tools/qa/`, `tools/rag/`, `tools/repository/`, `tools/workflows/`). |
| `archive/` | **Quarantined historical `r1`–`r5` heritage archive** (`archive/{atlas,compatibility,control,dev,development,ideas,latest-standard,plans,references,source-kits}/`, scoped via `.ragignore`). |

## Hidden Tooling Directories

- `.agent/CONSTITUTION.md` — Ten binding constitutional laws (`GUI3-LAW-001..010`, `GOV-COV-001`).
- `.claude/` — Claude Code `/solo` skills and `github-multiagent-plugin` runtime.
- `.claude-plugin/` — Claude Code and Copilot plugin marketplace (`marketplace.json`) for `tools/plugins/gui3/`.
- `.codex/` — Codex agent configuration.
- `.cursor-plugin/` — Cursor plugin marketplace (`marketplace.json`) for `tools/plugins/gui3/`.
- `.devcontainer/` — Reproducible container environment.
- `.github/` — GitHub Actions CI/Pages/Autoland workflows and `.github/gdrive-sync.json` zero-POST `PATCH` Drive slot map.
