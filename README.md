# GUI3 UI/UX Conventions

GUI3 is a VS Code–style workbench component library and a set of UI/UX conventions: workbench primitives, dense engineering forms, offline telemetry charts and tables, and Atlases that are checked in headless Chromium and Firefox. Editable component source lives in [packages/](packages/), and versions and status live in [config/package-catalog.json](config/package-catalog.json).

- **Live workbench (GitHub Pages):** [duongtu-codex.github.io/Gui3-UIUX-Conventions](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/)
- **Releases:** [GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases) · Drive mirror: [workspace](https://drive.google.com/drive/folders/1AosjN1KCRda1n2h-s-Wz2UwhnhJsgxyZ) · [`releases/`](https://drive.google.com/drive/folders/1iXmhem0LKL8tGniicQCUVNuUsP72v_6m)
- **Every UI-UX container:** [GUI3-UIUX-Containers/](GUI3-UIUX-Containers/README.md) (schema-validated catalog: 21 implemented + 8 planned shells, 213 atlas entries) · interactive at [`/uiux-containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/uiux-containers/)
- **Work tracking:** [GitHub Project #7 · GUI3 UI/UX Conventions](https://github.com/users/duongtu-codex/projects/7)

## Screenshots

<!-- gui3:readme-visual-showcase:start -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/workbench-dark-1440-chromium.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/workbench-light-1440-chromium.png">
  <img alt="The single GUI3 Code-OSS workbench: 35 px title bar with Command Palette and 48-profile switcher, 48 px two-level Activity Bar, 320 px @gui3/tree Explorer of all 23 packages, editor tabs and breadcrumbs, Problems/Coverage/Graph/Tarballs panel, 280 px Convention Atlas aux bar and 22 px status bar" src="docs/assets/screenshots/workbench-dark-1440-chromium.png" width="100%">
</picture>

**(a) The one workbench** ([`/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/)): every package opens as an `atlas/pane.tsx` editor tab inside the same Code-OSS chrome. One Dark Pro and GitHub Light Default at 1440 px (Chromium), High Contrast Dark at 960 px (Firefox).

| One Dark Pro · 1440 · Chromium | GitHub Light Default · 1440 · Chromium | High Contrast Dark · 960 · Firefox |
| :---: | :---: | :---: |
| ![Workbench, One Dark Pro, 1440 px, Chromium](docs/assets/screenshots/workbench-dark-1440-chromium.png) | ![Workbench, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/workbench-light-1440-chromium.png) | ![Workbench, High Contrast Dark, 960 px, Firefox](docs/assets/screenshots/workbench-hc-dark-960-firefox.png) |

**(b) Icons Atlas 6.5.2** ([`/icons-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/icons-atlas/), `@gui3/icons`): 1,300 glyphs from one `custom-icons.woff2`, `ICON_ID.ADD === 0` selected.

| One Dark Pro · 1440 · Chromium | High Contrast Light · 1440 · Firefox |
| :---: | :---: |
| ![Icons Atlas, One Dark Pro, 1440 px, Chromium](docs/assets/screenshots/icons-atlas-dark-1440-chromium.png) | ![Icons Atlas, High Contrast Light, 1440 px, Firefox](docs/assets/screenshots/icons-atlas-hc-light-1440-firefox.png) |

**(c) Table + Charts** ([`/master-detail/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/master-detail/), [`/charts-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/charts-atlas/), [`/table-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/table-atlas/)): the `@gui3/patterns` MasterDetail register map with its DataGrid and inspector, the `@gui3/charts` specimens and the `@gui3/table` DataGrid.

| MasterDetail · Light · 1440 · Chromium | Charts · HC Dark · 1440 · Firefox | Table · Dark · 960 · Chromium |
| :---: | :---: | :---: |
| ![MasterDetail DataGrid and charts, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/table-charts-light-1440-chromium.png) | ![Charts Atlas, High Contrast Dark, 1440 px, Firefox](docs/assets/screenshots/table-charts-hc-dark-1440-firefox.png) | ![Table Atlas DataGrid, One Dark Pro, 960 px, Chromium](docs/assets/screenshots/table-charts-dark-960-chromium.png) |

