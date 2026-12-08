# @gui3/echarts-offline-bridge 5.6.1

Air-gapped offline test & preview adapter for the Apache ECharts (echarts) init/instance API (Canvas + SVG), delegating to globalThis.echarts when upstream Apache ECharts is loaded.

- DAG node: `C02` (see `node.graph.json` and `@gui3/graph`)
- Workbench editor: `atlas/pane.tsx`, opened from the GUI3 workbench explorer and the Command Palette
- Tests: `node --input-type=module -e "import('@gui3/echarts-offline-bridge')"`

Part of [GUI3 UI/UX Conventions](../../README.md). Install the packed tarball listed in `package-catalog-index-v0.10.0.json` or copy single items with `npx gui3 add <item> --dry-run`.
