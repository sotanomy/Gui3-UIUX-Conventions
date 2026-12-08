# C03 VS Code product icons development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..008) first. This package owns the Code-OSS product icon theme and `contributes.icons` for the GUI3 glyph set.

The font comes from `@gui3/icons` at build time (`npm run build` copies it into `dist/`); never commit a second copy. Keep icon ids in `vscode-product-icon-theme.json` aligned with the N02 catalog slugs.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `npm test` from this directory, then `npm run check` at the root.
