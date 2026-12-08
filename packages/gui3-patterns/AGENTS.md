# N12 Patterns development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..008) first. This package owns the eight canonical workbench patterns.

Every pattern is token-only CSS and a numeric-ID model (ID 0 is valid). After any `src/` edit refresh the registry recipe digests with `node scripts/check-manifest.mjs --write`, or `verify:functional` fails. Keep the 735/530/320 pane breakpoints from `FilterBarLayout`.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs` from this directory, then `npm run check` at the root.
