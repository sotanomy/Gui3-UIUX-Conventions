# N00 Graph development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns the 17-node GUI3 DAG, its schemas and the link tooling.

`graph.json` and every package's `node.graph.json` must agree: run `node scripts/validate-graph.mjs --strict` after adding a package or a link. Companion packages use C01..C06 ids. `bin/gui3-link.mjs order|impact|check` answers build order and change impact.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs && node scripts/validate-graph.mjs --strict` from this directory, then `npm run check` at the root.
