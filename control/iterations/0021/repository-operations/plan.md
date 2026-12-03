# Iteration 0021 · Repository operations

Give a new contributor one verified way from checkout to first build, and give four agents a traceable route from an assignment on `main` through a reviewed PR to a tested handoff. Keep the four Drive collections discoverable as Latest Standard, Dev, Ideas and Control. [Repository map](../../../../README.md) · [Drive inventory](../../../../docs/drive-migration.md)

**Status.** Planned for four executors. This planning amendment covers the repository operations follow-up requested for iteration 0021. The first four slots completed the retrieval project at `1f64ba7`. Their plan, prompts, outputs and verification are available at their original paths. The coordinator publishes the follow-up records now. Implementation and changes to GitHub settings belong to the subsequent work PRs. [Retrieval delivery](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/11) · [Starting tree](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/tree/1f64ba7c9a6aceac2eb76b481ca03792f44500c9)

## GitHub capabilities at the starting revision

| Surface | Observed on 3 December 2026 | Work in this plan |
| --- | --- | --- |
| Local development and Codespaces | Root npm checks run offline. The editor workspace exposes four tasks. The tree has no dev container or single prerequisite check. | Slot 01 gives a local checkout and a Codespaces checkout the same starting commands. |
| Issues, milestones and Projects | Issues is enabled with a GUI3 proposal form. The issues and open milestone lists were empty. GitHub reported zero Projects v2 linked to this repository. | Slot 02 connects the four real assignments to Issues, a milestone, linked PRs and a private Project when available. [Issues](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues) · [Projects](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/projects) |
| PRs, Checks and merge rules | The PR template already asks for plan and verification links. GitHub reported `main.protected=false`. Its rulesets API returned HTTP 403 with a GitHub Pro requirement for this private repository. | Slot 02 maps the current checks to a reviewed-head merge procedure. It records which rules GitHub can enforce under the current plan. [Branches](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/branches) |
| Actions, builds and repository security | Four active workflows check source on Linux and Windows, build and pack Tokens, verify releases, sync the index and run hosted search. The Tokens artifact includes a checksum. No Dependabot configuration is tracked. | Slot 03 improves build evidence and Actions dependency maintenance. It checks availability of dependency review, code scanning, secret scanning and attestations for this private repository. [Workflows](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions) |
| Releases, Packages and environments | Published r5 has four named downloads. The Drive import is a separate prerelease. GitHub returned zero repository environments. | Slot 03 connects commit, build artifact, frozen selection, release verification and release notes. It evaluates a private package registry and protected release environments against an actual consumer or promotion need. [r5 release](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/repo-2026-12-01-r5) |
| Knowledge and publishing | The repository is private. Discussions, Wiki and Pages are disabled. Versioned guidance, Ideas and offline Atlases already have audiences and owners. | Slot 02 records when Discussions, Wiki or Pages would serve a distinct audience and whether private access is available. Slot 04 makes the versioned agent entry points agree. |
| Semantic search | A push to `main` triggers Gemini and Zilliz. The current status matcher recognizes `NNNN/outputs/SS.md`. A nested follow-up can already be searched by directory and kind. | Slot 04 extends pending and completed status selection to named follow-ups and tests old and new records together. [Search guide](../../../../docs/code-search.md) |

## Four parallel assignments

| Slot | Start from the pinned tree | Owned result and observable acceptance | Records |
| --- | --- | --- | --- |
| 01 · Contributor setup and tools | Run the existing offline commands from a clean checkout and inspect the editor tasks and Python launcher. | A contributor runs one prerequisite check, locates the owning collection and builds Tokens. Linux and Windows checks distinguish the base tools from optional hosted search. | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · GitHub work tracking and review | Read the actual Issues, Projects, branch and workflow state using authenticated `gh`. | A maintainer can trace each of four Issues through the milestone, reviewed PR, Git assignment and handoff. Replaying setup reuses the same GitHub items. The guide identifies which merge rules are enforced. | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · CI, release and dependency tooling | Inspect a successful main CI run, its Tokens artifact and the four published r5 assets. | A reviewer can verify a per-commit build digest and trace a registered release to Control and its verification report. PRs run without service keys and proposed dependency updates use those checks. | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · Agent rules, skills and search | Trace the Codex, Claude, Gemini and Copilot entry points. Compare current record tests and status matching with this follow-up folder. | A fresh agent finds its pinned assignment and output. The validator rejects missing or overlapping assignments, and search distinguishes pending from completed results for both iteration layouts. | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

## Dispatch, integration and evidence

1. The coordinator owns the planning PR, the iteration index and both plan files. Publish this folder through `plan/0021-repository-operations`. Verify this plan, four prompts and four pending outputs at its merge SHA. For this follow-up set `iter_dir=control/iterations/0021/repository-operations`.
2. At execution, give each of slots 01–04 the planning merge SHA and the immutable links to its plan, prompt and output. All four first actions can start together. The prompt lists each writer's paths. In a shared checkout the coordinator alone stages, commits and pushes. Use `work/0021-repository-operations` or scoped slot PRs. [Planning skill](../../../../skills/gui3-plan-and-dispatch/SKILL.md)
3. Slot 01 hands the tested setup command to slot 03 for CI. Slot 02 can inspect existing checks immediately and uses slot 03's final check names before publishing merge guidance. Slot 04 can test with filed records and adds the tracking example after slot 02 supplies an Issue URL. Each executor replaces its own pending output with verified results, commit or PR, and any remaining owner.
4. The coordinator runs the root package, release and Python suites, reviews all four diffs and closes the tracked work against the outputs merged to `main`. Verify the main-only Zilliz checkpoint, one hosted query for the follow-up and the published r5 digests. Link the build, search and release receipts in the work PR. The existing workflows read `ZILLIZ_URI`, `ZILLIZ_TOKEN` and `GEMINI_API_KEY` from repository Actions secrets.

To find these assignments as soon as the planning merge is indexed, search the follow-up directory. Its four pending files can be retrieved with the currently supported options below. Slot 04 owns the narrower status filter.

```sh
python3 scripts/rag_search.py "repository operations executor assignment" \
  --dir control/iterations/0021/repository-operations/outputs --kind output --status all -k 4
```
