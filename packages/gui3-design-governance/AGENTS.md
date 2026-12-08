# C06 Design Governance development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns the six-layer governance verifier, 48-profile matrix and suppression-debt gate.

Rules in `src/rules.js` are pure `(path, text) -> findings` functions shared by `gui3-govern run` and `npm run verify:negative`; a rule change needs a matching deliberate-fault fixture. Suppressions need an exception in `policy/debt.json`.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs && node bin/gui3-govern.mjs run` from this directory, then `npm run check` at the root.
