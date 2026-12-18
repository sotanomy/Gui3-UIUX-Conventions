# GUI3 Constitution (v0.10.1)

These ten laws bind every human and agent change to this repository. Each law names the gate that enforces it in CI.
`packages/gui3-conventions-coverage/src/rules.json` maps every law to at least one positive case and one deliberate-fault
case (GOV-COV-001), and `npm run verify:negative` proves the gates still catch the faults. A change that cannot satisfy a
law is a HOLD: stop and record it in the slot output instead of weakening the gate.

## GUI3-LAW-001 · One Code-OSS workbench shell

GUI3 has exactly one shell: the React 19 workbench in `packages/gui3-gallery/workbench/`, built from
`@gui3/atlas-framework` `AtlasFrame`, the `@gui3/containers` N07 two-level activity bar, the `@gui3/tree` explorer,
`@gui3/icons` glyphs and `@gui3/host-bridge` editor hosting, inherited from sotanomy/vscode-rich 1.152.0. Every GitHub Pages route
(`/`, `/icons-atlas/`, `/patterns-atlas/`, `/workbench-reviewer/`, `/component-atlas/`, `/containers/`, `/forms-atlas/`,
`/table-atlas/`, `/charts-atlas/`, `/tree-atlas/`, `/primitives-atlas/`, `/tokens-atlas/`, `/qa-conformance/`,
`/standards/`) mounts `.gui3-root.g3af-frame` and only preselects an editor tab and explorer node. No breakout pages,
card grids, `max-width: 960px` wrappers or `<iframe>` workbench-inside-workbench nesting.
Gate: `npm run build:pages` (breakout audit) and `npm run test:pages`.

## GUI3-LAW-002 · Uniform 23-package blueprint

`packages/` holds the 17 DAG nodes N00..N16 and the companions C01..C06. Every package has `package.json`,
`node.graph.json`, `tsconfig.json`, `src/`, `atlas/pane.tsx` (its workbench EditorPane), `AGENTS.md`, `README.md` and,
where it has entries, `registry/<slug>.registry.json`; build output goes to the gitignored `dist/`. The graph validates
strictly and every package has a reproducible packed `.tgz` whose SHA-256 is in the release catalog index (no `null`).
Gate: `node packages/gui3-graph/scripts/validate-graph.mjs --strict`, `npm run check`, `npm run pack:packages -- --check`.

## GUI3-LAW-003 · Single icon authority

`@gui3/icons` (N02, 6.5.2) is the only icon source: 1,300 glyphs, one `custom-icons.woff2`/`.ttf`/`.css` font kit in
`packages/gui3-icons/fonts/`, `Gui3Icon`/`Icon`, the u32 `ICON_ID` table and SVG paths. No other package copies the font
or defines CSS pseudo-icons (`i.ic-*`). Gate: `gui3-govern run` (layers 2 and 3).

## GUI3-LAW-004 · Token and geometry purity

Governed surfaces (`packages/*/atlas/pane.tsx`, `packages/gui3-gallery/workbench/`, `atlases/site/`) use `--gui3-*` token roles
only: no raw hex, `rgb()` or `hsl()` colours, and no raw `<button>`/`<input>` (use `@gui3/primitives`). Geometry tokens
stay at the contract: rows 22px, table rows 32px, controls 28px, toolbars 40px, glyph targets 24px, activity bar 48px
(36px compact), side bar 320px, auxiliary bar 280px, title bar and tabs 35px (22px compact), status bar 22px; pane
breakpoints 735/530/320px. Gate: `gui3-govern run` (layers 1 to 3).

## GUI3-LAW-005 · ID 0 and focus return

Entity, icon, register and tree IDs are numbers and 0 is a real ID: never test an ID for truthiness (`!id`, `id ? …`,
`id || null`). Every overlay, palette and narrow-width side bar returns focus to its opener on Escape.
Gate: `gui3-govern run` (layer 3) and `npm run verify:workbench`.

## GUI3-LAW-006 · Visual and accessibility proof

