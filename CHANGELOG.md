# Changelog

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
