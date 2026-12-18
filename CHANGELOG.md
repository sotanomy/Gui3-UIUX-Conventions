# Changelog

## v0.18.2 · Responsive table `ResizeObserver` viewport, fixed-cell power-of-two bit manipulation matrix & inline bit dock toggle

- **Fixed-cell power-of-two hardware bit manipulation matrix (`Atlas 03 · Table`, `inside-page/styles.ts`)**. Replaced the 16-column `width: 100%; table-layout: fixed` bit table (which stretched bit cells across wide viewports and clipped two-digit bit headers on narrow viewports) with a strictly fixed-square bit-cell matrix (`.ip-bitgrid` -> `.ip-bithalf` -> `.ip-bitbyte` -> `.ip-bitnibble` -> `.ip-bitcell` at `--ip-density-action-target-size`, `>= 24×24` CSS px WCAG 2.5.8). Wraps cleanly along binary power-of-two boundaries (`1×32` -> `2×16` half-words -> `4×8` byte slices -> `8×4` nibbles) across all page sizes (`320 px` to `1440+ px`) without stretching or clipping.
- **Inline collapsible bit manipulation toggle & slice operations (`atlases/apps/atlas-02-table-and-csr-regmap`)**. Added a collapsible inline `Bit manipulation` dock right inside the `Registers` table page—toggled via the toolbar `Bits` button, keyboard shortcut `B`, per-row `register-bitfield` toggle buttons, or the Inspector—alongside synchronized `Bit fields` tab editing, named byte-slice quick operations (`00` clear, `FF` set, `~` invert), modified-from-reset bit underline markers, `0`/`1`/arrow-key navigation, `W1C` clear action, and `RO` read-only write protection.
- **Responsive table `ResizeObserver` windowing & sticky frozen column sync**. Attached `ResizeObserver` + filtered scroll clamping to the virtualized `Registers` scroll container so window, panel, density, and bit-dock resizes recalculate visible rows immediately without requiring a scroll event; synchronized `.ip-sticky-col` background states across hover, selection, and focus; and scaled table `minWidth` dynamically from active columns.
- **Version alignment to `0.18.2`** across `package.json`, `atlases/catalog.json`, `atlases/package.json`, `Workbench.tsx`, `build-pages-bundle.mjs`, the 21 separated atlas bundles (`atlases/dist/*`), Playwright & SSR regression tests, and generated Glean/plugin manifests.

## v0.18.1 · `vscode-rich` (`1.152.0`) screenshot refresh, hardened capture routes & suite version alignment

