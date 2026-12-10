# Working on GUI3

Read the package’s own AGENTS.md when present. Use the root README and config/package-catalog.json to locate the selected package, its exact version and its compatibility copies. Read its node plan in plans-specs before changing public behavior.

1. Edit the owning implementation under packages/. Keep an example or historical consumer scoped to its own directory. Change shared package code only when the intended change applies to those consumers.
2. Preserve exported subpaths, keyboard and focus behavior, theme tokens, and package-specific release decisions. For a visual change, exercise the affected state and its narrow layout. Use the package’s existing tests and fixtures.
3. Run the root checks and the relevant package build or test. Name the command, release input and environment when reporting a result. Keep documented upstream limitations visible.
4. Keep dependency caches and generated distributions out of source changes. Preserve the input hashes and license notices for fixtures that require a released binary. Check CONTRIBUTING.md for the repository release and review workflow.
