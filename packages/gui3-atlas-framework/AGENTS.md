# C01 Atlas Framework development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns AtlasFrame chrome, ConventionAtlas and the Component Atlas specimens.

Keep `AtlasFrame` slot names and the `.g3af-*` region classes stable: the unified workbench, README screenshot gates and QA geometry checks measure them (35/48/320/280/22 px). `atlas/SpecimenPane.tsx` is the shared EditorPane body for the component packages; specimens render real `@gui3/*` exports and keep entity ID 0 selectable.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test test/*.test.mjs` from this directory, then `npm run check` at the root.
