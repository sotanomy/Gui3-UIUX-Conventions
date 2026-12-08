# N16 Code-OSS App development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns the `src/vs/workbench/contrib/gui3/` contribution and the 95/5 fork seam audit.

GUI3-LAW-008: at least 95% of the fork diff lives in `src/vs/workbench/contrib/gui3/`; only the files in `fork/core-seams.json` may change in Code-OSS core. Run `node scripts/seam-audit.mjs` before changing the contribution or the core patch.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs && node scripts/seam-audit.mjs` from this directory, then `npm run check` at the root.