- **Refreshed `v0130-atlas-*.png` captures from `sotanomy/vscode-rich` (`1.152.0`)** (#257, #258). Updated `tools/docs/update-v0130-screenshots.mjs` for split routes (`/atlases/primitives/`, `/atlases/tree/`) and added explicit HTTP `200` assertions before `page.screenshot(...)`.
- **Refreshed legacy workbench screenshots** (`docs/assets/screenshots/*.png` + `manifest.json`) via `node tools/docs/update-readme-screenshots.mjs` on the self-hosted runner.
- **Version alignment to `0.18.1`** across root `package.json`, `atlases/catalog.json`, `atlases/package.json`, `atlases/apps/atlas-00-workbench-1150-shell/`, `Workbench.tsx`, `tools/pages/build-pages-bundle.mjs`, `tests/qa/separated-atlases-playwright.test.mjs`, the 21 separated atlas bundles (`atlases/dist/*`), and generated Glean/plugin manifests.

## v0.18.0 · `sotanomy/vscode-rich` (1.152.0) as Single Source of Truth, dual React 19 & TypeScript inside surfaces, canonical Activity Bar label controls and the React 19 Icon Explorer

- **`sotanomy/vscode-rich` (`1.152.0`) locked as Single Source of Truth** (`config/vscode-rich-source-of-truth.json`, `tools/repository/sync-vscode-rich.mjs`). `npm run sync:vscode-rich` and `npm run verify:vscode-rich` (wired into `npm test`) mechanically synchronize and verify `@gui3/atlas-framework`, `@gui3/workbench`, `@gui3/host-bridge` and `@gui3/standards` against `https://github.com/sotanomy/vscode-rich`: Hardpoint `0001` (`hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1`), Hardpoint `0002` (`hp:vscode-enterprise-react-tiers-and-diagnostics@v2`), `richTokenManifest.json` (`462` pure upstream `--vscode-*` tokens, `0` custom `--vscode-vscodeRich-*` tokens) and `richReactUi.tsx` (`HostBridgeContext`, `useHostBridge`, `useThemeTokens`, `useVSEvent`, `NativeWidgetSlot`, `NativeMonacoEditor`, `WorkbenchErrorBoundary`, `WorkbenchButton`, `WorkbenchBadge`, `WorkbenchInput`, `DataGrid`, `Codicon`).
- **`vscode-rich` 1.152.0 native core across all 21 separated atlases** (#253, #254). `@gui3/atlas-framework` mounts the native `sotanomy/vscode-rich` TypeScript outer workbench chrome (`Title Bar`, `Activity Bar`, `Primary Side Bar`, `Tabs`, `Breadcrumbs`, `Bottom Panel`, `Auxiliary Bar` and `Status Bar`) with zero React virtual DOM on the outer frame and automatic `<HostBridgeContext.Provider>` across every React 19 inside portal, while supporting imperative VS Code TypeScript `(container, bridge) => IDisposable` surfaces (`Atlas 00b · Workbench Base`).
- **Canonical VS Code Activity Bar label controls and stock `vscode.dev` Title Bar** (#254). Zero non-standard buttons on the Title Bar; `workbench.activityBar.showLabels` toggles from all four standard VS Code entry points (right-click Activity Bar, Application Menu `≡` > `View > Appearance`, `Customize Layout...`, and Command Palette `F1` / `Ctrl+Shift+P` / `Ctrl+K` > `View: Toggle Activity Bar Labels`, plus `?labels=1|0`).
- **React 19 `vscode-rich` Icon Explorer (`Atlas 01 · Icons`)** (#254). `symbol-color`, `search` and `icon-subset-bag` on the Activity Bar, expandable category folders with `<slug>.icon` leaf nodes in the Primary Side Bar tree, and a split `16 × 16` (`1200 UPM`) vector grid loupe paired with six authentic `12 px`–`36 px` VS Code host context cards.
- **IDE layout views and nested Activity Bar strip in `Atlas 00b · Workbench Base`** (#251, #252). `?layout=ide` serves `default`, `panel-split`, `groups`, `collapsed` and `nested` (`@gui3/containers` `NestedActivityBar`), verified across Chromium and Firefox in `verify:separated-atlases`.
- Root `package.json`, `atlases/catalog.json` and the 21 separated atlas bundles are 0.18.0; the `@gui3/*` packages keep their versions.

## v0.17.0 · Review a UI from HTML, a URL, source or a screenshot, and one GUI3 plugin for Claude Code, Cursor and Copilot

- **UI review** (#248). `npm run -s ui-review` reviews a UI against the GUI3 conventions and gives a verdict, a short fix list and findings with rule ids. Source and HTML get the `suggest` rules with severities plus the aesthetic ramps; `--render` measures control, row and toolbar heights, accent buttons, cards, shadows, type, sideways scroll at 320 px, focus and axe in Playwright; an image gets its size and a fifteen-item visual rubric for the model to answer. `.claude/skills/gui3-ui-review/` tells Claude how to use it, the Glean agent's generated **Review UI** skill replaces `suggest-convention-fixes`, and `glean --out <dir> --model <id>` pins the Glean agent to a model. `npm run verify:ui-review` runs the render path in the browser suites.
- **GUI3 plugin for Claude Code, Cursor and GitHub Copilot** (#249). `tools/plugins/gui3/` is one plugin folder that Claude Code (`.claude-plugin`), Cursor (`.cursor-plugin`) and GitHub Copilot (Claude layout, `.github/plugin`) load, with four skills that are also slash commands: `/gui3-review`, `/gui3-rules`, `/gui3-tokens` and `/gui3-example`. Each carries its rules, so it works in any project; with a GUI3 checkout (the workspace or `GUI3_CONVENTIONS_HOME`) it runs the measured checks too. `conventions plugins --write|--check` generates the plugin and its marketplaces from the same rules as the CLI and the Glean agent, and a test keeps them current.
- Root `package.json`, `atlases/catalog.json` and the atlas suite are 0.17.0; the `@gui3/*` packages keep their versions.

## v0.16.1 · Activity Bar labels that fit, square labeled tiles and aesthetic rules on VS Code values

- **Every Activity Bar label fits its tile** (#244). Labels are one short word that fits the 56 px tile, so none is cut off with an ellipsis; the full title stays in each item's accessible name and tooltip. Atlas 19 reads Menus, Popups and Status, set per family in the catalog, and eleven labels in atlases 02, 03, 05, 06, 09, 10, 12, 15 and 17 and the stock Extensions item (now Plugins) are shorter. The browser suite opens every atlas with `?labels=1` and fails when a label is wider than its box; the static check allows 8 characters.
- **Square labeled tiles with an icon chip** (#245). A labeled Activity Bar item is a square 56 × 56 px tile with the 20 px icon in a 32 px rounded-square chip. Only the chip fills on hover and selection, the badge sits on the chip's corner, and high contrast themes border the chip. The whole tile is still the hit area, and the icon-only rail is unchanged. The browser suite fails if a labeled tile or its chip isn't square.
- **Aesthetic rules on VS Code values** (#246). An **Aesthetics** group of nine checklist rules and `packages/gui3-standards/docs/aesthetics.md` set spacing, corner radius, type, icon and label pairing, proportion, alignment, colour and depth on the Code-OSS 1.140 size registry, with Fluent 2, Material 3, Apple HIG and Radix used only where VS Code is silent. `npm run aesthetics` audits literal spacing, radii, weights, letter spacing and shadows in atlas sources and runs in `npm test`. In the atlases, `radius-control` is 4 px and `radius-widget` 8 px, weights are 400 and 600, tracked capitals and letter spacing are gone, and 3 and 5 px gaps are 4 px.
- Root `package.json`, `atlases/catalog.json` and the atlas suite are 0.16.1; the `@gui3/*` packages keep their versions.

## v0.16.0 · Every atlas on the inside-page standard, a labeled Activity Bar, a conventions command and browser checks

- **Every atlas is an inside page** (#238). All 21 atlases are rebuilt on one page kit, moved from Atlas 19 to `@gui3/atlas-framework` `core/inside-page/`: a toolbar, a data plane that fills the editor, a readout, at most one primary button, token sizes and theme colours only. They keep their features and data. `atlases/catalog.json` names each atlas once (number, title, route, bundle, package and version), and the shell, build script, Pages bundle and Suite Directory all read it. `npm test` runs `tests/functional/atlas-conventions.test.mjs`, and `npm run verify:atlas-render` renders every tab of every atlas.
- **Labeled Activity Bar** (#239, #240). Each atlas's activity items are now its Activity Bar, and clicking one swaps the Side Bar to that item's own list. The rail can show a one-word label under each icon (64 px rail, 56 × 48 px tiles, 12 px label): turn it on from the rail menu, View > Appearance, the command palette, Customize Layout, `?labels=1|0` or an atlas's `activityLabels`. Atlases 03 and 19 are labeled by default. Inactive labels read at 6:1 or better in all eight themes.
- **Conventions command, Claude skill and Glean agent** (#241). `npm run -s conventions -- find | rule | ask | suggest | example | tokens` answers from the repository's own standards, checklist, laws and tokens with `path:line` for every rule. `.claude/skills/gui3-conventions/SKILL.md` tells Claude which command to run, and `tools/glean/agents/gui3-uiux-conventions/` is a Glean agent in the Glean Agent Specification format (`tools/glean/README.md` has the import steps).
- **Browser checks on every PR** (#242). Repository checks runs `verify:separated-atlases`, `test:pages`, `verify:workbench` and `verify:dom-journeys` in Chromium and Firefox on the laptop runners. The accessibility findings they found across the atlases are fixed: one tab stop per explorer tree with 24 px rows, focusable scroll regions, 24 px action targets, and toolbars that move overflowing controls into a "More actions" menu.
- Root `package.json`, `atlases/catalog.json` and the atlas suite are 0.16.0; the `@gui3/*` packages keep their versions.

## v0.15.0 · Atlas 19 Inside Pages, desktop inside-page conventions and the meta-cowork way of building an Atlas

- **Atlas 19 Inside Pages** (`atlases/apps/atlas-19-inside-pages` to `atlases/dist/Atlas-Gui3-Inside-Pages.html`, Pages route `/atlases/inside-pages/`): 23 working inside pages in six Activity Bar families (layout, data, forms and inspectors, commands, overlays, feedback). Each Side Bar list opens its pages as editor tabs; Page notes lists the checklist rules a page shows, switches density and measures the page against its tokens. In-place rename with undo on the reorderable list, dialogs in the platform's button order where Enter takes the default button and that move by their title, tooltips on every icon button, a safe expression parser in number fields, loading, empty and error states with Retry.
- **Opt-in workbench props** in `@gui3/atlas-framework`: custom Side Bar containers (`customSidebarContainers`, `onActiveSidebarContainerChange`) and openable editor tabs (`availableTabs`, `tabOpenRequest`, `onActiveEditorTabChange`); atlases that do not pass them are unchanged. Opening a tab no longer loops when two editor groups are open, and a split's copy of a page is selected instead of opened twice.
- **Six N03 tokens** (106 in all): label column 112 px, dialog button 84 px, menu 200 px, tooltip 320 px and 500 ms, ruler 18 px. **Three desktop checklist items** (36 in all): page states, overlay geometry and list editing.
- **Atlas development follows [meta-cowork-framework](https://github.com/sotanomy/meta-cowork-framework)** ([how](docs/atlas-development.md), [contract](config/atlas-cowork.json)): one item per Atlas change, three vendor seats scoring consistency, reliability and extensibility, KPIs for every gate, a sealed cloud receipt (`npm run cowork:receipt`) next to the laptop checks, and an item gate (`npm run cowork:gate`). The first item, `GUI3-ATLAS-19`, has its receipt and the Anthropic seat's ballot under `receipts/`.
- Root `package.json` is 0.15.0; the `@gui3/*` packages keep their versions.

### Desktop inside-page conventions after the storytold Craft apps (#235)

- **`@gui3/standards`** adds the [inside-page desktop standard](packages/gui3-standards/docs/inside-pages.md): page anatomy (32 px page toolbar, data plane, 280 px inspector, 24 px readout line), spacing and type roles, desktop-sized controls, the inspector and form label column, list and table keys, menus, focus and dialogs. It adapts the storytold Craft framework (`craft-libs`), PhotoCraft and GridCraft, and lists what GUI3 left out. The desktop checklist gains an **Inside pages** group (six items, 33 in all).
- **Opt-in `dense` content density** in the N01 contract and N03 tokens: `data-gui3-density="dense"` sets 24 px controls, table rows, headers and square actions, a 32 px toolbar and 22 px tree rows. Compact stays the default and its values are unchanged.

## v0.14.0 · Clean 10-Directory Monorepo Restructure & 20 Separated Atlas-Gui3-* Demos on `workbench-1150`

Plan: [`plans/v0.14.0-clean-monorepo-directory-restructure.plan.json`](plans/v0.14.0-clean-monorepo-directory-restructure.plan.json) on Personal GitHub Project #7 (milestone 22, epic #228, sub-issues #229 to #232). Built from the Carbon Track 06 source kit and Milestone 06-v0.14.0 atlas bundles on top of v0.13.3 (55f02dc).

- **24 root directories become 10** (`archive`, `atlases`, `catalogs`, `config`, `docs`, `packages`, `plans`, `receipts`, `tests`, `tools`; dot-dirs `.agent .claude .codex .devcontainer .github`). `node tools/repository/restructure-v0140.mjs --apply` did the moves with `git mv`: `GUI3-UIUX-Containers/` to `catalogs/uiux-containers/`, `plans-specs/` to `docs/specs/`, `scripts/` to `tools/rag/`, `agents prompts skills` to `tools/workflows/`, loose `tests/test_*.py` to `tests/tooling/`, the r1 to r5 directories to `archive/`, `site/` to `atlases/site/`, and the duplicate `.agents/` and `proof-of-concepts-tracks/` were deleted. `npm run verify:layout` (the `--check` plus `tests/functional/repository-layout.test.mjs`) now runs inside `verify:laws`, `npm test` and `verify:all:parallel`.
- **`@gui3/atlas-framework/workbench-1150`**: the 93 sovereign-scrubbed Track 02 VS Code 1.150.0 Desktop and Web Workbench modules under `--gui3-wb-*` tokens (0 `--vscode-*` leaks, one icon font authority in `@gui3/icons`); `core/` refreshed.
- **20 separated atlases** (`atlases/apps/*` to `atlases/dist/Atlas-Gui3-*.html`, zero CDN, one `#gui3-workbench.gui3-root.g3af-frame` each): Suite Directory at `/`, Workbench-1150 Base, one studio per package group (icons, product-icons, table, ui-containers, primitives, charts, tree, forms, patterns, tokens, ux-core, graph, host-bridge, reviewer, qa-lint, governance-qa) and the RTL Waveform and 448G PAM6 SERDES Eye studios. They are not merged into one demo; Pages serves 19 `/atlases/<slug>/` routes plus `/` and `/legacy-workbench/`. `tests/qa/separated-atlases-playwright.test.mjs` covers all of them in Chromium and Firefox.
- Root `package.json` is 0.14.0; the 23 `@gui3/*` packages stay at their v0.13.0 wave versions.

## v0.13.3 · Workflow stage progress comments on the release epic

Plan: [`plans/v0.13.3-workflow-progress-comments.plan.json`](plans/v0.13.3-workflow-progress-comments.plan.json) on Personal GitHub Project #7 (milestone 21, epic #224, sub-issues #225 and #226).

- **Long-running work reports to GitHub.** `claude-cloud-autoland-release.yml` now comments on the release epic (the `(Epic)` issue of the milestone titled `vX.Y.Z ·`) when verification starts, when it passes, when the release bundle is being built and when the release is published, through the best-effort `tools/ops/epic-progress.sh` (`continue-on-error`, never fails a release). The Pages deploy and the central hub Drive sync are generated from the plugin repo and report from there.

## v0.13.2 · Parallel verify on the laptop runners

Plan: [`plans/v0.13.2-parallel-verify.plan.json`](plans/v0.13.2-parallel-verify.plan.json) on Personal GitHub Project #7.

- **`npm run verify:all:parallel`** (`tools/repository/verify-all-parallel.mjs`) runs the `verify:all` stages as five parallel groups (fast checks, multiagent, functional, browsers, pages). Stages inside a group keep their order, so everything that needs `dist/` still follows `build:pages`. The autoland job uses it in place of the serial chain, which took about 14 min on the laptop runner. `verify:all` itself is unchanged.
- **Repository checks** cancels a superseded `pull_request` run for the same PR; pushes to `main` always finish.
- Root `package.json` is 0.13.2.

## v0.13.1 · Drive release slots & runner worktree fix

Plan: [`plans/v0.13.1-drive-slots-and-runner-fix.plan.json`](plans/v0.13.1-drive-slots-and-runner-fix.plan.json) on Personal GitHub Project #7 (milestone 20, epic #215, sub-issues #216 to #218).

- **Drive archive slots for v0.13.0 and v0.13.1** are registered in `.github/gdrive-sync.json`. The hub's service account cannot create files on a personal Drive (`post_files_calls_allowed: 0`), so each release needs empty, Tu-owned slot files created beforehand with the Drive connector (zip, RELEASE-INFO, catalog index, SHA256SUMS, action pack in `releases/vX.Y.Z`). The hub backfill then overwrites them with the full source zip and release files, with no extra key. Create the next version's folder and slots when the plan is published.
- **05 Release Checkpoint and AI Context Pit-Crew** prune stale git worktrees and clear `$RUNNER_TEMP/new` and `prev` before `git worktree add`; a cancelled run on the single laptop runner no longer fails the next checkpoint.
- Root `package.json` is 0.13.1; the 23 `@gui3/*` packages stay at their v0.13.0 wave versions.

## v0.13.0 · Whole-Repo 1.150.0 Promotion: Suite Hub at `/`, 23 Package Bumps, 727 Containers & Zero-Ratchet QA

Plan: [`plans/v0.13.0-whole-repo-1150-pages-readme-packages.plan.json`](plans/v0.13.0-whole-repo-1150-pages-readme-packages.plan.json) on Personal GitHub Project #7 (milestone 19, epic #208, sub-issues #209 to #213). Fixes the v0.12.0 confinement: the primary Pages root, README and packages now advance.

- **Pages `/` is the v0.13.0 Suite Hub** (`#gui3-workbench.gui3-root.g3af-frame`, VS Code 1.150.0-style core under sovereign `--gui3-wb-*` tokens). The former root reviewer workbench, with all 66 reviewer docs and the 38 GUI3-LAW-010 routes, moves to `/legacy-workbench/`; the six separated atlases stay at `/atlases/*` with the 26 px CrossAtlasBar and `resolveAtlasHref()`. `npm run build:pages` does the promotion from the Track 05 builds under `proof-of-concepts-tracks/05-poc-gui3-v0130-whole-repo-enhancement-pack/`.
- **1.150.0 core promoted** into `@gui3/atlas-framework@0.13.0` (`./core`, `./core/*`: AtlasWorkbenchShell, atlasNavigation, 8 sovereign themes, 36 size tokens, workbench mechanics, capture-phase Ctrl+K). Identifiers were renamed `WB_*`/`HOST_*` (GUI3-LAW-009); the icon font stays in `@gui3/icons` (GUI3-LAW-003).
- **All 23 `@gui3/*` packages bumped** (`tools/repository/bump-packages-v0130.mjs`: 0.13.0 / 6.6.0 / 5.6.2 / 1.1.0 / 0.5.0), registry identities, lockfile roots and `@gui3/*` peer ranges widened; `compatibility/gui3-containers-0.1.0-alpha.3` untouched.
- **`@gui3/containers@0.13.0`: 29/29 N07 shells implemented.** The eight Tier-2 frames (BreadcrumbsBar, FloatingPalette, FindWidget, NotificationCenter, CanvasViewportFrame, TimelineViewportFrame, TerminalOutputFrame, ConversationThreadFrame) are real React components. `GUI3-UIUX-Containers/` now catalogs all 727 adopted `UIC-*` containers (4+9+204+129+230+133+18, 32 domains, 0 orphans; `tier2PlannedV0120: 0`) next to the 213 atlas entries; GOV-COV-001 gained duplicate-UIC and orphan-UIC faults. `tier2-v0120-roadmap.json` became `tier2-shells.json`.
- **README rewritten** with 9 Retina 1440x900 `v0130-*.png` captures (`tools/docs/update-v0130-screenshots.mjs --verify`); the earlier reviewer captures are kept as a legacy section.
- **Zero-ratchet QA**: `tests/qa/separated-atlases-v0130-playwright.test.mjs` (Chromium + Firefox, 320/960/1440, `/` and `/atlases/*`) allows 0 axe violations; the v0.12.0 axe baseline was deleted.

## v0.12.0 · Separated Multi-Atlas Suite on the VS Code 1.150.0 Core

Plan: [`plans/v0.12.0-separated-atlases-1150-core.plan.json`](plans/v0.12.0-separated-atlases-1150-core.plan.json) on Personal GitHub Project #7 (milestone 18, epic #200, sub-issues #201 to #206). Builds on v0.11.0 (23acecd).

- Commits the verified Carbon `v0.12.0-rc1` Track 04 source (90 files, React + Vite + TypeScript) and its six atlas builds plus the Suite Hub under `proof-of-concepts-tracks/04-poc-gui3-v0120-rc1-separated-atlases-react-vite/`.
- `npm run build:pages` promotes them to `/atlases/` (hub) and `/atlases/{icons,table,ui-containers,primitives-forms,charts,tree-patterns-graph}/`: names scrubbed (GUI3-LAW-009), each mounts `.gui3-root.g3af-frame` (GUI3-LAW-001), 0 CDN hosts, hub links relative so they work under the Pages sub-path.
- `tests/qa/separated-atlases-playwright.test.mjs` (`verify:separated-atlases`): Chromium and Firefox at 320/960/1440 px, 0 external requests, 0 console errors, `Ctrl+K` open and Escape close, axe WCAG 2.2 ratchet (`config/separated-atlases-axe-baseline.json`).
- Known limits carried from the Carbon builds: axe `color-contrast`, `aria-required-children` and `scrollable-region-focusable` findings are baselined, not fixed; the main workbench stays at `/` (GUI3-LAW-001/010) with the hub at `/atlases/`; package versions (`@gui3/atlas-framework`, `@gui3/workbench`) are not bumped to 0.12.0 because the framework core is not yet promoted into them.

## v0.11.0 · GUI3-UIUX-Containers Full Catalog, Tier-1 Core Workbench Containers, GOV-COV-001 Gates & Pages Directory

Plan: [`plans/v0.11.0-gui3-uiux-containers-catalog.plan.json`](plans/v0.11.0-gui3-uiux-containers-catalog.plan.json) on Personal GitHub Project #7 (milestone 17, Issues #192 to #196). Builds on v0.10.1 (99cc47a).

### `@gui3/containers@0.2.0`: the 8 Tier-1 Core Workbench containers (#192)
- `WorkbenchShell` (F6 part cycling, compact/medium/wide layouts, compact side-bar overlay with Escape focus return), `TitleBar` (35 px), `StatusBar` (22 px, roving toolbar), `ActivityBar` (48 px, roving tabindex, overflow, badges), `DockPanel` (tabs, collapse, maximize, keyboard sash), `EditorGroupContainer` (pin, preview, close, Shift+Enter pin, Ctrl/Cmd+W close), `ContextMenu`/`MenuBar` (submenus, typeahead) and `QuickPick` (filtered palette, multi-select). That gives 21 registry containers.
- Pure helpers in `workbench-model.ts` and `pane-model.ts` treat ID `0` as a real ID; `workbench.css` uses tokens and geometry only (`gui3-lint --max-warnings 0`: 39 files, 0 findings).
- `compatibility/gui3-containers-0.1.0-alpha.3` is byte-identical (32 files) for the shared Charts, Tree, Table and Forms hosts.

### `GUI3-UIUX-Containers/` catalog (#193)
- One schema-validated catalog (`schemas/uiux-containers.schema.json`, JSON Schema 2020-12): `containers-index.json`, `n07-runtime-containers.json`, `tier2-v0120-roadmap.json` and seven collections (Code-OSS, Design, Trace, Communication, Engineering, ArtCraft, Templates).
- 29 canonical shells (21 implemented, 8 planned for v0.12.0) and all 213 UI Container Atlas entries (203 reference containers with 915 authored states, 10 live labs, 54 Chip-GW mappings), each with a canonical shell, a status (`implemented`, `planned-v0.12.0`, `delegated-feature-pkg`) and a `#container=<id>` route; 20/20 patterns map to a shell.
- `npm run build:uiux-containers [-- --check]` regenerates it deterministically from the registry, the exports and the vendored atlas kit.

### GOV-COV-001 gates (#194)
- `tools/gui3-conventions-coverage/uiux-containers/` checks the catalog against the registry, exports, schema and README, and catches six deliberate faults (duplicate or missing container ID, N07 registry drift, omitted export, stale README, unmapped pattern). `tests/functional/uiux-containers-catalog.test.mjs` runs in `verify:functional`; `verify:all` adds `verify:uiux-containers`.

### `/uiux-containers/` on GitHub Pages (#195)
- A directory editor inside the one workbench: collection tabs (All, N07 Implemented (21), Tier-2 v0.12.0 (8) and the seven collections), search, pattern and status filters, roving keyboard list, `#container=<id>` persistence and a live Tier-1 playground.
- Offline Chromium and Firefox Playwright with axe WCAG 2.2 AA across 4 themes × 320/960/1440 (`tests/qa/uiux-containers-playwright.test.mjs`).

### Release (#196)
- README plate (f) with dark/light `<picture>` screenshots, `package-catalog-index-v0.11.0.json` with a `uiuxContainers` summary, and receipts for v0.11.0.

## v0.10.1 · Full-Tree GitHub Pages Workbench Unification: Root + All Sub-Pages, Sub-Path Asset Safety & Sovereign @gui3/* Polish

Plan: [`plans/v0.10.1-gui3-full-tree-pages-workbench.plan.json`](plans/v0.10.1-gui3-full-tree-pages-workbench.plan.json) on Personal GitHub Project #7 (blueprint `frontend-uiux`, milestone v0.10.1, Issues #188 to #191). Builds on v0.10.0 (4ce7dc7).

### Every legacy sub-page inside the one workbench (#189)
- The 22 legacy `.html` leaves that v0.10.0 dropped (they returned 404) are back at their exact URLs, each booting the single `@gui3/workbench` with its package folder expanded and the leaf open as an editor tab.
- `Gui3DocEditorPane`: the table review pages, `containers/START-HERE.html`, the 14 reviewer guides (`workbench-reviewer/guides.html?doc=…`), the Latest Standard release index and the package records render as token-only articles (all four themes, no `#fff`/`#24292f`) with a clickable outline in the 280 px Inspector.
- `Gui3SpecimenEditorPane`: the 13 standalone atlases, the MasterDetail flagship and the Workbench Reviewer index, tokens and contrast apps run inside the editor in a shadow root with their own scoped CSS and scripts (document facade, viewport units mapped to the pane). The ECharts Offline Bridge launcher's two gzip payloads ship as two specimens, so no page contains an iframe.
- `Gui3ReceiptEditorPane`: `/qa-conformance/receipts/*.json`, `/containers/containers.registry.json`, `/table-atlas/states.json` stay served raw and open as a filterable record grid with an engine summary and the raw JSON.
- `history.pushState` gives every tab its own Pages URL (Back/Forward walk tabs without reloads); `localStorage` `gui3.workbench.uiState.v1` keeps open tabs, theme, density, 48/36 px rail, 35/22 px/wrapped tabs, side bars and panel height across every route.
- `/standards/` no longer links to the private repository: the release index, package records, exports and packed tarball SHA-256s are offline editor tabs. `/data/atlas.json` and `/data/packages.json` (23 `@gui3/*` packages with versions and SHA-256s) are back.
- `component-atlas/shell/boot.mjs` and `main.mjs` use base-path-relative `../tokens.css` and `../pkg-src/` URLs.

### Domain routes (#190)
- `/graph-atlas/` and `/governance-atlas/` join `/icons-atlas/` and `/patterns-atlas/`; `/codeoss/` becomes `/host-workbench/`. `/graph/` and `/governance/` stay as aliases.

### Sovereign names and GUI3-LAW-009/010 (#188, #191)
- `@gui3/codeoss-bridge` → `@gui3/host-bridge` (N15), `@gui3/codeoss-app` → `@gui3/workbench` (N16), `vscode-gui3-icons` → `@gui3/product-icons` (C03); graph group `codeoss` → `host`, `graph.json` `codeOss` → `upstreamBaseline`; the `codeoss-compact-40px-toolbar` icon specimen and the standards `codeoss-baseline.md` doc are renamed.
- The Pages build scrubs every deployed text file (`--vscode-*` → `--gui3-host-*`, `codeoss.*` → `gui3.*`) and fails on any remaining `codeoss`/`vscode` spelling or private `blob|tree` link.
- `.agent/CONSTITUTION.md` adds GUI3-LAW-009 (sovereign namespace) and GUI3-LAW-010 (38-route sub-path crawler); `check-laws` checks both, GOV-COV-001 maps both, and `verify:negative` adds `leaked-namespace`, `private-link` and `root-absolute-asset` faults.
- `npm run verify:pages-full-tree` serves `_site/` at `/Gui3-UIUX-Conventions/` and crawls all 38 canonical URLs plus aliases in Chromium and Firefox: HTTP 200, 0 failed requests, one `.gui3-root.g3af-frame`, `custom-icons` loaded, 0 `ul.cards`/iframes/private links/leaks, axe WCAG 2.1 A/AA on the chrome, doc and receipt panes, 320 px, and the cross-route state journey.

### Known limits
- Specimen atlases keep their own internal theme switchers; the workbench theme restyles the chrome, docs and receipts. A second standalone specimen opens with a page load (its scripts need a fresh document); tabs and profile carry over through `gui3.workbench.uiState.v1`.
- Vendored upstream source kits under `packages/gui3-containers/gui3-ui-container-atlas/` and `packages/gui3-table/gui3-table-atlas/` keep their internal file names; they are never deployed as-is.

## v0.10.0 · Unified Code-OSS Workbench, Full 23-Package Monorepo Parity & Constitutional Governance

Plan: [`plans/v0.10.0-gui3-unified-workbench-23-packages-governance.plan.json`](plans/v0.10.0-gui3-unified-workbench-23-packages-governance.plan.json) on Personal GitHub Project #7 (blueprint `frontend-uiux`, milestone v0.10.0, Issues #181 to #187). Code-OSS 1.140.0 baseline, github-multiagent v0.16.1 conventions.

### 23 packages, one blueprint (#182, #183, #184, #185)
- New workspace packages: `@gui3/graph` 1.0.0 (N00), `@gui3/icons` 6.5.2 (N02), `vscode-gui3-icons` 6.5.2, `@gui3/gallery` 0.1.0 (N14: federated `registry/index.registry.json`, `npx gui3 add <item> --dry-run`, MCP server, `llms-full.txt`, Figma DTCG export), `@gui3/codeoss-bridge` 0.1.0 (N15), `@gui3/codeoss-app` 0.1.0 (N16, 95/5 seam audit), `@gui3/workbench-reviewer` 0.4.3, `@gui3/conventions-coverage` 0.1.0 (GOV-COV-001 runner and incremental diff checker) and `@gui3/design-governance` 0.1.0 (6-layer verifier, 48-profile matrix, suppression debt).
- `@gui3/patterns` 0.1.0 completes all 8 canonical patterns (FilterBarLayout, MasterDetail, DiffViewerShell, LogStreamViewer, SettingsShell, EmptyState, ErrorBoundary, ToastCenter).
- `@gui3/ux-core` and `@gui3/qa` drop their copied icon fonts and depend on `@gui3/icons`.
- Every package has `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `atlas/pane.tsx`, `AGENTS.md` and `README.md`. `python3 -m tools.build.packages` packs a deterministic `.tgz` per package from Git blobs; `config/package-catalog.json` records `packedSha256`, and release assets include all 23 tarballs.

### One workbench on GitHub Pages (#186)
- `packages/gui3-gallery/workbench/` is the single React 19 Code-OSS workbench: 35 px title bar with the `Ctrl+Shift+P` / `F1` Command Palette and 48-profile switcher, N07 two-level Activity Bar with selection memory, 320 px `@gui3/tree` Explorer of all 23 packages (ID 0 safe), editor tabs and breadcrumbs over each package's `atlas/pane.tsx`, resizable Problems / Coverage / Graph / Tarballs panel, 280 px Convention Atlas aux bar with `npx gui3 add` and TSX copy, and 22 px status bar.
- The v0.9.0 card-grid landing page, `i.ic-*` pseudo-icons, the 10 breakout wrapper pages and iframe nesting are gone. All 19 routes, including the v0.9.0 atlas URLs, open the same workbench on a package tab.
- `tests/functional/unified-workbench.test.mjs` checks all 48 profiles (geometry + axe, 0 violations) in Chromium and 4 themes in Firefox, deep links, Command Palette, ID 0, selection memory, the 320 px layout and a < 0.1% visual round trip. `npm run test:pages` now also fails on breakout pages.

### Constitution and negative verification (#181, #187)
- `.agent/CONSTITUTION.md` defines GUI3-LAW-001..008; `npm run verify:laws` (`tools/governance/check-laws.mjs`) checks each law.
- `npm run verify:negative` injects raw hex, a raw `<button>`, an ID 0 drop, a missing `node.graph.json` and a breakout page without `.g3af-frame`, and fails unless each is caught.

### README showcase (#187)
- 12 new PNGs of the workbench (GitHub Light Default and One Dark Pro heroes, Icons Atlas, Table + Charts, Workbench Reviewer, 320 px) in both engines and all four themes, gated by `tests/functional/readme-screenshots-freshness.test.mjs`.

## v0.9.0 · Authentic @gui3/atlas-framework React Workbench, 10-Atlas Offline Portal, Hold Graduation & 2x HiDPI README Showcase

Plan: [`plans/v0.9.0-gui3-authentic-atlas-portal-and-readme-showcase.plan.json`](plans/v0.9.0-gui3-authentic-atlas-portal-and-readme-showcase.plan.json) on Personal GitHub Project #7 (blueprint `frontend-uiux`, milestone v0.9.0, Issues #177 to #180), executed as a 2-wave critical-path DAG with disjoint Wave-1 write cones. `AGENTS.md`, `.agent/CONSTITUTION.md` and every `packages/*/AGENTS.md` are unchanged.

### Wave 1 · Leaf A: authentic React 19 Component Atlas (#177)
- `packages/gui3-atlas-framework/component-atlas/react/` replaces the vanilla-DOM Live preview stub (the `Row 0/1/2`, `Series 0/1/2`, `Item 0/1/2` lists) with a React 19 `AtlasFrame` workbench: 35 px title bar (sidebar toggle, back/forward, `Ctrl+K` `CommandPalette` that is `ID 0` safe and returns focus on `Escape`, four-theme and compact/comfortable/touch density switchers), 48 px activity bar with the embedded AtlasCustomIcons WOFF2 and a 2 px active border, 320 px filterable explorer with collapsible groups, 35 px Live preview / React TSX / GOV-COV-001 States tabs with a breadcrumb, 280 px inspector and 22 px status bar.
- All 16 specimens and 50 `#component=<id>&state=<id>&theme=<id>` routes mount real `@gui3/*` exports compiled from package source with esbuild (`node packages/gui3-atlas-framework/component-atlas/react/build.mjs`): primitives, `Tabs`, `CommandPalette`, the ArtCraft `Tree`, `NumericField`, `HexAddressField` (8-bit register bank, invalid drafts kept across tab and route switches), `ArrayField`, `PropertyInspector`, the compact 32 px `DataGrid` with a 40 px toolbar and multi-select, and SVG + Canvas `LineChart` and `Heatmap`. The old shell stays reachable with `?registry=stub`.
- `tests/functional/authentic-atlas-specimens.test.mjs` walks all 50 routes in Chromium and Firefox (0 external requests, 0 console errors) and proves five deliberate faults (placeholder list, `ID 0` falsy, dropped draft, geometry drift, single-column grid) fail the shared checker.

### Wave 1 · Leaf B: 10-Atlas offline GitHub Pages portal (#178)
- `site/index.html` is a zero-CDN Unified Workbench Portal in `@gui3/atlas-framework` chrome with `@gui3/tokens` themes and the AtlasCustomIcons WOFF2.
- `npm run build:pages` bundles `/component-atlas/`, `/workbench-reviewer/`, `/containers/` (Nested Activity Bar Atlas 0.1.0-alpha.5 and Container Atlas), `/forms-atlas/`, `/table-atlas/`, `/charts-atlas/` (Charts Atlas and ECharts 5.6.1 bridge), `/tree-atlas/`, `/primitives-atlas/`, `/tokens-atlas/`, `/qa-conformance/` (with receipts), `/master-detail/` and `.nojekyll`. Repository `blob/main` links are rewritten to local routes, and the build fails on forbidden CDN or web-font hosts, load-time external references or dead local links.
- `npm run test:pages` crawls every route and local link in Chromium and Firefox: 0 HTTP 404s, 0 external requests, 0 console and page errors, plus deliberate-fault fixtures.

### Wave 1 · Leaf C: hold graduations (#179)
- New `@gui3/patterns` 0.1.0-alpha.2 graduates N12 MasterDetail holds H-1..H-3 (entity `ID 0`, scroll offset, tree expansion, `Escape` focus return, four-theme token inheritance at 1440, 960 and 320 px) and ships the register workbench flagship (`packages/gui3-patterns/flagship/build.mjs`; `?view=telemetry` adds the 50,000-sample plate). It moves from `held` to `packages` in `config/package-catalog.json`.
- Charts F-1c: the offline ECharts bridge's Canvas renderer now paints isolated samples (including `0` between gaps, leading and terminal) like SVG, and its LTTB downsampler keeps them.
- F-03-006: `tools/conformance/coverage-replay.mjs` binds the gui3-conventions-coverage replay to the frozen v1.1.0 catalog (commit, tree, manifest and index hashes, ancestry) and rejects the stale v1.0.0 binding.
- `tests/functional/hold-graduations-v090.test.mjs` (27 cases, Chromium and Firefox) covers each hold with positive and deliberate-fault cases. `npm run verify:v090-gates` runs it with the Leaf A suite and is part of `verify:all`.

### Wave 2 · 2x HiDPI README showcase and anti-stub gate (#180)
- `tools/docs/update-readme-screenshots.mjs` builds the Pages bundle, serves it offline and runs each plate's state setup before capturing 14 PNGs at 1440 × 900 `deviceScaleFactor: 2` plus 960 px and 320 px, across both engines and all four Code-OSS themes: (a) MasterDetail hero, (b) Workbench Reviewer, (c) Nested Activity Bar and Container Workbench, (d) the 8-bit register editor with the retained `0x4000_00G0` draft and **Draft problems 1**, (e) the 50,000-sample telemetry plate.
- `tests/functional/readme-screenshots-freshness.test.mjs` enforces the GOV-COV-001 anti-stub gate: `.g3af-frame` chrome at 35/48/320/280/22 px, rendered `<svg>`/`<canvas>` marks, multi-column `[role="gridcell"]` cells, the retained draft and no legacy placeholder lists, both on recorded manifest facts and live in Chromium, with deliberate faults.
- Receipts: `receipts/playwright-two-engine-v0.9.0.json` and `receipts/token-contrast-v0.9.0.json`.

## v0.8.0 · Auto-Updated Visual README Screenshots, Interactive GitHub Pages Demo Portal & Instant Drive latest Sync

Plan: [`plans/v0.8.0-gui3-visual-readme-and-github-pages-demo.plan.json`](plans/v0.8.0-gui3-visual-readme-and-github-pages-demo.plan.json) on the dedicated Personal GitHub Project #7 "GUI3 UI/UX Conventions" (milestone v0.8.0, Issues #173 to #176). Uses github-multiagent v0.16.1 (`pages-deploy` workflow type, README showcase gate, 10-minute hub drift poll).

### README screenshots (`npm run build:docs-and-screenshots`)
- `tools/docs/update-readme-screenshots.mjs` serves the live Component Atlas from 127.0.0.1 (every other request aborted and counted) and renders 11 PNGs in headless Chromium and Firefox into `docs/assets/screenshots/`: the dark/light hero, the workbench bars and `CommandPalette` (`ID 0`), the engineering forms (`HexAddressField` invalid draft, `PropertyInspector`) and the telemetry specimens (`LineChart`, `Heatmap`, 320 px reflow), plus `manifest.json` with each SHA-256.
- `README.md` is rewritten around the `<!-- gui3:readme-visual-showcase:start -->` block (`<picture>` hero that follows `prefers-color-scheme`, 3x3 matrix), the GitHub Pages routes, a quickstart, the five UI/UX invariants, the 13-package table and the `/test-uiux` Issue commands. The original repository-area and release sections are kept.
- `tests/functional/readme-screenshots-freshness.test.mjs` fails when a README image is missing, is not a PNG, has the wrong width or no longer matches its manifest digest.

### GitHub Pages portal (`npm run build:pages`, `npm run test:pages`)
- `site/index.html`: four-theme workbench playground with `#component=<id>&state=<id>&theme=<id>` deep links, a `Ctrl+K` command palette (command `ID 0` first, arrow/Home/End, `Escape` returns focus to the opener), Live Preview (the real Component Atlas) / React TSX / GOV-COV-001 Contract tabs that keep an invalid hex draft, a searchable 13-package catalog and a one-click five-journey self-test.
- `tools/pages/build-pages-bundle.mjs` assembles `_site/` (ignored by Git) with `.nojekyll`, `data/atlas.json`, `data/packages.json` and the `/component-atlas/`, `/containers/`, `/workbench-reviewer/`, `/table-atlas/`, `/qa-conformance/` (with `receipts/*.json`) and `/standards/` routes. Absolute `/pkg-src/` and `/tokens.css` references are made relative so the Atlas works under `/Gui3-UIUX-Conventions/`, links to files the bundle does not ship point at GitHub, and a missing local `src=` fails the build.
- `tests/functional/github-pages-bundle.test.mjs` serves the bundle from a Pages-style sub-path and loads every route in Chromium and Firefox with 0 console errors, 0 failed or external requests and 0 broken local links, and runs the self-test in both engines.

### Deploy, Drive and release
- `.github/workflows/08-deploy-github-pages.yml` (`pages-deploy`, generated by github-multiagent v0.16.1 `setup-actions --pack pages-deploy`) builds and verifies `_site/`, mirrors it to `gh-pages` and deploys with `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4` on every push to `main`, release and dispatch.
- `npm run verify:all` adds `verify:readme-screenshots` (render-only capture into `.gui3-screenshots/readme` plus the freshness test, so CI never dirties the committed PNGs), `build:pages` and `test:pages`.
- The autoland release attaches `gui3-pages-demo-vX.Y.Z.zip` (2x reproducible, `tools/pages/zip_site.py`) and notifies the hub with `fleet-release-published` and `target_repo_id=gui3-uiux-conventions` when `FLEET_DISPATCH_PAT`, `JUDGE_PAT` or `GH_TOKEN` is set. Without one, the hub's 10-minute drift poll moves Drive `releases/latest` to the new tag.
- `.github/gdrive-sync.json` maps the pre-allocated `releases/v0.8.0` slots (`11bIXPbuBXfkB-XSWivoPC27NQqjvqIcw`, 0 `POST /files`); `tests/multiagent/test_gui3_pages_and_drive_contract.py` covers the workflow, scripts, slots and dispatch.

## v0.7.0 · Full Functional & Real 2-Engine Playwright UI/UX Testing, GitHub Issue Screenshot Evidence & Central Secret-Hub Sync

Plan: [`plans/v0.7.0-gui3-full-functional-uiux-and-issue-screenshots.plan.json`](plans/v0.7.0-gui3-full-functional-uiux-and-issue-screenshots.plan.json) on the dedicated Personal GitHub Project #7 "GUI3 UI/UX Conventions" (milestone v0.7.0, Issues #168 to #172). The request named Project #5; #5 is the plugin's "GitHub Multiagent · Goal strategy" board, so #7 is used.

### Full-monorepo functional suite (`npm run verify:functional`)
- `tools/repository/functional-suite.mjs` (also `node tools/repository/package-workflow.mjs functional [--report FILE]`) stages all 13 `packages/gui3-*` workspaces outside the checkout, links them as `node_modules/@gui3/*`, and in dependency order runs `tsc --noEmit`, each package's own build and unit tests (116 node:test cases), `gui3-lint --max-warnings 0` (6 packages, 0 warnings), `npm pack --ignore-scripts`, an offline consumer fixture that imports every ESM export and type-checks every `.d.ts` export under NodeNext, and the GOV-COV-001 replay (engineering + workbench bars, 5 deliberate faults all exit non-zero).
- `config/functional-baseline.json` keeps three upstream limitations visible and ratcheted: `@gui3/qa` fixtures target the primitives 0.1.0-alpha.1 props, `@gui3/charts` has two strict TypeScript 5.9 errors and a Babel build fallback, and the Atlas Framework demo test needs vendored tarballs that the repository does not ship.

### Actionable Title Bar and Status Bar, Live/TSX preview (`@gui3/atlas-framework/bars`, additive)
- `src/bars/`: 35 px Title Bar and 22 px Status Bar records bound to `--gui3-title-bar-height` and `--gui3-status-bar-height`, a command router with Code-OSS command ids and keybindings, WAI-ARIA toolbar rendering with one tab stop, and the `gov-cov-001-bars.mjs` gate with 4 deliberate-fault fixtures. Contract: `contracts/03-workbench-bars-contract.json`.
- The Component Atlas shell gains the bars, a command palette (Ctrl+Shift+P), and a Live/TSX preview per specimen with entities 0, 1 and 2, invalid-draft fields for NumericField, HexAddressField, ArrayField and PropertyInspector, and a details popover.
- `tests/interactive-dom-journeys.test.mjs` (`npm run verify:dom-journeys`) drives the five journeys in real Chromium and Firefox: numeric ID 0 selection, invalid-draft retention across Live and TSX, keyboard roving and arrow navigation, Escape focus return to the exact opener, and URL hash reload with Back/Forward history.

### Real two-engine UI/UX and Issue screenshots (`npm run verify:playwright-two-engine`)
- `tools/qa/run-two-engine-uiux-and-screenshots.mjs` runs headless Chromium and Firefox with every non-local request aborted, sweeps `dark-modern`, `light-modern`, `high-contrast-dark` and `high-contrast-light` at 320, 960 and 1440 CSS px over 16 components plus axe on all 50 state routes (WCAG 2.0/2.1/2.2 A and AA tags), runs the five journeys, and writes `receipts/playwright-two-engine-v0.7.0.json` and `receipts/token-contrast-v0.7.0.json` with browser versions, user agents and PNG SHA-256 digests.
- `.github/workflows/07-issue-uiux-test-and-screenshots.yml` (`issue-visual-test`) commits the PNGs to the orphan `ai-context` branch and upserts one `<!-- gh-multiagent:visual-uiux-evidence -->` scorecard per Issue through `tools/qa/publish-issue-visual-evidence.py`; `/test-uiux` and `/screenshot <component> [state]` Issue comments trigger it with the built-in `GITHUB_TOKEN`.
- Fixes found by the run: the bars sit in the page flow so they never cover a target (axe `target-size` at 320 px), and Status Bar items keep a 24 px minimum target width.

### Release and central secret hub
- `npm run verify:all` adds the three gates. `claude-cloud-autoland-release.yml` uses Node 22, installs Chromium and Firefox before `verify:all`, finds `blueprint_enforcer.py` under `.claude/skills/`, runs on `release: published`, dispatches the 07 scorecards for the release milestone, and sends `fleet-release-published` to `duongtu-codex/github-multiagent-plugin` when `FLEET_DISPATCH_PAT` is set (otherwise the hub's scheduled or manual sync picks the release up).
- `.github/gdrive-sync.json` and `tools/ops/gdrive_workspace_sync.py` map the pre-allocated `releases/v0.6.0` and `releases/v0.7.0` slots (0 `POST /files`). GUI3 holds no Drive secret; the hub's `GDRIVE_SA_JSON` patches the slots.

## v0.6.0 · Adopt github-multiagent v0.15.0, Dedicated GitHub Project & GUI3 Component Atlas 0018

Plan: [`plans/v0.6.0-gui3-multiagent-and-component-atlas.plan.json`](plans/v0.6.0-gui3-multiagent-and-component-atlas.plan.json) on the dedicated Personal GitHub Project #7 "GUI3 UI/UX Conventions" (lean-extendable, 4 views).

### Multiagent adoption (Cone A)
- github-multiagent v0.15.0 skills in `.claude/skills/` (`/solo`, `/cp`, `/ep`, `/cr`, `/cs`, `github-projects`, `cloud-ship`).
- Cloud auto-land and release, ai-context pit crew, board GC and the six Zero-Block Polyglot Sidecar workflows; `workflow_run` listens to "Repository checks".
- `.github/project-settings.schema.json` compiled from the `frontend-uiux` blueprint for Project #7.
- `.github/gdrive-sync.json` and `tools/ops/` wire the release sync to the GUI3 Drive slots only (IDs taken from the share URLs, 0 `POST /files`).
- `python3 -m tools.build` builds the five release assets twice and refuses to publish unless both builds are bit-identical.
- Root `package.json` is `0.6.0` with `npm run verify:all`.

### Component Atlas (Cones B to D, Task E) in `@gui3/atlas-framework` 0.1.0-alpha.1 (additive)
- `./specimens/workbench`: IconButton, ToggleButton, SplitButton, Combobox, Tooltip, Popover, Tabs and CommandPalette (26 states) with copyable TSX, Code-OSS geometry, Codicons, `--vscode-*` tokens, ID 0 safety and Escape focus return.
- `./specimens/engineering`: Tree, NumericField, HexAddressField, ArrayField, PropertyInspector, DataGrid, LineChart and Heatmap (24 states) on the shared-host `@gui3/containers` 0.1.0-alpha.3, with the GOV-COV-001 gate (exit 0 on the passing specimens, non-zero on the deliberate-fault fixture).
- `qa/03-preflight-harness.mjs`: offline Chromium and Firefox preflight across four themes and 320, 960 and 1440 CSS px; receipts in `receipts/`.
- `./component-atlas`: `#component=<id>&state=<id>` routing over 16 components and 50 states, reload, Back and Forward safe; `#container=` and `#case=` routes are unchanged.

### Preserved
`@gui3/containers` 0.1.0-alpha.5 (standalone) and 0.1.0-alpha.3 (shared Charts, Tree, Table and Forms host), `@gui3/echarts-offline-bridge` 5.6.1, `@gui3/atlas-framework` 0.1.0-alpha.1, `AGENTS.md` and package `AGENTS.md` files.
