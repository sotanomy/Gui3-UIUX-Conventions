# Working on GUI3

## Starting from a Project board

Open the named Project view or Issue and stay within its repository, milestone and authorized scope. For the workflow tooling board, use the planning skill’s identical worker prompt and next-action command. Keep one session ID, recover the existing plan or work branch, and rescan after each handoff. Wait for active CI or prerequisites when they are the next event. Finish on verified milestone completion or report the exact external blocker. A request limited to planning ends with its published planning deliverable. [Board worker prompt and commands](tools/workflows/skills/gui3-plan-and-dispatch/SKILL.md#start-from-a-project-board)

## Before changing the repository

1. Start from the directory named in your assignment. It is `archive/control/iterations/NNNN/` for a numbered plan or `archive/control/iterations/NNNN/<follow-up>/` for a named follow-up. Open its `plan.md`, `prompts/SS.md` and `outputs/SS.md` at the planning merge SHA, then read the latest output on `main`. The planning skill walks through a real Issue and the record verification command. [Open a pinned assignment](tools/workflows/skills/gui3-plan-and-dispatch/SKILL.md#open-a-pinned-assignment) · [Iteration directory](archive/control/iterations/)
2. For new work, commit the plan alone first. Select **one to four executor slots** (01–04), add a runnable prompt and pending output for each, and merge the planning PR to `main` before dispatch. A solo agent can plan and then execute one slot. The coordinating planner stays outside the parallel executor count. Check active plans for occupied slots and paths. Start independent slots together on pinned inputs, give each path one writer, and queue dependent work until its named input is ready. Publish revised assignments on `main` before handing them out. Read-only questions and searches can proceed directly.
3. Work within your assigned paths. Write the actual outcome, delivered files, verification and remaining work into your slot's output. Merge the completed output with its implementation through a work PR against `main`. A separate slot PR can publish an independently verified result earlier. In a shared checkout designate one Git writer. The planner verifies the merged records and links the resulting PRs from the plan. [Plan template](tools/workflows/skills/gui3-plan-and-dispatch/templates/plan.md) · [Contributor workflow](CONTRIBUTING.md)

## Find and verify source

Start cross-repository code discovery with `PYTHONPATH=. python3 tools/rag/rag_search.py "<query>"`. Use `--dir` for a directory at any depth. To find verified slot handoffs, try `--kind output --status complete --min-iteration 19`. Several quoted queries share a single hosted run. Check the reported index revision before opening a line range. If a hit is marked stale, read it at its indexed commit or use `--local-delta` for matching lines in changed local files. Each merge to `main` triggers a sync.

With authenticated `gh`, the CLI can use the private search workflow when local service credentials are absent. The index and search workflows both read `GEMINI_API_KEY`, `ZILLIZ_TOKEN` and `ZILLIZ_URI` from **Settings → Secrets and variables → Actions → Secrets**. Record credential names and verification results only. Use targeted local searches for unindexed changes or when the service is unavailable. [Repository Actions secrets](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/settings/secrets/actions) · [Search and credential setup](docs/code-search.md)

For a GUI3 UI rule, a token value, a review of a page or a starting example page, run `npm run -s conventions -- find|rule|ask|suggest|example|tokens`. It answers from the standards, checklist, laws and tokens with `path:line` sources. To review an HTML file, a page URL or a screenshot and get a verdict with the fixes to make first, run `npm run -s ui-review -- <target> [--render]`. [Conventions skill](.claude/skills/gui3-conventions/SKILL.md) · [UI review skill](.claude/skills/gui3-ui-review/SKILL.md) · [Glean agent](tools/glean/README.md) · [Claude Code, Cursor and Copilot plugin](tools/plugins/gui3/README.md) (regenerate with `npm run -s conventions -- plugins --write` after a rule changes)

## Work on a package

Read the package’s own AGENTS.md when present. Use the root README and config/package-catalog.json to locate the selected package, its exact version and its compatibility copies. Read its node plan in docs/specs before changing public behavior.

For decisions made after the r5 source export, consult the [Latest Standard index](archive/latest-standard/00.-gui3-latest-standard-release-index.md), [current package specifications](archive/latest-standard/gui3-docs/specs/) and [Control records](archive/control/). The [Dev index](archive/dev/00.-gui3-dev-package-and-atlas-index.md) identifies candidates and their evidence.

1. Edit the owning implementation under packages/. Keep an example or historical consumer scoped to its own directory. Change shared package code only when the intended change applies to those consumers.
2. Preserve exported subpaths, keyboard and focus behavior, theme tokens, and package-specific release decisions. For a visual change, exercise the affected state and its narrow layout. Use the package’s existing tests and fixtures.
3. Run the root checks and the relevant package build or test. Name the command, release input and environment when reporting a result. Keep documented upstream limitations visible.
4. Keep dependency caches and generated distributions out of source changes. Preserve the input hashes and license notices for fixtures that require a released binary. Check CONTRIBUTING.md for the repository release and review workflow.

## Constitution

Every change follows the ten laws in [.agent/CONSTITUTION.md](.agent/CONSTITUTION.md): one workbench shell with no breakout pages (LAW-001), the uniform 23-package blueprint with packed tarball digests (LAW-002), `@gui3/icons` as the single icon authority (LAW-003), tokens and geometry only (LAW-004), ID 0 and focus return (LAW-005), 48-profile visual and accessibility proof (LAW-006), coverage with deliberate faults (LAW-007), fork isolation with PATCH-only Drive sync (LAW-008), the sovereign `@gui3/*` namespace with no `codeoss`/`vscode` names (LAW-009) and the 38-route sub-path Pages crawler (LAW-010). Run `npm run verify:laws` and `npm run verify:negative` before submitting; `npm run verify:all` runs both.
