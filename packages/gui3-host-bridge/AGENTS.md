# N15 Code-OSS Bridge development

Read the root [AGENTS.md](../../AGENTS.md) and the [GUI3 constitution](../../.agent/CONSTITUTION.md) (GUI3-LAW-001..010) first. This package owns the React-in-Code-OSS host seam: `mountReactRoot(): IDisposable`, service hooks, keybinding firewall and pane adapters.

Only this package may import Code-OSS service shapes; panes reach the host through `useService`/`useCommandService`/`useThemeService`/`useStorageService`. Every mount returns an IDisposable that unmounts the root and removes listeners. Width classes follow the 735/530/320 breakpoints.

The package follows the uniform blueprint: `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `registry/` where it has entries, `atlas/pane.tsx` (its EditorPane in the unified workbench), this file and `README.md`. Verify with `node --test tests/*.test.mjs` from this directory, then `npm run check` at the root.
