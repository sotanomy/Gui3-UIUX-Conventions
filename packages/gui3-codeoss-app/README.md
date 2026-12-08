# @gui3/codeoss-app 0.1.0

GUI3 N16 Code-OSS 1.140.0 fork contribution: src/vs/workbench/contrib/gui3/ harness (view container, explorer view, EditorPane, commands) and the 95/5 core-seam diff auditor

- DAG node: `N16` (see `node.graph.json` and `@gui3/graph`)
- Workbench editor: `atlas/pane.tsx`, opened from the GUI3 workbench explorer and the Command Palette
- Tests: `node --test tests/*.test.mjs && node scripts/seam-audit.mjs`

Part of [GUI3 UI/UX Conventions](../../README.md). Install the packed tarball listed in `package-catalog-index-v0.10.0.json` or copy single items with `npx gui3 add <item> --dry-run`.
