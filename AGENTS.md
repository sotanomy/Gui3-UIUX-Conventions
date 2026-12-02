# Working on GUI3

Start cross-repository code discovery with `python3 scripts/rag_search.py "<query>" [--dir <top_dir>]`. This combines semantic and BM25 search. Open the returned files at their reported line numbers before doing a broad directory scan. Omit the brackets when passing a directory, for example `--dir packages/gui3-containers`. In Codex, the command uses the private GitHub search workflow when service credentials are absent. The index builds automatically and follows `main`. Use targeted local searches for unindexed changes or when the service is unavailable.

Read the package’s own AGENTS.md when present. Use the root README and config/package-catalog.json to locate the selected package, its exact version and its compatibility copies. Read its node plan in plans-specs before changing public behavior.

For decisions made after the r5 source export, consult the [Latest Standard index](latest-standard/00.-gui3-latest-standard-release-index.md), [current package specifications](latest-standard/gui3-plans-specs/) and [Control records](control/). The [Dev index](dev/00.-gui3-dev-package-and-atlas-index.md) identifies candidates and their evidence.

1. Edit the owning implementation under packages/. Keep an example or historical consumer scoped to its own directory. Change shared package code only when the intended change applies to those consumers.
2. Preserve exported subpaths, keyboard and focus behavior, theme tokens, and package-specific release decisions. For a visual change, exercise the affected state and its narrow layout. Use the package’s existing tests and fixtures.
3. Run the root checks and the relevant package build or test. Name the command, release input and environment when reporting a result. Keep documented upstream limitations visible.
4. Keep dependency caches and generated distributions out of source changes. Preserve the input hashes and license notices for fixtures that require a released binary. Check CONTRIBUTING.md for the repository release and review workflow.
