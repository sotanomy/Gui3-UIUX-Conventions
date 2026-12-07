# Changelog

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
