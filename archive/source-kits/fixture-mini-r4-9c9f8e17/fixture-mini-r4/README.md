# GUI3 Iteration 0007 · Miniature Valid Fixture (`fixture-mini-r4.zip`)

Self-contained offline fixture sharing exact v1 schemas (`gui3.release-selection.v1` and `gui3.drive-inventory.v1`) with `selection-r4.json` and `drive-inventory-2026-11-30.json`.

## Included Files
- `selection-mini.json`: 2 selected npm packages (`@gui3/charts@0.1.0` mature pin + `@gui3/echarts-offline-bridge@5.6.1` nested under Charts on Drive, separate `packages/gui3-echarts-offline-bridge/` in ZIP & Git), `@gui3/containers@0.1.0-alpha.3` compatibility input, UI Container local HTML + source vs optional external static export, and `@gui3/patterns@0.1.0-alpha.1` on HOLD.
- `drive-inventory-mini-2026-11-30.json`: Read-only Drive snapshot with `mini-releases-folder` (4 files) and `mini-folder-bridge` nested once under `mini-folder-charts`.
- `releases/GUI3-Mini-Working-Release-2026-11-30-r4.zip`: Valid 11-member runtime ZIP (9 manifest entries + `release-manifest.json` + 10-entry `SHA256SUMS.txt`).
- `releases/GUI3-Mini-Repository-2026-11-30-r4.zip` & `.bundle`: Valid Git archive and cloneable bundle on `main` (`a11fa93ab1203c607592a47c70a6ea21f0911b6f`, tree `685fe683948400a0717d352126baeb382b5a6a39`).
- `releases/GUI3-Mini-2026-11-30-r4.sha256`: External 3-entry SHA-256 receipt.
