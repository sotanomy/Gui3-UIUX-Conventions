# GUI3 UI/UX Conventions

GUI3 is a VS Code–style workbench component library and a set of UI/UX conventions: workbench primitives, dense engineering forms, offline telemetry charts and tables, and Atlases that are checked in headless Chromium and Firefox. Editable component source lives in [packages/](packages/), and versions and status live in [config/package-catalog.json](config/package-catalog.json).

- **Live demo and Component Atlas (GitHub Pages):** [duongtu-codex.github.io/Gui3-UIUX-Conventions](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/)
- **Releases:** [GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases) · Drive mirror: [workspace](https://drive.google.com/drive/folders/1AosjN1KCRda1n2h-s-Wz2UwhnhJsgxyZ) · [`releases/`](https://drive.google.com/drive/folders/1iXmhem0LKL8tGniicQCUVNuUsP72v_6m)
- **Work tracking:** [GitHub Project #7 · GUI3 UI/UX Conventions](https://github.com/users/duongtu-codex/projects/7)

## Screenshots

<!-- gui3:readme-visual-showcase:start -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/hero-masterdetail-dark-1440-chromium.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/hero-masterdetail-light-1440-chromium.png">
  <img alt="@gui3/patterns MasterDetail register workbench in the @gui3/atlas-framework AtlasFrame: 48 px Activity Bar, 320 px Explorer tree, compact DataGrid, three-rail SVG LineChart, 280 px inspector and 22 px Status Bar" src="docs/assets/screenshots/hero-masterdetail-dark-1440-chromium.png" width="100%">
</picture>

**(a) MasterDetail engineering workbench** (`@gui3/patterns` + `@gui3/tree`, `@gui3/table`, `@gui3/charts`, `@gui3/forms` in `AtlasFrame`). Register `ID 0` is selected; the 960 px capture stacks master over detail.

| One Dark Pro · 1440 px @2x · Chromium | GitHub Light Default · 1440 px @2x · Chromium | High Contrast Dark · 960 px · Firefox |
| :--- | :--- | :--- |
| ![MasterDetail, One Dark Pro, 1440 px, Chromium](docs/assets/screenshots/hero-masterdetail-dark-1440-chromium.png) | ![MasterDetail, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/hero-masterdetail-light-1440-chromium.png) | ![MasterDetail, High Contrast Dark, 960 px, Firefox](docs/assets/screenshots/hero-masterdetail-hc-dark-960-firefox.png) |

**(b) Workbench Reviewer** ([`/workbench-reviewer/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/workbench-reviewer/)): 64 WCAG contrast pairs across the four palettes and the Activity Bar geometry drawing plate.

| Contrast · GitHub Light Default · Chromium | Geometry · One Dark Pro · Firefox |
| :--- | :--- |
| ![Workbench Reviewer contrast table, 1440 px, Chromium](docs/assets/screenshots/reviewer-contrast-light-1440-chromium.png) | ![Workbench Reviewer Activity Bar geometry, 1440 px, Firefox](docs/assets/screenshots/reviewer-geometry-dark-1440-firefox.png) |

**(c) Two-level Nested Activity Bar and Container Workbench** ([`/containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/containers/), `@gui3/containers`).

| Nested Activity Bar Atlas 0.1.0-alpha.5 · Chromium | Container Atlas · Firefox |
| :--- | :--- |
| ![Nested Activity Bar Atlas, 1440 px, Chromium](docs/assets/screenshots/containers-nested-activity-light-1440-chromium.png) | ![Container Atlas, 1440 px, Firefox](docs/assets/screenshots/containers-workbench-light-1440-firefox.png) |

**(d) Engineering forms and the 8-bit register editor.** Before each capture the tool types `0x4000_00G0` into the `CTRL` `HexAddressField`, leaves the field and switches to React TSX and back: the draft is retained with `aria-invalid="true"` and the Status Bar reads **Draft problems 1**.

| One Dark Pro · 1440 px @2x · Chromium | High Contrast Light · 1440 px @2x · Firefox | High Contrast Dark · 320 px · Chromium |
| :--- | :--- | :--- |
| ![HexAddressField invalid draft, One Dark Pro, 1440 px, Chromium](docs/assets/screenshots/forms-register-editor-dark-1440-chromium.png) | ![HexAddressField invalid draft, High Contrast Light, 1440 px, Firefox](docs/assets/screenshots/forms-register-editor-hc-light-1440-firefox.png) | ![HexAddressField invalid draft, High Contrast Dark, 320 px, Chromium](docs/assets/screenshots/forms-register-editor-hc-dark-320-chromium.png) |

**(e) Telemetry:** a 50,000-sample three-rail Canvas `LineChart` (LTTB), a NoC topology `Heatmap` and a multi-selected compact `DataGrid`.

| GitHub Light Default · 1440 px @2x · Chromium | High Contrast Dark · 1440 px @2x · Firefox | High Contrast Light · 960 px · Chromium | One Dark Pro · 320 px · Firefox |
| :--- | :--- | :--- | :--- |
| ![Telemetry plate, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/telemetry-plate-light-1440-chromium.png) | ![Telemetry plate, High Contrast Dark, 1440 px, Firefox](docs/assets/screenshots/telemetry-plate-hc-dark-1440-firefox.png) | ![DataGrid multi-selected, High Contrast Light, 960 px, Chromium](docs/assets/screenshots/telemetry-grid-hc-light-960-chromium.png) | ![Telemetry plate, One Dark Pro, 320 px, Firefox](docs/assets/screenshots/telemetry-plate-dark-320-firefox.png) |
<!-- gui3:readme-visual-showcase:end -->

`npm run build:docs-and-screenshots` builds the offline Pages bundle, serves it from 127.0.0.1 with every other request blocked, runs each plate's state setup and captures it in headless Chromium and Firefox (1440 × 900 at `deviceScaleFactor: 2`, plus 960 px and 320 px). Every capture first passes the GOV-COV-001 anti-stub gate (`.g3af-frame` chrome at 35/48/320/280/22 px, rendered `<svg>`/`<canvas>` chart marks, multi-column `[role="gridcell"]` cells, no legacy `Row 0` / `Series 0` placeholder lists); [`manifest.json`](docs/assets/screenshots/manifest.json) records each SHA-256 and its gate facts, and `tests/functional/readme-screenshots-freshness.test.mjs` re-runs the gate live and fails on a missing, stale or stub image. Per-Issue screenshot strips go to the orphan `ai-context` branch, not `main`.

## Live Atlases on GitHub Pages

| Route | What you can do there | Packages |
| :--- | :--- | :--- |
| [`/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/) | Unified Workbench Portal: Code-OSS chrome, four themes, the 10 Atlases and every Component Atlas route, fully offline | `@gui3/atlas-framework`, `@gui3/tokens` |
| [`/component-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/component-atlas/) | React 19 `AtlasFrame` workbench: 16 specimens and 50 `#component=<id>&state=<id>&theme=<id>` routes rendering real `@gui3/*` exports | `@gui3/atlas-framework` and all component packages |
| [`/master-detail/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/master-detail/) | MasterDetail register workbench (`?theme=dark|light|hc-dark|hc-light`, `&view=telemetry` for the 50,000-sample plate) | `@gui3/patterns` |
| [`/workbench-reviewer/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/workbench-reviewer/) | Contrast inspector, geometry plates, token explorer and icon atlas | `@gui3/tokens`, `@gui3/standards` |
| [`/containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/containers/) | Nested Activity Bar Atlas 0.1.0-alpha.5, Container Atlas and START-HERE | `@gui3/containers` |
| [`/forms-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/forms-atlas/) | N09 Forms Scenarios Atlas 0.1.0-alpha.2 | `@gui3/forms` |
| [`/table-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/table-atlas/) | N10 Table Atlas 0.1.0-alpha.2 builder and review pages | `@gui3/table` |
| [`/charts-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/charts-atlas/) | Charts Atlas 0.1.0 and the ECharts 5.6.1 offline SVG bridge Atlas | `@gui3/charts`, `@gui3/echarts-offline-bridge` |
| [`/tree-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/tree-atlas/) | N08 Tree Atlas | `@gui3/tree` |
| [`/primitives-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/primitives-atlas/) | N06 Primitives Atlas 0.1.0-alpha.2 and Scenario Atlas | `@gui3/patterns` | `0.1.0-alpha.2` | Selected working alpha | N12 `MasterDetail` (holds H-1..H-3 graduated in v0.9.0) and the register workbench flagship |
| `@gui3/primitives` |
| [`/tokens-atlas/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/tokens-atlas/) | N03 Tokens 0.4.0 Atlas | `@gui3/tokens` |
| [`/qa-conformance/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/qa-conformance/) | N13 QA Conformance Atlas and the latest two-engine receipts (JSON) | `@gui3/qa`, `@gui3/lint` |
| [`/standards/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/standards/) | Index of the Latest Standard package records | all |

`npm run build:pages` assembles these routes and `.nojekyll` into `_site/` (ignored by Git) with zero CDN or web-font references, rewrites repository `blob/main` links to local routes, and `npm run test:pages` crawls every page in Chromium and Firefox for 0 HTTP 404s, 0 external requests and 0 console errors, and `.github/workflows/08-deploy-github-pages.yml` deploys it on every push to `main` and every release.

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
| `@gui3/containers` | `0.1.0-alpha.5` | Selected working alpha | Two-level Activity Bar, `Tabs`, `CommandPalette`; shared hosts pin `0.1.0-alpha.3` |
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
