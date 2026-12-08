# C02 ECharts Offline Bridge development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns air-gapped Apache ECharts 5.6.1 runtime (canvas and SVG).

This is a vendored runtime: never fetch from a CDN and keep the `init/getInstanceByDom/use` surface that `@gui3/charts` and the browser bundles alias `echarts` to. `src/index.js` re-exports the root module for the uniform package blueprint.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --input-type=module -e "import('@gui3/echarts-offline-bridge')"` from this directory, then `npm run check` at the root.
