# GUI3 UI/UX Conventions — `v0.14.0` (Clean 10-Directory Monorepo & Track 02 `1.150.0` Separated Multi-Atlas Suite)

[![Release v0.14.0](https://img.shields.io/badge/release-v0.14.0-005fb8)](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/v0.14.0)
[![Live GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-20%20Separated%201.150.0%20Atlases-16825d)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/)
[![Monorepo Layout](https://img.shields.io/badge/Root%20Layout-10%20Canonical%20Domains-0969da)](./docs/repository-layout.md)
[![Packages](https://img.shields.io/badge/%40gui3%2F*-23%20Packages-6f42c1)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/?tab=coverage)
[![UI Containers](https://img.shields.io/badge/Adopted%20UIC--*-727%20Containers%20%C2%B7%2029%20N07%20Shells-005fb8)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/ui-containers/)
[![Offline Zero-CDN](https://img.shields.io/badge/Offline%20Sovereignty-0%20External%20CDN%20%C2%B7%20WCAG%202.2%20AA-2ea043)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/tree-patterns-graph/)

**GUI3 UI/UX Conventions (`v0.14.0`)** consolidates `24` organic top-level folders into **10 single-responsibility lowercase monorepo directories** (`archive/`, `atlases/`, `catalogs/`, `config/`, `docs/`, `packages/`, `plans/`, `receipts/`, `tests/`, `tools/` — enforced by `npm run verify:layout`) and upgrades `@gui3/atlas-framework` directly onto the **Track 02 VS Code `1.150.0` Desktop & Web Workbench (`@gui3/atlas-framework/workbench-1150`)**. Every domain ships as its **own separated, independent Vite + React + TypeScript app and standalone zero-CDN HTML bundle (`atlases/apps/*` -> `atlases/dist/*.html`)** rather than merging all demos into a single monolith.

## Canonical 10-Directory Monorepo Layout (`v0.14.0` · `npm run verify:layout`)

| Top-Level Directory | Single Responsibility | Key Contents |
| :--- | :--- | :--- |
| `atlases/` | **21 Separated Standalone `1.150.0` Atlases** | `atlases/apps/*` (21 independent Vite/React apps), `atlases/dist/*.html` (21 zero-CDN bundles), `atlases/scripts/`, `atlases/site/` |
| `packages/` | **23 Sovereign `@gui3/*` Packages** | `@gui3/atlas-framework` (`./workbench-1150` Track 02 base), `@gui3/icons@6.6.0`, `@gui3/table`, `@gui3/containers`, `@gui3/charts`, etc. |
| `catalogs/` | **727 `UIC-*` Container Catalog** | `catalogs/uiux-containers/` (`containers-index.json`, `727` adopted containers, `29/29` Dual-Host N07 shells) |
| `tools/` | **Build, Layout, Pages, Governance & RAG** | `tools/build/`, `tools/repository/restructure-v0140.mjs`, `tools/pages/`, `tools/governance/`, `tools/rag/`, `tools/workflows/` |
| `tests/` | **Functional, Multi-Agent, QA & Tooling Tests** | `tests/functional/repository-layout.test.mjs`, `tests/qa/`, `tests/multiagent/`, `tests/tooling/` |
| `docs/` | **Architecture Docs, Master Specs & Captures** | `docs/repository-layout.md`, `docs/specs/`, `docs/assets/screenshots/` |
| `config/` | **Declarative Manifests & Catalog Index** | `config/package-catalog.json`, `config/release-manifest.json` |
| `plans/` | **Active `github-multiagent-plugin` Plans** | `plans/v0.14.0-clean-monorepo-directory-restructure.plan.json` (depth-1 plugin contract) |
| `receipts/` | **Immutable Release & QA Verification Ledgers** | `receipts/*.json` (plugin & `blueprint_enforcer.py` contract) |
| `archive/` | **Quarantined `r1–r5` Heritage & Alpha Tree** | `archive/compatibility/gui3-containers-0.1.0-alpha.3/` (`GUI3-LAW-002` SHA-256 preserved) + historical `r1..r5` dirs |

![GUI3 Primary Suite Hub — Dark 2026](./docs/assets/screenshots/v0130-atlas-00-suite-hub-dark-2026.png)

| Dark 2026 (Desktop Default) & Light 2026 (Web Default) | Capture-Phase Frosted-Glass `Ctrl+K` Quick Open |
| :---: | :---: |
| ![GUI3 Suite Hub — Light 2026](./docs/assets/screenshots/v0130-atlas-00-suite-hub-light-2026.png) | ![GUI3 Capture-Phase Ctrl+K Quick Open](./docs/assets/screenshots/v0130-atlas-01-quick-open-ctrl-k.png) |

## 21 Separated Standalone Atlas-Gui3-* Demos on `@gui3/atlas-framework/workbench-1150` (Zero Merged Monolith)

Each demo is its own Vite + React + TypeScript app under `atlases/apps/*` and its own zero-CDN HTML bundle under `atlases/dist/`. They share only the Track 02 workbench base and link to each other through `Ctrl+K` Quick Open (`Open Separated Atlas: ...`).

| Route | Domain | Standalone bundle (`atlases/dist/`) | Highlights |
| :--- | :--- | :--- | :--- |
| [`/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/) | Suite Directory | `Atlas-Gui3-Suite-Directory.html` | indexes and launches all 21 separated demos |
| [`/atlases/workbench-1150/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/workbench-1150/) | Workbench 1.150.0 Base | `Atlas-Gui3-Workbench-1150-Base.html` | pure Track 02 Desktop, Web and Agents reference base |
| [`/atlases/icons/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/icons/) | `@gui3/icons@6.6.0` (N02) | `Atlas-Gui3-Icons.html` | 1,300 sovereign Codicons, Ctrl+K glyph search, 16×16 UPM loupe |
| [`/atlases/product-icons/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/product-icons/) | `@gui3/product-icons@6.6.0` (N03) | `Atlas-Gui3-Product-Icons.html` | 75 collections, 10 Silicon/EDA file-type fixtures, iconDefinitions lab |
| [`/atlases/table/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/table/) | `@gui3/table` (N10) | `Atlas-Gui3-Table.html` | 1,024 virtualized CSR rows, 8 IP banks, [31:0] bitfield matrix |
| [`/atlases/ui-containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/ui-containers/) | `@gui3/containers` (N07) | `Atlas-Gui3-UI-Containers.html` | 727 adopted UIC-* containers, 32 domains, 29/29 Dual-Host shells |
| [`/atlases/primitives/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/primitives/) | `@gui3/primitives` (N06) | `Atlas-Gui3-Primitives.html` | 18 families, 37 subpath exports, variant/density/ARIA lab |
| [`/atlases/charts/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/charts/) | `@gui3/charts` (N11), `@gui3/echarts-offline-bridge@5.6.2` | `Atlas-Gui3-Charts.html` | 6 chart families, 50,000-pt LTTB zoom/brush, Shmoo heatmap |
| [`/atlases/tree/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/tree/) | `@gui3/tree` (N08) | `Atlas-Gui3-Tree.html` | 10,000-node virtualized SoC and RTL tree, ID-0 safe |
| [`/atlases/forms/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/forms/) | `@gui3/forms` (N09) | `Atlas-Gui3-Forms.html` | 14 exports: PLL divider, PAM6 FIR taps, HexAddressField, ArrayField |
| [`/atlases/patterns/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/patterns/) | `@gui3/patterns` (N12) | `Atlas-Gui3-Patterns.html` | 8 engineering shells: DiffViewerShell, LogStreamViewer, MasterDetail, ErrorBoundary |
| [`/atlases/tokens/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/tokens/) | `@gui3/tokens` (N01) | `Atlas-Gui3-Tokens.html` | 8 official 1.150.0 themes, WCAG 2.2 contrast calculator, 36 size tokens |
| [`/atlases/ux-core/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/ux-core/) | `@gui3/ux-core` (N05) | `Atlas-Gui3-UX-Core.html` | 583 behaviors, 919 pinned mechanics, IME 229 guard, roving tabindex |
| [`/atlases/graph/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/graph/) | `@gui3/graph` (N00) | `Atlas-Gui3-Graph.html` | 23-package Wave 0..5 DAG, 72 edges, tarball SHA-256 catalog |
| [`/atlases/host-bridge/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/host-bridge/) | `@gui3/host-bridge` (N13), `@gui3/workbench` (N14) | `Atlas-Gui3-Host-Bridge.html` | React Web to Rust Dioxus IPC envelope bus, Dual-Host seam inspector |
| [`/atlases/reviewer/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/reviewer/) | `@gui3/workbench-reviewer` (N15) | `Atlas-Gui3-Workbench-Reviewer.html` | under-5% fork seam budget audit, geometry ruler |
| [`/atlases/qa-lint/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/qa-lint/) | `@gui3/qa` (N16), `@gui3/lint` (N17) | `Atlas-Gui3-QA-and-Lint.html` | two-engine Playwright, axe-core WCAG 2.2 AA, AST lint rules |
| [`/atlases/governance-qa/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/governance-qa/) | `@gui3/design-governance`, `@gui3/standards`, `@gui3/conventions-coverage` | `Atlas-Gui3-Governance-and-Laws.html` | GUI3-LAW-001..010 verifier, GOV-COV-001 fault simulator |
| [`/atlases/rtl-waveforms/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/rtl-waveforms/) | Silicon/EDA RTL Waveform Studio | `Atlas-Gui3-RTL-Waveform-Studio.html` | AXI4 / CHI-F / UCIe multi-lane cycle cursor and timing delta ruler |
| [`/atlases/serdes-eye/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/serdes-eye/) | 448G PAM6 SERDES Eye Studio | `Atlas-Gui3-SERDES-Eye-Analyzer.html` | 5-eye PAM6 contour, FFE/CTLE/DFE tap tuning, bathtub BER |
| [`/atlases/inside-pages/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/inside-pages/) | Inside-page conventions (`@gui3/standards`, N03) | `Atlas-Gui3-Inside-Pages.html` | 23 desktop inside pages in six Activity Bar families, page notes with checklist IDs, live density and token table |
| [`/legacy-workbench/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/legacy-workbench/) | Legacy reviewer workbench | (generated) | 66 reviewer docs, 38 GUI3-LAW-010 routes |

## Atlas Screenshot Gallery (Retina captures of the `v0.13.0` builds; the `v0.14.0` bundles keep the same workbench)

### 1. [`Atlas-01` — `@gui3/icons@6.6.0` & `@gui3/product-icons@6.6.0` (`1,300` Glyphs · `75` Collections · `10` Silicon Fixtures)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/icons/)
![Atlas-01 Icons & Product-Icons v0.13.0](./docs/assets/screenshots/v0130-atlas-01-icons-1300-dark-2026.png)

### 2. [`Atlas-02` — `@gui3/table@0.13.0` (`N10`) Data Grid & `1,024`-Row CSR Register Map](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/table/)
![Atlas-02 N10 Table & CSR Register Map v0.13.0](./docs/assets/screenshots/v0130-atlas-02-table-csr-1024-dark-2026.png)

### 3. [`Atlas-03` — `727` Adopted `UIC-*` Containers & `29/29` Implemented N07 Dual-Host Shells](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/ui-containers/)
![Atlas-03 727 Adopted UI-Containers & 29 N07 Shells v0.13.0](./docs/assets/screenshots/v0130-atlas-03-containers-727-dark-2026.png)

### 4. [`Atlas-04` — `@gui3/primitives@0.13.0` (`37` Exports), `@gui3/forms@0.13.0` (`N09`) & `@gui3/ux-core@0.13.0`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/primitives-forms/)
![Atlas-04 Primitives, Silicon Forms & UX-Core v0.13.0](./docs/assets/screenshots/v0130-atlas-04-primitives-forms-dark-2026.png)

### 5. [`Atlas-05` — `@gui3/charts@0.13.0` (`N11`) & `50,000`-Point LTTB Telemetry Studio](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/charts/)
![Atlas-05 N11 Charts & 50k LTTB Telemetry Studio v0.13.0](./docs/assets/screenshots/v0130-atlas-05-charts-50k-lttb-dark-2026.png)

### 6. [`Atlas-06` — `10,000`-Node Virtualized Tree, `8` N12 Pattern Shells, `23`-Package DAG & Governance](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/tree-patterns-graph/)
![Atlas-06 10k Virtualized Tree, N12 Patterns & 23-Pkg DAG v0.13.0](./docs/assets/screenshots/v0130-atlas-06-tree-10k-dag-dark-2026.png)

## 727 Adopted `UIC-*` UI Containers Across 7 Tiers (`0` Orphans · `29/29` N07 Shells)

| Tier | Architectural Scope | Adopted `UIC-*` Count | Canonical Examples |
| :--- | :--- | ---: | :--- |
| `1-app` | Application roots & multi-window hosts | **4** | `UIC-SHL-001` Workbench root, `UIC-SHL-014` Auxiliary window |
| `2-region` | Primary shell regions & layout controllers | **9** | `UIC-TTL-001` Title bar, `UIC-NAV-001` Activity rail, `UIC-SHL-010..012`, `UIC-STS-001` |
| `3-surface` | Documents, editors, canvases & view panes | **204** | `UIC-EDA-002` Editor group, Diff viewer, Debug console, Memory region view |
| `4-overlay` | Frosted Quick Open modals, peek zones & popups | **129** | Capture-phase `Ctrl+K` Quick Open (`12px` blur), Context menus, Hover cards |
| `5-widget` | Composite bars, virtualized grids, trees & tabs | **230** | `7px`-shoulder connected tabs, `1,024`-row CSR grid, `10,000`-node virtual tree |
| `6-control` | Atomic controls, indicators, sashes & scrollbars | **133** | `8px`/`10px` overlay scrollbars, `4px` sashes, `SegmentedButton`, `HexAddressField` |
| `7-token` | Sovereign `--gui3-*` theme, size & z-index tokens | **18** | `8` official `1.150.0` color themes (`dark-2026`..`hc-light`), `36` size/corner tokens |
| **Total** | **100% Adopted & `GOV-COV-001` Verified** | **727** | **`32` Domains · `28` Kinds · `0` Orphans · `29/29` Dual-Host N07 Shells** |

## Sovereign Constitutional Gates (`GUI3-LAW-001..010`) & Reproducible Verification

```bash
npm ci
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run verify:layout                                        # Enforce 10-directory sovereign root layout contract
npm run check                                                # Lint + Typecheck + GUI3-LAW-001..010 check-laws
npm run build:pages                                          # Builds unified _site/ (/ = v0.13.0 Suite Hub + /atlases/* + /legacy-workbench/)
node --test tests/qa/separated-atlases-v0130-playwright.test.mjs  # Chromium + Firefox + axe-core WCAG 2.2 AA (0 violations, 0 ratchets)
node tools/docs/update-v0130-screenshots.mjs --verify       # Verifies 9 committed 1440x900 v0.13.0 README PNG screenshots
python3 -m tools.build --verify-reproducible                 # 2x bit-identical SHA-256 across all 23 @gui3/* package tarballs
```

## Legacy reviewer workbench captures (`/legacy-workbench/`)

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
**(f) GUI3 UI-UX Containers** ([`/uiux-containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/uiux-containers/), [`catalogs/uiux-containers/`](catalogs/uiux-containers/README.md)): the directory of all 21 `@gui3/containers@0.2.0` runtime containers, the 8 Tier-2 frames planned for v0.12.0 and the 213 UI Container Atlas entries, with the live Tier-1 playground (`WorkbenchShell`, `TitleBar`, `ActivityBar`, `EditorGroupContainer`, `DockPanel`, `StatusBar`, `MenuBar`, `QuickPick`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/uiux-containers-light-1440-chromium.png">
  <img alt="GUI3 UI-UX Containers directory inside the workbench: collection tabs, pattern and status filters, the container list and the WorkbenchShell detail with the live Tier-1 playground" src="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png" width="100%">
</picture>
<!-- gui3:readme-visual-showcase:end -->

`npm run build:docs-and-screenshots` builds the offline Pages bundle, serves it from 127.0.0.1 with every other request blocked, opens each workbench deep link and captures it in headless Chromium and Firefox (1440 × 900 at `deviceScaleFactor: 2`, plus 960 px and 320 px). Every capture first passes the GUI3-LAW-006 / GOV-COV-001 anti-stub gate (one `.g3af-frame` at 35/48/320/280/22 px, 0 iframes, the deep-linked editor tab, all 23 packages in the Explorer, rendered `<svg>`/`<canvas>` chart marks, multi-column `[role="gridcell"]` cells, no `Row 0` / `Series 0` placeholder lists); [`manifest.json`](docs/assets/screenshots/manifest.json) records each SHA-256 and its gate facts, and `tests/functional/readme-screenshots-freshness.test.mjs` re-runs the gate live.