**(d) Workbench Reviewer 0.4.3** ([`/workbench-reviewer/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/workbench-reviewer/)): geometry contract, 256 contrast pairs, token map and guides as one editor pane.

| GitHub Light Default · 1440 · Chromium | One Dark Pro · 1440 · Firefox |
| :---: | :---: |
| ![Workbench Reviewer, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/workbench-reviewer-light-1440-chromium.png) | ![Workbench Reviewer, One Dark Pro, 1440 px, Firefox](docs/assets/screenshots/workbench-reviewer-dark-1440-firefox.png) |

**(e) 320 px** : side bars collapse to overlays, the editor and status bar stay usable.

| Forms · HC Dark · 320 · Chromium | Icons · HC Light · 320 · Firefox |
| :---: | :---: |
| ![Forms pane, High Contrast Dark, 320 px, Chromium](docs/assets/screenshots/forms-hc-dark-320-chromium.png) | ![Icons Atlas, High Contrast Light, 320 px, Firefox](docs/assets/screenshots/workbench-hc-light-320-firefox.png) |
**(f) GUI3 UI-UX Containers** ([`/uiux-containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/uiux-containers/), [`GUI3-UIUX-Containers/`](GUI3-UIUX-Containers/README.md)): the directory of all 21 `@gui3/containers@0.2.0` runtime containers, the 8 Tier-2 frames planned for v0.12.0 and the 213 UI Container Atlas entries, with the live Tier-1 playground (`WorkbenchShell`, `TitleBar`, `ActivityBar`, `EditorGroupContainer`, `DockPanel`, `StatusBar`, `MenuBar`, `QuickPick`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/uiux-containers-light-1440-chromium.png">
  <img alt="GUI3 UI-UX Containers directory inside the workbench: collection tabs, pattern and status filters, the container list and the WorkbenchShell detail with the live Tier-1 playground" src="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png" width="100%">
</picture>
<!-- gui3:readme-visual-showcase:end -->

`npm run build:docs-and-screenshots` builds the offline Pages bundle, serves it from 127.0.0.1 with every other request blocked, opens each workbench deep link and captures it in headless Chromium and Firefox (1440 × 900 at `deviceScaleFactor: 2`, plus 960 px and 320 px). Every capture first passes the GUI3-LAW-006 / GOV-COV-001 anti-stub gate (one `.g3af-frame` at 35/48/320/280/22 px, 0 iframes, the deep-linked editor tab, all 23 packages in the Explorer, rendered `<svg>`/`<canvas>` chart marks, multi-column `[role="gridcell"]` cells, no `Row 0` / `Series 0` placeholder lists); [`manifest.json`](docs/assets/screenshots/manifest.json) records each SHA-256 and its gate facts, and `tests/functional/readme-screenshots-freshness.test.mjs` re-runs the gate live.

## One workbench on GitHub Pages

GitHub Pages serves one React 19 `@gui3/workbench` SPA. There are no separate atlas pages, card grids or iframes: every route below, and every legacy `.html` sub-page, is the same workbench opened on an editor tab, and `#theme=&density=&activity=&tabs=` selects any of the 48 profiles (4 themes × 2 densities × 2 Activity Bar sizes × 3 tab modes). Tabs, profile and side bars persist across routes (`history.pushState` + `localStorage` `gui3.workbench.uiState.v1`).

| Route | Opens | Package |
| :--- | :--- | :--- |
| [`/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/) | Welcome: the 23-package gallery index | `@gui3/gallery` |
| [`/icons-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/icons-atlas/) | Icons Atlas 6.5.2, 1,300 glyphs | `@gui3/icons` |
| [`/patterns-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/patterns-atlas/) | The 8 canonical patterns | `@gui3/patterns` |
| [`/uiux-containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/uiux-containers/) | GUI3 UI-UX Containers directory: 29 canonical shells, 213 atlas entries, Tier-1 playground | `@gui3/containers` |
| [`/master-detail/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/master-detail/) | MasterDetail register map (patterns) | `@gui3/patterns` |
| [`/workbench-reviewer/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/workbench-reviewer/) | Workbench Reviewer 0.4.3 | `@gui3/workbench-reviewer` |
| [`/component-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/component-atlas/) | Component Atlas specimens | `@gui3/atlas-framework` |
| [`/containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/containers/) | N07 containers and nested Activity Bar | `@gui3/containers` |
| [`/forms-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/forms-atlas/) | N09 forms | `@gui3/forms` |
| [`/table-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/table-atlas/) | N10 DataGrid | `@gui3/table` |
| [`/charts-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/charts-atlas/) | N11 charts | `@gui3/charts` |
| [`/tree-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/tree-atlas/) | N08 tree | `@gui3/tree` |
| [`/primitives-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/primitives-atlas/) | N06 primitives | `@gui3/primitives` |
| [`/tokens-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/tokens-atlas/) | N03 tokens | `@gui3/tokens` |
| [`/qa-conformance/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/qa-conformance/) | N13 QA conformance | `@gui3/qa` |
| [`/standards/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/standards/) | N01 standards and geometry | `@gui3/standards` |
| [`/graph-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/graph-atlas/) | N00 DAG (alias `/graph/`) | `@gui3/graph` |
| [`/governance-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/governance-atlas/) | GUI3-LAW rule-to-case matrix and 6-layer governance (alias `/governance/`) | `@gui3/design-governance` |
| [`/coverage/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/coverage/) | GOV-COV-001 rule coverage | `@gui3/conventions-coverage` |
| [`/host-workbench/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/host-workbench/) | N16 host contribution and 95/5 audit | `@gui3/workbench` |

The 22 legacy `.html` leaves keep their URLs and open inside the same workbench: prose and review pages (`/table-atlas/compact-table-design.html`, `/table-atlas/foundation-engineering-review.html`, `/table-atlas/table-feature-coverage.html`, `/containers/START-HERE.html`, `/workbench-reviewer/guides.html?doc=…`) in a token-styled **Doc** editor with an outline in the Inspector; the standalone atlases (N03, N06 ×2, N07 ×3, N08, N09, N10, N11 ×2, N13, the MasterDetail flagship and the Workbench Reviewer index, tokens and contrast apps) in a **Specimen** editor (their own markup, styles and scripts in a shadow root inside the editor, no iframe); raw JSON receipts (`/qa-conformance/receipts/*.json`, `/containers/containers.registry.json`, `/table-atlas/states.json`, `/data/*.json`) stay served for tooling and open in a **Receipt** editor. `/standards/` carries the Latest Standard release index and the package records with packed tarball SHA-256s offline.

`npm run build:pages` builds the workbench and these routes into `_site/` (ignored by Git) with zero CDN or web-font references, zero `codeoss`/`vscode` spellings (GUI3-LAW-009) and zero private repository links. `npm run verify:pages-full-tree` (GUI3-LAW-010) serves the bundle at `/Gui3-UIUX-Conventions/` and crawls all 38 canonical URLs plus the aliases in Chromium and Firefox with axe, a 320 px check and the cross-route state journey. `npm run test:pages` crawls every route in Chromium and Firefox for 0 HTTP 404s, 0 external requests and 0 console errors and fails on any breakout page; `npm run verify:workbench` checks all 48 profiles (geometry + axe), deep links, the Command Palette, ID 0 selection and the 320 px layout. `.github/workflows/08-deploy-github-pages.yml` deploys on every push to `main` and every release.

## Separated Domain Atlases (v0.12.0)

v0.12.0 promotes the verified Carbon `v0.12.0-rc1` Track 04 builds ([`proof-of-concepts-tracks/04-poc-gui3-v0120-rc1-separated-atlases-react-vite/`](proof-of-concepts-tracks/04-poc-gui3-v0120-rc1-separated-atlases-react-vite/)) into GitHub Pages as a Suite Hub plus six zero-CDN domain atlases, each its own offline VS Code 1.150.0-style workbench with a capture-phase, IME-safe `Ctrl+K` Quick Open and the eight official themes:

| Route | Atlas |
| :--- | :--- |
| `/atlases/` | Suite Hub |
| `/atlases/icons/` | Icons and Product Icons (1,300 glyphs) |
| `/atlases/table/` | Table and CSR RegMap (`@gui3/table`) |
| `/atlases/ui-containers/` | 727 UI-Containers and 29 N07 shells |
| `/atlases/primitives-forms/` | Primitives, Forms and UX-Core |
| `/atlases/charts/` | Charts and 50k LTTB telemetry |
| `/atlases/tree-patterns-graph/` | 10k tree, patterns, 23-package DAG and governance |

`npm run build:pages` serves them next to the main workbench (names scrubbed for GUI3-LAW-009); `npm run verify:separated-atlases` runs the Chromium and Firefox check (0 external requests, 0 console errors, `Ctrl+K`, axe ratchet in `config/separated-atlases-axe-baseline.json`).

## Quickstart

Requires Node.js 22.13+, npm 10+, Python 3.9+ and Git 2.31+.

```sh
git clone https://github.com/duongtu-codex/Gui3-UIUX-Conventions.git
cd Gui3-UIUX-Conventions

# Offline catalog and manifest checks (no npm install needed)
npm run doctor
npm run packages
npm run check

# Install dependencies and the two browser engines
npm ci
npx playwright install --with-deps chromium firefox

# Functional build, DOM journeys and the two-engine UI/UX gate
npm run verify:functional
npm run verify:dom-journeys
npm run verify:playwright-two-engine

# Refresh the README screenshots and build the Pages bundle
npm run build:docs-and-screenshots
npm run build:pages
npm run test:pages

# Everything above, as CI runs it
npm run verify:all
```

## Five UI/UX invariants

1. **`ID 0` is a real ID.** Row, tab, option, tree node and command `id: 0` is never dropped by a truthiness check.
2. **Invalid drafts are kept.** An unparsable value in `HexAddressField`, `NumericField` or `ArrayField` stays in the field with its validation message (GOV-COV-001).
3. **`Escape` returns focus.** Menus, the command palette, comboboxes, popovers and tooltips support arrow/Home/End navigation and return focus to their trigger.
4. **Both engines, offline.** Chromium and Firefox pass with 0 external requests across four themes and 320/960/1440 px with 0 `axe-core` violations.
5. **Scoped tokens.** Styles stay under `.gui3-root` and use `--vscode-*` / `--gui3-*` tokens; every GOV-COV-001 rule proves that a deliberate fault fails.

## Packages

| Package | Version | Status | Scope |
| :--- | :--- | :--- | :--- |
| `@gui3/atlas-framework` | `0.1.0-alpha.1` | Selected working alpha | 16-component Atlas with `#component=<id>&state=<id>` routes and the actionable bars |
| `@gui3/charts` | `0.1.0` | Mature pin | `LineChart`, `AreaChart`, `BarChart`, `ScatterChart`, `Sparkline`, `Heatmap` |
| `@gui3/containers` | `0.2.0` | Selected working alpha | 21 runtime containers: the 8 Tier-1 Core Workbench containers (`WorkbenchShell`, `TitleBar`, `StatusBar`, `ActivityBar`, `DockPanel`, `EditorGroupContainer`, `ContextMenu`/`MenuBar`, `QuickPick`), two-level Activity Bar, `Tabs`, `CommandPalette`; shared hosts pin `0.1.0-alpha.3`. Catalog: [GUI3-UIUX-Containers](GUI3-UIUX-Containers/README.md) |
| `@gui3/echarts-offline-bridge` | `5.6.1` | Scoped SVG acceptance | Air-gapped SVG and Canvas renderer peer for `@gui3/charts`; isolated samples (F-1c) paint markers in both |
| `@gui3/forms` | `0.1.0-alpha.2` | Selected working alpha | `HexAddressField`, `NumericField`, `ArrayField`, `PropertyInspector` |
| `@gui3/lint` | `0.1.0` | Mature pin | ESLint and Stylelint token-scoping rules (`--max-warnings 0`) |
| `@gui3/primitives` | `0.1.0-alpha.2` | Selected working alpha | Workbench controls (`IconButton`, `ToggleButton`, `SplitButton`, `Combobox`, `Popover`, `Tooltip`) |
| `@gui3/qa` | `0.1.0-alpha.1` | Selected working alpha | Two-engine Playwright, `axe-core`, contrast and visual-diff harness |
| `@gui3/standards` | `0.4.1` | Mature pin | Workbench geometry (35 px Title Bar, 22 px Status Bar) and the pro-desktop checklist |
| `@gui3/table` | `0.1.0-alpha.2` | Selected working alpha | High-density engineering `DataGrid` and the Table Atlas |
| `@gui3/tokens` | `0.4.0` | Mature pin | `--vscode-*` / `--gui3-*` token sheets for Dark, Light, HC Dark and HC Light |
| `@gui3/tree` | `0.1.0-alpha.1` | Selected working alpha | Hierarchical tree explorer with keyboard expansion |
| `@gui3/ux-core` | `0.1.0` | Mature pin | Focus restoration, roving tabindex, keyboard shortcuts and `ID 0` selection helpers |
| `@gui3/patterns` | `0.1.0` | Selected working alpha | The 8 canonical patterns: `FilterBarLayout`, `MasterDetail`, `DiffViewerShell`, `LogStreamViewer`, `SettingsShell`, `EmptyState`, `ErrorBoundary`, `ToastCenter` |
| `@gui3/graph` | `1.0.0` | Developer candidate | N00 package DAG (`graph.json`, schemas, `validate-graph.mjs`, `gui3-link`) |
| `@gui3/icons` | `6.5.2` | Developer candidate | The single icon authority: 1,300 glyphs, `custom-icons.woff2`, `<Gui3Icon />`, u32 `ICON_ID` |
| `@gui3/product-icons` | `6.5.2` | Developer candidate | Product icon theme and `contributes.icons` for the desktop host |
| `@gui3/gallery` | `0.1.0` | Developer candidate | Federated registry, `npx gui3 add`, MCP server, `llms-full.txt`, DTCG export and the Pages workbench |
| `@gui3/host-bridge` | `0.1.0` | Developer candidate | `mountReactRoot`, service hooks, keybinding firewall, ViewPane/EditorPane adapters |
| `@gui3/workbench` | `0.1.0` | Developer candidate | `contrib/gui3` harness, 48-profile matrix and the 95/5 core-seam audit |
| `@gui3/workbench-reviewer` | `0.4.3` | Developer candidate | Geometry, 256-pair contrast, token and guide review pane |
| `@gui3/conventions-coverage` | `0.1.0` | Developer candidate | GOV-COV-001 rule-to-case coverage and incremental diff checker |
| `@gui3/design-governance` | `0.1.0` | Developer candidate | 6-layer governance verifier and suppression-debt gate |

## Test from a GitHub Issue

Comment `/test-uiux`, `/test-functional` or `/screenshot --component=hex-address-field --state=invalid-draft` on an Issue (or add the `test:uiux` label). [`07-issue-uiux-test-and-screenshots.yml`](.github/workflows/07-issue-uiux-test-and-screenshots.yml) runs the suite in headless Chromium and Firefox, stores the PNGs on `ai-context` and posts one scorecard on the Issue. Releases are mirrored to Google Drive by the central hub in [`duongtu-codex/github-multiagent-plugin`](https://github.com/duongtu-codex/github-multiagent-plugin), so this repository holds no Drive secret.

## Repository areas

| Owning area | Where it belongs |
| --- | --- |
| **Latest Standard** · Install a selected package or open its offline Atlas | [latest-standard/](latest-standard/) records the version, supported use and downloads. [GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases) hosts versioned deliveries. |
| **Dev** · Build or review a candidate | [dev/](dev/) holds candidates and test evidence. Download a build from its [Actions run](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/check.yml). |
| **Ideas** · Propose an interaction or study another application | [ideas/](ideas/) holds the reference catalog. [Open a proposal](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/new?template=proposal.yml) to discuss a change. |
| **Control** · Find who selected a version, why, and for which host | [control/](control/) holds decisions, reconciliation and iteration handoffs. |
| **Iterations** · Start or resume agent work | Open the [iteration directory](control/iterations/) on `main` for the plan, slot prompts and outputs. The [agent instructions](AGENTS.md) and [planning skill](skills/gui3-plan-and-dispatch/SKILL.md) explain how to publish and execute a new iteration. |

The [Drive migration inventory](docs/drive-migration.md) traces the four collections back to all 853 original files. The [source kit index](source-kits/) makes additional packaged source searchable.

## Find the code

Run `python3 scripts/rag_search.py "keyboard focus restoration"` to find source by meaning and exact terms. Scope any directory with `--dir`, or pass several quoted questions to search them in one hosted run. [Search filters, branch edits and automatic indexing](docs/code-search.md)

| To work on… | Start here |
| --- | --- |
| Tokens, interaction primitives, layout, tables, charts or QA | The [package directory](docs/package-directory.md) links each package to its source. The [machine-readable catalog](config/package-catalog.json) records versions and status. Run `npm run packages` for a quick list. |
| A package demo or cross-package integration | Open the package’s own Atlas or its [development kit](development/). The [shared decision Atlas](atlas/decision-r1/) contains the route chooser and its historical hosts. |
| Icon artwork, workbench review or separately versioned design references | Open [references/](references/), the [Table Atlas](packages/gui3-table/gui3-table-atlas/) or the [UI Container Atlas](packages/gui3-containers/gui3-ui-container-atlas/). |
| Specifications or project workflows | [plans-specs/](plans-specs/) contains package node plans. The [planner and executor prompts](prompts/) apply the repository planning rules. Package assignments also use [shared context v6](prompts/shared-context-v6.txt) and the [operating guides](skills/). |
| Contribution and release | [Contributing](CONTRIBUTING.md) explains how to choose a package, verify changes, and check a release candidate offline with `npm run verify:release`. |

## Release and compatibility

**Standalone Containers 0.1.0 and UI Container Atlas 0.9.0.** For a standalone React workbench or offline container design review, use component release [`release/containers-v0.1.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/containers-v0.1.0) (**GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0**). It ships `gui3-containers-0.1.0.tgz`, `GUI3-Containers-0.1.0-runtime.zip` (`START-HERE.html` with the capture explorer/inspector workbench, two-level Nested Activity Bar and single-file Atlas), `GUI3-Containers-0.1.0-source.zip` (with vendored offline peer and lint tarballs), `GUI3-Containers-0.1.0.bundle`, all three `ui-container-atlas-v0.9.0` formats (`.html`, `-html.zip`, `-source.zip`) and `GUI3-Containers-0.1.0.sha256`. [Control decision](control/releases/containers-0.1.0/README.md) · [Containers downloads](latest-standard/gui3-containers/DOWNLOADS.md) · [UI Container Atlas downloads](latest-standard/gui3-containers/gui3-ui-container-atlas/DOWNLOADS.md) · [Independent replay](dev/gui3-containers/0.1.0/README.md).

Open `START-HERE.html` from the **r5 consumer runtime** to review the 13 selected packages. Its Container Atlas opens the standalone two-level Activity Bar and six container scenarios. The runtime filename is `GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip`. Repository edition r5 contains their editable source and the release checker introduced in r4.1. The source ZIP and Git bundle share the tagged tree at `release/repo-2026-12-01-r5`. Verify all three files against `GUI3-Latest-Standard-2026-12-01-r5.sha256`. [Download r5 from GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/repo-2026-12-01-r5) · [Original archive](latest-standard/releases/).

The r4 selection carries the same thirteen package versions and npm tarball digests as r3. Five carry formal mature pins. The remaining selections have a named working scope, including the bridge’s SVG support. Inspect the exact replay and owner in the [package catalog](config/package-catalog.json). Patterns alpha.1 is still held in Dev.

**Add a chart.** Start with `@gui3/charts` for the six React components. The offline host uses `@gui3/echarts-offline-bridge` for the `echarts` peer. Its release records are under [Charts](latest-standard/gui3-charts/), and its Git and runtime package directory is `packages/gui3-echarts-offline-bridge/`. For a shared host with Tree, Table, Forms or Charts, use the supplied [Containers alpha.3 compatibility source](compatibility/gui3-containers-0.1.0-alpha.3/). Containers 0.1.0 serves standalone use (while edition r5 retains its frozen alpha.5 selection). The [build guide](docs/package-development.md) records the outstanding Charts source rebuild limitations.

Editable implementation, build fixtures, and the earlier repository history support development and reproducible checks. Per-run QA, withdrawn candidates and archived downloads are linked from their owning Dev records. See the [r3 migration notes](docs/repository-layout.md) to restore legacy fixtures and replay earlier packages.
