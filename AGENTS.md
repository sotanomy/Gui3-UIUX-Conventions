# Working on GUI3

## Before changing the repository

1. Find the open plan for your task and read its pinned revision and slot assignment. If you are starting an implementation without a plan, write a numbered Markdown plan in `control/iterations/`, commit it on its own, push a `plan/<iteration>-<slug>` branch and open a draft PR against `main`. Verify the plan opens at its full commit SHA before making implementation edits or dispatching work. Read-only questions and searches can proceed directly. [Open planning PRs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pulls?q=is%3Apr+is%3Aopen+head%3Aplan%2F) · [Planning skill and commands](skills/gui3-plan-and-dispatch/SKILL.md)
2. Select **one to four executor slots** according to the work. One person or agent can plan and then execute a single slot. A coordinating planner owns the PR and stays outside the parallel executor count. Check active plans for occupied slots and paths. Start independent assignments together on pinned inputs, give each write target one owner, and queue dependent work until its named input is ready.
3. Work within the assigned paths. Commit and push the implementation, then record each slot's commit, check and observed result in the tracking PR. In a shared checkout, designate one Git writer. The planner integrates and verifies the combined change, records its outcome in the plan and completes the PR. [Plan template](skills/gui3-plan-and-dispatch/templates/plan.md) · [Contributor workflow](CONTRIBUTING.md)

## Find and verify source

Start cross-repository code discovery with `python3 scripts/rag_search.py "<query>" [--dir <top_dir>]`. This combines semantic and BM25 search. Open the returned files at their reported line numbers before doing a broad directory scan. Omit the brackets when passing a directory, for example `--dir packages/gui3-containers`. The index follows the last synchronized commit on `main`. For work still in a planning PR, open its pinned GitHub file or fetch its branch.

With authenticated `gh`, the CLI can use the private search workflow when local service credentials are absent. The index and search workflows both read `GEMINI_API_KEY`, `ZILLIZ_TOKEN` and `ZILLIZ_URI` from **Settings → Secrets and variables → Actions → Secrets**. Record credential names and verification results only. Use targeted local searches for unindexed changes or when the service is unavailable. [Repository Actions secrets](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/settings/secrets/actions) · [Search and credential setup](docs/code-search.md)

## Work on a package

Read the package’s own AGENTS.md when present. Use the root README and config/package-catalog.json to locate the selected package, its exact version and its compatibility copies. Read its node plan in plans-specs before changing public behavior.

For decisions made after the r5 source export, consult the [Latest Standard index](latest-standard/00.-gui3-latest-standard-release-index.md), [current package specifications](latest-standard/gui3-plans-specs/) and [Control records](control/). The [Dev index](dev/00.-gui3-dev-package-and-atlas-index.md) identifies candidates and their evidence.

1. Edit the owning implementation under packages/. Keep an example or historical consumer scoped to its own directory. Change shared package code only when the intended change applies to those consumers.
2. Preserve exported subpaths, keyboard and focus behavior, theme tokens, and package-specific release decisions. For a visual change, exercise the affected state and its narrow layout. Use the package’s existing tests and fixtures.
3. Run the root checks and the relevant package build or test. Name the command, release input and environment when reporting a result. Keep documented upstream limitations visible.
4. Keep dependency caches and generated distributions out of source changes. Preserve the input hashes and license notices for fixtures that require a released binary. Check CONTRIBUTING.md for the repository release and review workflow.