The unified workbench passes Playwright in Chromium and Firefox across the 48 profiles (4 themes × 2 densities ×
48/36px activity bar × 35/22px/wrapped tabs) with 0 axe violations, the 256-pair registry contrast gate and a
visual-regression budget below 0.1% down to 320px. README screenshots come from the same workbench in GitHub Light
Default and One Dark Pro, including the Icons Atlas, Table + Charts and Workbench Reviewer editors.
Gate: `npm run verify:workbench`, `npm run verify:readme-screenshots`.

## GUI3-LAW-007 · Coverage and deliberate faults

GOV-COV-001: every rule owns path globs, a positive case and a deliberate-fault case; an unmapped convention change is a
HOLD. `npm run verify:negative` must catch a raw hex colour, a raw button, an ID 0 drop, a package without
`node.graph.json` and a breakout HTML page without `.g3af-frame`.
Gate: `node packages/gui3-conventions-coverage/bin/gui3-coverage.mjs check`, `npm run verify:negative`.

## GUI3-LAW-008 · Fork isolation and Drive PATCH-only sync

The Code-OSS fork keeps at least 95% of its diff in `src/vs/workbench/contrib/gui3/`; only the files listed in
`packages/gui3-workbench/fork/core-seams.json` may change in core. Releases mirror to Google Drive by updating the
existing `releases/latest` slot files in place (PATCH, zero POST/create calls) through the hub workflow
`fleet-control-and-drive-sync.yml`, and the Live Wave Ledger and Reconciliation Sheet are updated for each release.
Gate: `node packages/gui3-workbench/scripts/seam-audit.mjs`, `node tools/governance/check-laws.mjs --law 8`.

## GUI3-LAW-009 · Sovereign `@gui3/*` namespace

Package names, package directory slugs, governed file names, `graph.json` keys, nodes and groups, `config/package-catalog.json`
and everything under `atlases/site/` use GUI3 names only: zero `/(codeoss|vscode)/i` matches. N15 and N16 are `@gui3/host-bridge`
and `@gui3/workbench`; the product icon theme is `@gui3/product-icons`. Upstream attribution lives only in
`THIRD-PARTY-NOTICES.md` and `sbom/*.spdx.json`. Package and directory names stay under `@gui3/*` (no `codeoss` identifiers), while built Atlases and Pages preserve
genuine core `--vscode-*` UI/UX CSS tokens and `vscode-rich` native workbench chrome hosting React 19 inside-pages. Vendored upstream atlas source kits listed in `tools/governance/sovereign-names.mjs` keep their internal
file names and are never deployed as-is.
Gate: `node tools/governance/check-laws.mjs --law 9`, `npm run build:pages`, `npm run verify:negative -- --fault leaked-namespace`.

## GUI3-LAW-010 · Full-tree Pages: 38 routes, one workbench, sub-path safe

The site is served from `https://<owner>.github.io/Gui3-UIUX-Conventions/`, so every asset URL is relative (never
`/tokens.css` or `/pkg-src/`). All 38 canonical URLs (root, 15 domain sub-directories and the 22 legacy `.html` leaves)
return HTTP 200 and boot the single workbench: prose pages open in `Gui3DocEditorPane` (token-styled, outline TOC in the
280px Inspector), standalone atlases and reviewer apps in `Gui3SpecimenEditorPane` (a shadow root inside the editor, no
iframe), raw JSON receipts stay served and open in `Gui3ReceiptEditorPane`. The rendered DOM has no `ul.cards`, no
iframe, no private `github.com/<owner>/Gui3-UIUX-Conventions/blob|tree/` link and no `codeoss`/`vscode` spelling, and the
`custom-icons` face is loaded. `history.pushState` and `localStorage` key `gui3.workbench.uiState.v1` keep open tabs,
theme, density, activity bar size, tab mode and side bars across routes.
Gate: `npm run verify:pages-full-tree` (Chromium and Firefox, axe WCAG 2.1 A/AA, 320px), `npm run verify:negative -- --fault private-link`
and `-- --fault root-absolute-asset`.
