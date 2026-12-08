# C05 Conventions Coverage development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns the GOV-COV-001 rule-to-case runner and incremental diff checker.

Every GUI3-LAW rule in `src/rules.json` needs at least one positive case and one deliberate-fault case with a runnable command, plus owned path globs. A changed convention-bearing path that no rule owns is a HOLD: add or extend a rule instead of widening the governed filter.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs && node bin/gui3-coverage.mjs check` from this directory, then `npm run check` at the root.
