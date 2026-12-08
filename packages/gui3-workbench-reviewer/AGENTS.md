# C04 Workbench Reviewer development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns the 0.4.3 gold-standard geometry, contrast, token and guide review suite as a mountable EditorPane.

`evaluateContrast()` must report 256 pairs (64 per mode) with 0 below minimum; geometry rows mirror the N01 contract. Data under `src/data/` is the offline 0.4.3 export: update it as a whole, never by hand-editing single values.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs` from this directory, then `npm run check` at the root.
