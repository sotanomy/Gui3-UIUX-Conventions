# GUI3 UI/UX Conventions — `v0.17.0`

[![Release v0.17.0](https://img.shields.io/badge/release-v0.17.0-005fb8)](https://github.com/sotanomy/Gui3-UIUX-Conventions/releases/tag/v0.17.0)
[![Live GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-21%20atlases-16825d)](https://sotanomy.github.io/Gui3-UIUX-Conventions/)
[![Monorepo Layout](https://img.shields.io/badge/Root%20Layout-10%20directories-0969da)](./docs/repository-layout.md)
[![Inside pages](https://img.shields.io/badge/Inside%20pages-one%20standard-6f42c1)](./packages/gui3-standards/docs/inside-pages.md)

GUI3 is a set of desktop UI/UX conventions for engineering tools, shipped as 23 `@gui3/*` packages and 21 separate atlases. Each atlas is its own Vite + React + TypeScript app under `atlases/apps/*`, built into one offline HTML file under `atlases/dist/`, and mounted in the same VS Code 1.150.0 workbench (`@gui3/atlas-framework/workbench-1150`).

## What changed in v0.17.0

- **Review a UI.** `npm run -s ui-review -- <file|image>` reviews HTML, CSS or TSX source or a screenshot against the GUI3 conventions and gives a verdict, a short fix list and findings with rule ids. `--render` also opens a file or URL in Chromium at 960 and 320 px and measures control and row heights, accent buttons, type, sideways scroll, focus and axe. Claude uses it through `.claude/skills/gui3-ui-review/`, and the Glean agent has a Review UI skill.
- **One plugin for Claude Code, Cursor and GitHub Copilot.** `tools/plugins/gui3/` packs the rules with the slash commands `/gui3-review`, `/gui3-rules`, `/gui3-tokens` and `/gui3-example`. It works in any project and runs the measured checks when a GUI3 checkout is present. `npm run -s conventions -- plugins --check` keeps it in step with the rules.

## What changed in v0.16.1

- **Labels that fit.** Every Activity Bar label is one short word that fits its tile, and the browser suite fails if any label is cut off.
- **Square labeled tiles.** A labeled Activity Bar item is a 56 px square with the icon in a 32 px chip, and only the chip fills on hover and selection.
- **Aesthetic rules.** Nine checklist rules in [aesthetics.md](./packages/gui3-standards/docs/aesthetics.md) set spacing, radius, type and depth on VS Code's own size scale, and `npm run aesthetics` checks the atlas sources in `npm test`.

## What changed in v0.16.0

- **One atlas list.** `atlases/catalog.json` names every atlas once: number, title, route, bundle file, package and version. The shell, the build script, the Pages bundle and the Suite Directory all read it, so titles, numbers and versions match everywhere.
- **One page standard.** Every atlas page now follows the [inside-page standard](./packages/gui3-standards/docs/inside-pages.md): a toolbar, a data plane that fills the editor, an optional readout, at most one primary button, token sizes and theme colours only. The page kit moved from the Inside Pages atlas into `packages/gui3-atlas-framework/core/inside-page/` so every atlas uses the same components.
- **Labeled Activity Bar.** Each atlas's activity items are its Activity Bar and swap the Side Bar to their own list. Labels under the icons switch on from the rail menu, View > Appearance or `?labels=1`; atlases 03 and 19 show them by default.
- **Conventions command.** `npm run -s conventions -- find|rule|ask|suggest|example|tokens` answers from the repository's own rules with `path:line`. Claude uses it through `.claude/skills/gui3-conventions/`, and `tools/glean/` holds a Glean agent built on it.
- **Checks that hold it.** `npm test` runs `tests/functional/atlas-conventions.test.mjs` (catalog, no literal font sizes, pixel classes or hex colours, every atlas on the kit). `npm run verify:atlas-render` renders every tab of every atlas in Node. Repository checks also runs the Chromium and Firefox suites on every pull request.

## Repository layout (`npm run verify:layout`)

| Directory | Responsibility | Key contents |
| :--- | :--- | :--- |
| `atlases/` | 21 separate atlases | `atlases/catalog.json`, `atlases/apps/*`, `atlases/dist/*.html`, `atlases/scripts/`, `atlases/site/` |
| `packages/` | 23 `@gui3/*` packages | `@gui3/atlas-framework` (workbench base and inside-page kit), `@gui3/icons`, `@gui3/table`, `@gui3/containers`, `@gui3/charts`, ... |
| `catalogs/` | UI container catalog | `catalogs/uiux-containers/` (727 adopted containers, 29 N07 shells) |
| `tools/` | Build, layout, Pages, governance and RAG tools | `tools/build/`, `tools/repository/`, `tools/pages/`, `tools/governance/`, `tools/rag/` |
| `tests/` | Functional, multi-agent, QA and tooling tests | `tests/functional/`, `tests/qa/`, `tests/multiagent/`, `tests/tooling/` |
| `docs/` | Architecture docs, specs and captures | `docs/repository-layout.md`, `docs/specs/`, `docs/assets/screenshots/` |
| `config/` | Manifests and catalog index | `config/package-catalog.json`, `config/release-manifest.json` |
| `plans/` | `github-multiagent-plugin` plans | `plans/*.plan.json` |
| `receipts/` | Release and QA verification records | `receipts/*.json` |
| `archive/` | Quarantined heritage trees | `archive/compatibility/`, historical `r1..r5` folders |

## The 21 atlases

Live at [https://sotanomy.github.io/Gui3-UIUX-Conventions/](https://sotanomy.github.io/Gui3-UIUX-Conventions/). Each atlas also opens the others through `Ctrl+K` Quick Open.

| No. | Atlas | Package | Bundle (`atlases/dist/`) | What it shows |
| :--- | :--- | :--- | :--- | :--- |
| 00 | [Suite Directory](https://sotanomy.github.io/Gui3-UIUX-Conventions/) | `@gui3/gallery` 0.13.0 | `index.html` | Lists and opens every atlas, read from `atlases/catalog.json` |
| 00b | [Workbench Base](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/workbench-1150/) | `@gui3/atlas-framework` 0.13.0 | `Atlas-Gui3-Workbench-1150-Base.html` | The bare VS Code 1.150.0 workbench every atlas is mounted in |
| 01 | [Icons](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/icons/) | `@gui3/icons` 6.6.0 | `Atlas-Gui3-Icons.html` | 1,300 Codicons with search, optical sizes, 10 Silicon/EDA fixtures and subset export |
| 02 | [Product Icons](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/product-icons/) | `@gui3/product-icons` 6.6.0 | `Atlas-Gui3-Product-Icons.html` | Product-icon theme slots and the generated theme JSON |
| 03 | [Table](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/table/) | `@gui3/table` 0.13.0 | `Atlas-Gui3-Table.html` | 1,024-row virtualized CSR register map, bit fields and inline hex edit |
| 04 | [UI Containers](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/ui-containers/) | `@gui3/containers` 0.13.0 | `Atlas-Gui3-UI-Containers.html` | 727 adopted UIC-* containers, the workbench structure map and 29 N07 shells |
| 05 | [Primitives](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/primitives/) | `@gui3/primitives` 0.13.0 | `Atlas-Gui3-Primitives.html` | 18 primitive families, roles and exports, live variant and density preview |
| 06 | [Charts](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/charts/) | `@gui3/charts` 0.13.0 | `Atlas-Gui3-Charts.html` | Six chart families and a 50,000-sample telemetry trace with brush zoom |
| 07 | [Tree](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/tree/) | `@gui3/tree` 0.13.0 | `Atlas-Gui3-Tree.html` | 10,000-node virtualized SoC and RTL tree with keyboard navigation |
| 08 | [Forms](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/forms/) | `@gui3/forms` 0.13.0 | `Atlas-Gui3-Forms.html` | PLL divider, PAM6 FIR taps and bring-up steps with draft and committed values |
| 09 | [Patterns](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/patterns/) | `@gui3/patterns` 0.13.0 | `Atlas-Gui3-Patterns.html` | Eight engineering pattern shells: diff viewer, log stream, master-detail and more |
| 10 | [Tokens](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/tokens/) | `@gui3/tokens` 0.13.0 | `Atlas-Gui3-Tokens.html` | Theme colour tokens, a WCAG 2.2 contrast table and size tokens |
| 11 | [UX Core](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/ux-core/) | `@gui3/ux-core` 0.13.0 | `Atlas-Gui3-UX-Core.html` | Pinned Code-OSS mechanics, IME guard, roving tabindex and the safe triangle |
| 12 | [Graph](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/graph/) | `@gui3/graph` 1.1.0 | `Atlas-Gui3-Graph.html` | The 23-package dependency graph and packed SHA-256 digests |
| 13 | [Host Bridge](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/host-bridge/) | `@gui3/host-bridge` 0.13.0 | `Atlas-Gui3-Host-Bridge.html` | Web to Rust host message bus and the fork seam budget |
| 14 | [Reviewer](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/reviewer/) | `@gui3/workbench-reviewer` 0.5.0 | `Atlas-Gui3-Workbench-Reviewer.html` | Geometry checks and reviewer guides |
| 15 | [QA and Lint](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/qa-lint/) | `@gui3/qa` 0.13.0 | `Atlas-Gui3-QA-and-Lint.html` | Lint findings on sample sources and the two-browser test matrix |
| 16 | [Governance](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/governance-qa/) | `@gui3/design-governance` 0.13.0 | `Atlas-Gui3-Governance-and-Laws.html` | GUI3-LAW-001..010, deliberate faults and the root layout |
| 17 | [RTL Waveforms](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/rtl-waveforms/) | `@gui3/charts` 0.13.0 | `Atlas-Gui3-RTL-Waveform-Studio.html` | AXI4 / CHI-F / UCIe waveforms with two cycle cursors |
| 18 | [SERDES Eye](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/serdes-eye/) | `@gui3/charts` 0.13.0 | `Atlas-Gui3-SERDES-Eye-Analyzer.html` | PAM6 and PAM4 eye diagram with CTLE and DFE tuning and BER readout |
| 19 | [Inside Pages](https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/inside-pages/) | `@gui3/standards` 0.5.0 | `Atlas-Gui3-Inside-Pages.html` | 23 reference inside pages that every other atlas follows |
| | [Legacy reviewer workbench](https://sotanomy.github.io/Gui3-UIUX-Conventions/legacy-workbench/) | | (generated) | 66 reviewer docs, 38 GUI3-LAW-010 routes |

## Earlier captures

These captures are of the v0.13.0 builds and still show the older page layout; the laptop screenshot job (`node tools/docs/update-v0130-screenshots.mjs`) refreshes them.

![Suite Directory, Dark 2026](./docs/assets/screenshots/v0130-atlas-00-suite-hub-dark-2026.png)

| Suite Directory, Light 2026 | Ctrl+K Quick Open |
| :---: | :---: |
| ![Suite Directory, Light 2026](./docs/assets/screenshots/v0130-atlas-00-suite-hub-light-2026.png) | ![Ctrl+K Quick Open](./docs/assets/screenshots/v0130-atlas-01-quick-open-ctrl-k.png) |

| Icons | Table |
| :---: | :---: |
| ![Icons](./docs/assets/screenshots/v0130-atlas-01-icons-1300-dark-2026.png) | ![Table](./docs/assets/screenshots/v0130-atlas-02-table-csr-1024-dark-2026.png) |
| **UI Containers** | **Primitives and Forms** |
| ![UI Containers](./docs/assets/screenshots/v0130-atlas-03-containers-727-dark-2026.png) | ![Primitives and Forms](./docs/assets/screenshots/v0130-atlas-04-primitives-forms-dark-2026.png) |
| **Charts** | **Tree and Graph** |
| ![Charts](./docs/assets/screenshots/v0130-atlas-05-charts-50k-lttb-dark-2026.png) | ![Tree and Graph](./docs/assets/screenshots/v0130-atlas-06-tree-10k-dag-dark-2026.png) |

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
npm run verify:layout                                        # Enforce the 10-directory root layout
npm test                                                     # Source checks, including the atlas conventions test
npm run verify:atlas-render                                  # Render every tab of every atlas in Node
npm run check                                                # Lint + Typecheck + GUI3-LAW-001..010 check-laws
npm run build:pages                                          # Builds unified _site/ (/ = Suite Directory + /atlases/* + /legacy-workbench/)
npm run verify:separated-atlases                               # Chromium + Firefox + axe-core WCAG 2.2 AA (0 violations, 0 ratchets)
node tools/docs/update-v0130-screenshots.mjs --verify       # Verifies the 9 committed atlas captures above
python3 -m tools.build --verify-reproducible                 # 2x bit-identical SHA-256 across all 23 @gui3/* package tarballs
```

## Legacy reviewer workbench captures (`/legacy-workbench/`)

<!-- gui3:readme-visual-showcase:start -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/workbench-dark-1440-chromium.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/workbench-light-1440-chromium.png">
  <img alt="The single GUI3 Code-OSS workbench: 35 px title bar with Command Palette and 48-profile switcher, 48 px two-level Activity Bar, 320 px @gui3/tree Explorer of all 23 packages, editor tabs and breadcrumbs, Problems/Coverage/Graph/Tarballs panel, 280 px Convention Atlas aux bar and 22 px status bar" src="docs/assets/screenshots/workbench-dark-1440-chromium.png" width="100%">
</picture>

**(a) The one workbench** ([`/`](https://sotanomy.github.io/Gui3-UIUX-Conventions/)): every package opens as an `atlas/pane.tsx` editor tab inside the same Code-OSS chrome. One Dark Pro and GitHub Light Default at 1440 px (Chromium), High Contrast Dark at 960 px (Firefox).

| One Dark Pro · 1440 · Chromium | GitHub Light Default · 1440 · Chromium | High Contrast Dark · 960 · Firefox |
| :---: | :---: | :---: |
| ![Workbench, One Dark Pro, 1440 px, Chromium](docs/assets/screenshots/workbench-dark-1440-chromium.png) | ![Workbench, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/workbench-light-1440-chromium.png) | ![Workbench, High Contrast Dark, 960 px, Firefox](docs/assets/screenshots/workbench-hc-dark-960-firefox.png) |

**(b) Icons Atlas 6.5.2** ([`/icons-atlas/`](https://sotanomy.github.io/Gui3-UIUX-Conventions/icons-atlas/), `@gui3/icons`): 1,300 glyphs from one `custom-icons.woff2`, `ICON_ID.ADD === 0` selected.

| One Dark Pro · 1440 · Chromium | High Contrast Light · 1440 · Firefox |
| :---: | :---: |
| ![Icons Atlas, One Dark Pro, 1440 px, Chromium](docs/assets/screenshots/icons-atlas-dark-1440-chromium.png) | ![Icons Atlas, High Contrast Light, 1440 px, Firefox](docs/assets/screenshots/icons-atlas-hc-light-1440-firefox.png) |

**(c) Table + Charts** ([`/master-detail/`](https://sotanomy.github.io/Gui3-UIUX-Conventions/master-detail/), [`/charts-atlas/`](https://sotanomy.github.io/Gui3-UIUX-Conventions/charts-atlas/), [`/table-atlas/`](https://sotanomy.github.io/Gui3-UIUX-Conventions/table-atlas/)): the `@gui3/patterns` MasterDetail register map with its DataGrid and inspector, the `@gui3/charts` specimens and the `@gui3/table` DataGrid.

| MasterDetail · Light · 1440 · Chromium | Charts · HC Dark · 1440 · Firefox | Table · Dark · 960 · Chromium |
| :---: | :---: | :---: |
| ![MasterDetail DataGrid and charts, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/table-charts-light-1440-chromium.png) | ![Charts Atlas, High Contrast Dark, 1440 px, Firefox](docs/assets/screenshots/table-charts-hc-dark-1440-firefox.png) | ![Table Atlas DataGrid, One Dark Pro, 960 px, Chromium](docs/assets/screenshots/table-charts-dark-960-chromium.png) |

**(d) Workbench Reviewer 0.4.3** ([`/workbench-reviewer/`](https://sotanomy.github.io/Gui3-UIUX-Conventions/workbench-reviewer/)): geometry contract, 256 contrast pairs, token map and guides as one editor pane.

| GitHub Light Default · 1440 · Chromium | One Dark Pro · 1440 · Firefox |
| :---: | :---: |
| ![Workbench Reviewer, GitHub Light Default, 1440 px, Chromium](docs/assets/screenshots/workbench-reviewer-light-1440-chromium.png) | ![Workbench Reviewer, One Dark Pro, 1440 px, Firefox](docs/assets/screenshots/workbench-reviewer-dark-1440-firefox.png) |

**(e) 320 px** : side bars collapse to overlays, the editor and status bar stay usable.

| Forms · HC Dark · 320 · Chromium | Icons · HC Light · 320 · Firefox |
| :---: | :---: |
| ![Forms pane, High Contrast Dark, 320 px, Chromium](docs/assets/screenshots/forms-hc-dark-320-chromium.png) | ![Icons Atlas, High Contrast Light, 320 px, Firefox](docs/assets/screenshots/workbench-hc-light-320-firefox.png) |
**(f) GUI3 UI-UX Containers** ([`/uiux-containers/`](https://sotanomy.github.io/Gui3-UIUX-Conventions/uiux-containers/), [`catalogs/uiux-containers/`](catalogs/uiux-containers/README.md)): the directory of all 21 `@gui3/containers@0.2.0` runtime containers, the 8 Tier-2 frames planned for v0.12.0 and the 213 UI Container Atlas entries, with the live Tier-1 playground (`WorkbenchShell`, `TitleBar`, `ActivityBar`, `EditorGroupContainer`, `DockPanel`, `StatusBar`, `MenuBar`, `QuickPick`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/screenshots/uiux-containers-light-1440-chromium.png">
  <img alt="GUI3 UI-UX Containers directory inside the workbench: collection tabs, pattern and status filters, the container list and the WorkbenchShell detail with the live Tier-1 playground" src="docs/assets/screenshots/uiux-containers-dark-1440-chromium.png" width="100%">
</picture>
<!-- gui3:readme-visual-showcase:end -->

`npm run build:docs-and-screenshots` builds the offline Pages bundle, serves it from 127.0.0.1 with every other request blocked, opens each workbench deep link and captures it in headless Chromium and Firefox (1440 × 900 at `deviceScaleFactor: 2`, plus 960 px and 320 px). Every capture first passes the GUI3-LAW-006 / GOV-COV-001 anti-stub gate (one `.g3af-frame` at 35/48/320/280/22 px, 0 iframes, the deep-linked editor tab, all 23 packages in the Explorer, rendered `<svg>`/`<canvas>` chart marks, multi-column `[role="gridcell"]` cells, no `Row 0` / `Series 0` placeholder lists); [`manifest.json`](docs/assets/screenshots/manifest.json) records each SHA-256 and its gate facts, and `tests/functional/readme-screenshots-freshness.test.mjs` re-runs the gate live.
