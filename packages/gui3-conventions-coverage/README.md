# @gui3/conventions-coverage 0.1.0

GOV-COV-001 rule-to-case coverage runner and incremental diff checker for the GUI3 constitution (GUI3-LAW-001..008)

- DAG node: `C05` (see `node.graph.json` and `@gui3/graph`)
- Workbench editor: `atlas/pane.tsx`, opened from the GUI3 workbench explorer and the Command Palette
- Tests: `node --test tests/*.test.mjs && node bin/gui3-coverage.mjs check`

Part of [GUI3 UI/UX Conventions](../../README.md). Install the packed tarball listed in `package-catalog-index-v0.10.0.json` or copy single items with `npx gui3 add <item> --dry-run`.
