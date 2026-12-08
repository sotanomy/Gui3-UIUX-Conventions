# N14 Gallery development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns the federated registry, `npx gui3 add`, the MCP server, `llms-full.txt`, the Figma DTCG export and the single unified workbench.

GUI3-LAW-001: `workbench/` is the only shell. Every package contributes `atlas/pane.tsx`; add new packages to `workbench/routes.mjs` and `workbench/panes.ts`. Regenerate `registry/index.registry.json`, `llms-full.txt` and `tokens.figma.dtcg.json` with `node scripts/build-registry.mjs` after any package or README change.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs && node scripts/build-registry.mjs --check` from this directory, then `npm run check` at the root.
