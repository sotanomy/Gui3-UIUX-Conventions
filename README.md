# GUI3 UI/UX Conventions — `v0.13.0` (Sovereign VS Code `1.150.0` Core & Separated Multi-Atlas Suite)

[![Release v0.13.0](https://img.shields.io/badge/release-v0.13.0-005fb8)](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/v0.13.0)
[![Live GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live%201.150.0%20Suite%20Hub-16825d)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/)
[![Packages](https://img.shields.io/badge/%40gui3%2F*-23%20Packages-6f42c1)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/?tab=coverage)
[![UI Containers](https://img.shields.io/badge/Adopted%20UIC--*-727%20Containers%20%C2%B7%2029%20N07%20Shells-005fb8)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/ui-containers/)
[![Offline Zero-CDN](https://img.shields.io/badge/Offline%20Sovereignty-0%20External%20CDN%20%C2%B7%20WCAG%202.2%20AA-2ea043)](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/tree-patterns-graph/)

**GUI3 UI/UX Conventions (`v0.13.0`)** unifies **23 sovereign `@gui3/*` packages**, **727 adopted `UIC-*` UI containers** (`29/29` Dual-Host Web React + Rust Dioxus N07 shells), and **1,300 `1200-UPM` vector glyphs** (`custom-icons.woff2`) on a clean-room **VS Code `1.150.0` Desktop & Web Workbench Core** — delivered as **1 Primary Suite Hub (`/`) + 6 Separated, Sub-1 MiB, Zero-CDN Domain Atlases (`/atlases/*`)**.

![GUI3 v0.13.0 Primary Suite Hub — Dark 2026](./docs/assets/screenshots/v0130-atlas-00-suite-hub-dark-2026.png)

| Dark 2026 (Desktop Default) & Light 2026 (Web Default) | Capture-Phase Frosted-Glass `Ctrl+K` Quick Open |
| :---: | :---: |
| ![GUI3 v0.13.0 Suite Hub — Light 2026](./docs/assets/screenshots/v0130-atlas-00-suite-hub-light-2026.png) | ![GUI3 v0.13.0 Capture-Phase Ctrl+K Quick Open](./docs/assets/screenshots/v0130-atlas-01-quick-open-ctrl-k.png) |

## Live Interactive GitHub Pages Suite (`v0.13.0` · Zero-CDN)

| Route | Separated Atlas | Owned `@gui3/*` Packages (`v0.13.0`) | Key Integrated Elements |
| :--- | :--- | :--- | :--- |
| [`/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/) | **Atlas-00 · Sovereign Suite Hub** | `@gui3/atlas-framework@0.13.0`, `@gui3/gallery@0.13.0`, `@gui3/workbench@0.13.0` | Cross-Atlas Switcher Bar, 8 official `1.150.0` themes, `v0.12 -> v0.13` audit, 23-pkg ledger |
| [`/atlases/icons/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/icons/) | **Atlas-01 · Icons & Product-Icons** | `@gui3/icons@6.6.0`, `@gui3/product-icons@6.6.0` | `1,300` glyphs (`1,228` OSS + `64` Chip MIT + `72` Marvell), `75` collections, `10` silicon fixtures (`40` states), `16×16` UPM loupe |
| [`/atlases/table/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/table/) | **Atlas-02 · Table & CSR Register Map** | `@gui3/table@0.13.0` (`N10`) | `1,024` virtualized CSR rows across `8` Silicon IP Banks, `40px` `0px`-reflow bar, `[31:0]` bitfield matrix, SystemRDL/CSV export |
| [`/atlases/ui-containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/ui-containers/) | **Atlas-03 · 727 UI-Containers & 29 N07 Shells** | `@gui3/containers@0.13.0`, `@gui3/workbench@0.13.0`, `@gui3/host-bridge@0.13.0`, `@gui3/workbench-reviewer@0.5.0` | `727` `UIC-*` containers (`4+9+204+129+230+133+18`), `32` domains, `0` orphans, `29/29` Dual-Host React + Dioxus shells |
| [`/atlases/primitives-forms/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/primitives-forms/) | **Atlas-04 · Primitives, Silicon Forms & UX-Core** | `@gui3/primitives@0.13.0`, `@gui3/forms@0.13.0`, `@gui3/ux-core@0.13.0` | `18` N06 families (`37` exports), `14` N09 form exports (PLL Divider, SERDES, 4-Byte HexAddress, ArrayField), IME `229` & roving focus |
| [`/atlases/charts/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/charts/) | **Atlas-05 · Charts & 50k LTTB Telemetry** | `@gui3/charts@0.13.0`, `@gui3/echarts-offline-bridge@5.6.2` | `6` chart families (`Line`, `Bar`, `Area`, `Scatter`, `Heatmap` VDD/Freq Shmoo, `Sparkline`), `50,000`-pt LTTB `<canvas>` zoom/brush |
| [`/atlases/tree-patterns-graph/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/tree-patterns-graph/) | **Atlas-06 · 10k Tree, Patterns, 23-Pkg DAG & Gov** | `@gui3/tree@0.13.0`, `@gui3/patterns@0.13.0`, `@gui3/graph@1.1.0`, `@gui3/tokens@0.13.0`, `@gui3/standards@0.5.0`, `@gui3/lint@0.13.0`, `@gui3/qa@0.13.0`, `@gui3/conventions-coverage@0.13.0`, `@gui3/design-governance@0.13.0` | `10,000`-node 60fps virtualized SoC tree, `8` N12 pattern shells, interactive `23`-package Wave `0..5` DAG & 8-theme WCAG 2.2 AA matrix |
| [`/legacy-workbench/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/legacy-workbench/) | **Legacy Reviewer & Conformance Archive** | `@gui3/workbench-reviewer@0.5.0` | Preserves all `66` historical `v0.8–v0.12` reviewer guides, legacy specimens, and conformance JSON receipts |

## Separated Domain Atlas Gallery (`v0.13.0` · VS Code `1.150.0` Core)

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
**(f) GUI3 UI-UX Containers** ([`/uiux-containers/`](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/uiux-containers/), [`GUI3-UIUX-Containers/`](GUI3-UIUX-Containers/README.md)): the directory of all 21 `@gui3/containers@0.2.0` runtime containers, the 8 Tier-2 frames planned for v0.12.0 and the 213 UI Container Atlas entries, with the live Tier-1 playground (`WorkbenchShell`, `TitleBar`, `ActivityBar`, `EditorGroupContainer`, `DockPanel`, `StatusBar`, `MenuBar`, `QuickPick`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/uiux-containers-light-1440-chromium.png">
  <img alt="GUI3 UI-UX Containers directory inside the workbench: collection tabs, pattern and status filters, the container list and the WorkbenchShell detail with the live Tier-1 playground" src="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png" width="100%">
</picture>
<!-- gui3:readme-visual-showcase:end -->

`npm run build:docs-and-screenshots` builds the offline Pages bundle, serves it from 127.0.0.1 with every other request blocked, opens each workbench deep link and captures it in headless Chromium and Firefox (1440 × 900 at `deviceScaleFactor: 2`, plus 960 px and 320 px). Every capture first passes the GUI3-LAW-006 / GOV-COV-001 anti-stub gate (one `.g3af-frame` at 35/48/320/280/22 px, 0 iframes, the deep-linked editor tab, all 23 packages in the Explorer, rendered `<svg>`/`<canvas>` chart marks, multi-column `[role="gridcell"]` cells, no `Row 0` / `Series 0` placeholder lists); [`manifest.json`](docs/assets/screenshots/manifest.json) records each SHA-256 and its gate facts, and `tests/functional/readme-screenshots-freshness.test.mjs` re-runs the gate live.
