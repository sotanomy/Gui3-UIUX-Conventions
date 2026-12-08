# N02 Icons development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..008) first. This package owns the single icon authority: 1,300 glyphs, the custom-icons font kit and React components.

GUI3-LAW-003: this is the only package that may ship an icon font (`fonts/`). Other packages derive vectors from `@gui3/icons/svg` and metadata from `@gui3/icons/meta`. `ICON_ID.ADD === 0`: never test an icon ID for truthiness. Regenerate `registry/icons.registry.json` with `node scripts/write-registry.mjs` after catalog changes.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs && node scripts/write-registry.mjs --check` from this directory, then `npm run check` at the root.
