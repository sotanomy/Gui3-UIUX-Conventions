# Track GUI3 work and review merges on GitHub

Each GUI3 iteration links a published plan on `main` to GitHub Issues, one iteration milestone, reviewed pull requests and the completed handoff files committed back to `main`. Workbench proposals start in [Ideas](../ideas/) and the [proposal form](../.github/ISSUE_TEMPLATE/proposal.yml) (`proposal` label). Active executor slots (`01`–`04`) use the [agent task form](../.github/ISSUE_TEMPLATE/agent-task.yml) (`agent-task` label). [Iteration directory](../control/iterations/) · [Planning skill](../skills/gui3-plan-and-dispatch/SKILL.md)

## Trace an assignment from `main` to merge

1. **Publish the plan before dispatch.** Merge the planning PR to `main` so `plan.md`, `prompts/SS.md` and pending `outputs/SS.md` exist at one immutable planning merge SHA. Both top-level folders (`control/iterations/NNNN`) and named follow-ups (`control/iterations/NNNN/<follow-up>`) follow the same flow.
2. **Create or reuse the milestone and one Issue per slot.** Identify the milestone by `gui3-iteration: control/iterations/<NNNN>[/<follow-up>]` in its description and each slot Issue by `Assignment key: \`<NNNN>[/<follow-up>]/<SS>\`` (plus HTML marker `<!-- gui3-slot: iteration=<NNNN> followup=<name-or-root> slot=<SS> -->`). Link the planning PR (`#N`), the planning merge SHA, the immutable `plan.md`, `prompts/SS.md` and dispatch `outputs/SS.md` blobs, and the live `main` output path. Cross-reference dependent slots with natural `#N` syntax.
3. **Link the work PR to its Issue(s).** Open a scoped slot PR (`work/<NNNN>-<SS>-<topic>`) or coordinator integration PR (`work/<NNNN>-<topic>`) using the [PR template](../.github/pull_request_template.md). Include `Closes #N` for each slot Issue completed by that PR (or `Refs #N` when partial) and attach the iteration milestone.
4. **Verify checks on the exact head commit and merge.** Confirm all required `Repository checks` jobs pass on the reviewed `headRefOid`, verify that each `outputs/SS.md` sets `**Status:** Complete.`, and merge with `gh pr merge --merge --match-head-commit <head-sha>`. Merging to `main` closes the `Closes #N` Issues automatically and triggers **Sync code search**.

### Preview or apply tracking setup

Run [`iteration-tracking.py`](../tools/repository/iteration-tracking.py) from a checkout with an authenticated `gh` after the planning PR merges. Give it the iteration directory or key. A named follow-up uses its own directory:

```sh
git fetch origin main
python3 tools/repository/iteration-tracking.py control/iterations/0022            # preview (read-only)
python3 tools/repository/iteration-tracking.py control/iterations/0022 --check    # exit 3 if anything would be created
python3 tools/repository/iteration-tracking.py control/iterations/0022 --apply    # create what is missing
python3 tools/repository/iteration-tracking.py 0021/repository-operations --json -
```

1. **Pinned slots.** The command finds the merged PR to `main` that added `plan.md` and reads the plan and `prompts/SS.md` at that PR's merge SHA (falling back to read-only GitHub commit and contents queries when a shallow checkout lacks the planning history). Use `--planning-pr N` when the plan was added outside its planning PR. Use `--planning-sha` for a revision without a PR. Slots come from the plan's `prompts/SS.md` links. Slot titles come from the `Slot SS · …` prompt headings.
2. **Exact matching.** Milestones and Issues are read from every page with `state=all`, so closed records count. Pull requests are excluded. A milestone matches only when its description contains `gui3-iteration: control/iterations/<id>` followed by a non-path character. `control/iterations/0021` therefore never matches `control/iterations/0021/repository-operations`, and `…/repository-operations` never matches `…/repository-operations-review`. An Issue matches on its full assignment key. The key can appear in the bold metadata line ``**Assignment key:** `KEY` ``, in the native Issue-form answer under `### Assignment key`, or in the marker `<!-- gui3-slot: iteration=NNNN followup=<name-or-root> slot=SS -->`.
3. **Stable IDs.** Existing records are reused. A second run, or a retry after an interrupted `--apply`, reports the same milestone and Issue numbers and creates nothing. `--apply` creates a missing milestone titled with the plan heading. It creates missing Issues with the `agent-task` label, the bold key, the marker and pinned links. It attaches the milestone to a matched Issue that has none.
4. **Conflicts stop writes.** The following cases are listed with their URLs: two Issues with the same key, an Issue that declares two different keys, a matched Issue in another milestone, two marked milestones and an unmarked milestone with the planned title. The command then exits `2`, and `--apply` writes nothing. An Issue for a slot that the plan does not link is reported as a warning.
5. **Handoff map.** Each slot lists its Issue and state. It also lists the PRs that close the Issue (`closes`) and other same-repository PRs that mention it (`refs`), each with its merge SHA, but not the planning PR. The slot output path and its `**Status:**` on `--main-ref` (default `origin/main`) complete the row.

Exit status `0` means the records are consistent. `1` means an input or `gh` call failed. `2` means conflicts were found. `3` means `--check` found records to create or update. Preview sends only GET requests and GraphQL queries. Offline tests: `python3 -m unittest discover -s tests -p test_iteration_tracking.py`.

#### Manual lookup fallback

Without the command, query `state=all` on `/milestones` and `/issues` (excluding pull requests with `select(has("pull_request") | not)`) before creating records. These `contains` filters are prefix matches. Check the root iteration against its follow-ups by hand:

```sh
iter_dir="control/iterations/0021/repository-operations"
key_prefix="0021/repository-operations"

gh api 'repos/{owner}/{repo}/milestones?state=all&per_page=100' \
  --jq ".[] | select(.description // \"\" | contains(\"gui3-iteration: $iter_dir\")) | {number, title, state, html_url}"

gh api --paginate 'repos/{owner}/{repo}/issues?state=all&per_page=100' \
  --jq ".[] | select(has(\"pull_request\") | not) | select(.body // \"\" | contains(\"Assignment key:** \`$key_prefix/\")) | {number, title, state, milestone: .milestone.number, html_url}"
```

### Iteration `0021/repository-operations` tracking records

Dispatched from [planning PR #12](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/12) at [`7ad01cef3a646a46a375f71a39a185c1edeec706`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/7ad01cef3a646a46a375f71a39a185c1edeec706) under [Milestone #1 · `Iteration 0021 · Repository operations`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/1):

| Assignment key | Issue | Immutable prompt (`7ad01ce`) | Handoff output (`main`) |
| --- | --- | --- | --- |
| `0021/repository-operations/01` | [#13 · Contributor setup and tools](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/13) | [`prompts/01.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/7ad01cef3a646a46a375f71a39a185c1edeec706/control/iterations/0021/repository-operations/prompts/01.md) | [`outputs/01.md`](../control/iterations/0021/repository-operations/outputs/01.md) |
| `0021/repository-operations/02` | [#14 · GitHub work tracking and review](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/14) | [`prompts/02.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/7ad01cef3a646a46a375f71a39a185c1edeec706/control/iterations/0021/repository-operations/prompts/02.md) | [`outputs/02.md`](../control/iterations/0021/repository-operations/outputs/02.md) |
| `0021/repository-operations/03` | [#15 · CI, releases and dependency tooling](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/15) | [`prompts/03.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/7ad01cef3a646a46a375f71a39a185c1edeec706/control/iterations/0021/repository-operations/prompts/03.md) | [`outputs/03.md`](../control/iterations/0021/repository-operations/outputs/03.md) |
| `0021/repository-operations/04` | [#16 · Agent rules, skills and searchable records](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/16) | [`prompts/04.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/7ad01cef3a646a46a375f71a39a185c1edeec706/control/iterations/0021/repository-operations/prompts/04.md) | [`outputs/04.md`](../control/iterations/0021/repository-operations/outputs/04.md) |

### Iteration `0022` tracking records

Dispatched from [planning PR #22](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/22) at [`b9fd613a9d0102972db259936d36ddd6f24179c2`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/b9fd613a9d0102972db259936d36ddd6f24179c2) under [Milestone #2 · `Iteration 0022 · Repository tooling and Control`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/2). The 0022 Issues carry the bold key and marker. `iteration-tracking.py 0022` reproduces this map:

| Assignment key | Issue | Immutable prompt (`b9fd613`) | Handoff output (`main`) |
| --- | --- | --- | --- |
| `0022/01` | [#23 · Tokens packaging across npm versions](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/23) | [`prompts/01.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/b9fd613a9d0102972db259936d36ddd6f24179c2/control/iterations/0022/prompts/01.md) | [`outputs/01.md`](../control/iterations/0022/outputs/01.md) |
| `0022/02` | [#24 · Repeatable GitHub iteration tracking](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/24) | [`prompts/02.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/b9fd613a9d0102972db259936d36ddd6f24179c2/control/iterations/0022/prompts/02.md) | [`outputs/02.md`](../control/iterations/0022/outputs/02.md) |
| `0022/03` | [#25 · Independent verification of Tokens build artifacts](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/25) | [`prompts/03.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/b9fd613a9d0102972db259936d36ddd6f24179c2/control/iterations/0022/prompts/03.md) | [`outputs/03.md`](../control/iterations/0022/outputs/03.md) |
| `0022/04` | [#26 · Zilliz indexing and hosted-search receipts](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/26) | [`prompts/04.md`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/b9fd613a9d0102972db259936d36ddd6f24179c2/control/iterations/0022/prompts/04.md) | [`outputs/04.md`](../control/iterations/0022/outputs/04.md) |

## Private Projects v2 and milestone fallback

`duongtu-codex/Gui3-UIUX-Conventions` belongs to the personal account `duongtu-codex` (`User` node `U_kgDOFLghig`, repository node `R_kgDOWElThg`) with `has_projects: true`. GraphQL reads of `repository.projectsV2` and `user.projectsV2` succeed under repository-scoped GitHub App tokens (`totalCount: 0`), whereas `createProjectV2` under a personal account requires a user token with `project` write scope (`gh auth refresh -s project`); repository-scoped GitHub App installation tokens receive `Resource not accessible by integration`.

When `project` write access is available on the maintainer's personal session, create one **private** (`public: false`) Projects v2 board (`GUI3 Work Tracking`), link it to `R_kgDOWElThg` with `linkProjectV2ToRepository`, and add each `agent-task` Issue with `addProjectV2ItemById` (which reuses existing item IDs on replay). When Project writes are unavailable, the milestone and Issue/PR links expose the exact same three states:

| Board status | Private Projects v2 (`Status` field) | Equivalent Milestone + Issue/PR state |
| --- | --- | --- |
| **Todo** | Item added with `Status = Todo` | Open `agent-task` Issue in the iteration milestone; no open work PR; `outputs/SS.md` is `Pending` on `main`. |
| **In progress** | Item updated to `Status = In progress` | Open `agent-task` Issue cross-referenced (`Closes #N` or `Refs #N`) from an active draft or open work PR. |
| **Done** | Item updated to `Status = Done` | Work PR merged to `main`, automatically closing `#N` and publishing `**Status:** Complete.` in `outputs/SS.md`. |

## PR checks, reviewed-head merges and plan restrictions

### Observed capability on this private personal repository

- **Default branch protection:** `GET /repos/duongtu-codex/Gui3-UIUX-Conventions/branches/main` reports `protected: false`.
- **Plan restriction on branch protection and rulesets:** Both `GET /repos/{owner}/{repo}/branches/main/protection` and `GET /repos/{owner}/{repo}/rulesets` return **HTTP 403**: `Upgrade to GitHub Pro or make this repository public to enable this feature.`
- **Collaborators and CODEOWNERS:** `GET /repos/{owner}/{repo}/collaborators` lists `@duongtu-codex` (`role_name: admin`, `push: true`) as the sole collaborator with write access. [`.github/CODEOWNERS`](../.github/CODEOWNERS) maps repository paths to `@duongtu-codex` and passes `GET /repos/{owner}/{repo}/codeowners/errors` with zero errors.
- **Merge methods:** Merge commits, squash and rebase are enabled (`allow_auto_merge: false`). GUI3 planning and work PRs use explicit merge commits (`--merge`) so `dispatch_sha` and merge receipts stay traceable on `main`.

### Server-enforced vs reviewed-head procedure

Because GitHub Free does not enforce branch rulesets or required status checks on a private personal-account repository, distinguish what GitHub enforces from what the reviewer checks before merging:

| Control | Enforced where | Mechanism |
| --- | --- | --- |
| Exact reviewed commit merged | **GitHub server (merge API)** | `gh pr merge <pr> --merge --match-head-commit "$head_sha"` rejects the merge on the server if `headRefOid` changed after review or check completion. |
| Read-only PR tokens and main-only secrets | **GitHub Actions runtime** | [`check.yml`](../.github/workflows/check.yml) sets `permissions: contents: read` with `persist-credentials: false`; [`sync-rag.yml`](../.github/workflows/sync-rag.yml) and [`release.yml`](../.github/workflows/release.yml) guard `github.ref == 'refs/heads/main'`. |
| CODEOWNERS syntax and write eligibility | **GitHub server (validation) / Pro ruleset (gate)** | GitHub validates `.github/CODEOWNERS` and auto-requests `@duongtu-codex` on PRs opened by other accounts; blocking merges on owner approval requires a Pro ruleset. |
| Required CI checks before merge | **Maintainer reviewed-head procedure** | Verify all `Repository checks` jobs succeeded for the exact PR run before invoking `gh pr merge --match-head-commit`. |

### Required PR checks (`Repository checks`)

Every pull request targeting `main` — including grouped GitHub Actions updates from Dependabot — must pass the four jobs in [`.github/workflows/check.yml`](../.github/workflows/check.yml):

1. `Source checks on ubuntu-latest` — root prerequisite/catalog/export checks (including `npm run doctor` once integrated), package workflow tests and clean-worktree `git diff --exit-code`.
2. `Source checks on windows-latest` — Windows parity for the root checks, package workflow tests and clean worktree.
3. `Build and pack Tokens` — `@gui3/tokens` build, check and pack consumer replay, writing `build-info.json` into `gui3-tokens-<test-merge-sha>` and publishing a step summary that links GitHub's PR test-merge SHA back to `PR head` and `Base at test merge` alongside the tarball SHA-256 and artifact digest.
4. `Release verifier and index tests` — offline release-verifier suite (`npm run verify:release:test`) and full Python test suite (`tests/`) without external service keys.

Do **not** require main-only or on-demand jobs as PR status checks: `verify` and `Attach verified files to the draft` ([`release.yml`](../.github/workflows/release.yml)) run only via `workflow_dispatch` on `main`, `sync` ([`sync-rag.yml`](../.github/workflows/sync-rag.yml)) runs only on `main`, and `GUI3 search results (…)` check runs are attached dynamically to `main` commits by hosted searches.

Run the reviewed-head merge procedure from a maintainer checkout:

```sh
pr=18
head_sha=$(gh pr view "$pr" --json headRefOid --jq .headRefOid)

# Interactive maintainer session with checks:read / repo scope:
gh pr checks "$pr"

# Equivalent Actions API check (also works when a GitHub App token has actions:read without checks:read):
# Note: on pull_request events, Actions headSha is the PR head commit while github.sha inside the job is the test merge.
run_id=$(gh run list --workflow check.yml --event pull_request --limit 20 \
  --json databaseId,headSha --jq "map(select(.headSha == \"$head_sha\"))[0].databaseId")
gh run view "$run_id" --json headSha,status,conclusion,jobs \
  --jq '{headSha, status, conclusion, jobs: [.jobs[] | {name, conclusion}]}'

# Merge only if conclusion == "success" on all four jobs and headRefOid is unchanged:
gh pr merge "$pr" --merge --match-head-commit "$head_sha"
```

### Eligible ruleset configuration (if upgraded to GitHub Pro)

If `duongtu-codex` enables GitHub Pro while keeping the repository **private**, create a branch ruleset targeting `~DEFAULT_BRANCH` (`POST /repos/{owner}/{repo}/rulesets`) requiring linear/non-force history, CODEOWNERS review and the four `Repository checks` contexts from GitHub Actions (`integration_id: 15368`). Note that GitHub prevents a PR author from approving their own PR; while `@duongtu-codex` is the sole human collaborator, either grant repository-admin bypass for owner-authored PRs or add a second reviewer account before setting `required_approving_review_count: 1`:

```json
{
  "name": "main-reviewed-checks",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "bypass_actors": [
    { "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "pull_request" }
  ],
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "require_code_owner_review": true,
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "Source checks on ubuntu-latest", "integration_id": 15368 },
          { "context": "Source checks on windows-latest", "integration_id": 15368 },
          { "context": "Build and pack Tokens", "integration_id": 15368 },
          { "context": "Release verifier and index tests", "integration_id": 15368 }
        ]
      }
    }
  ]
}
```

## Discussions, Wiki and Pages decisions

Keep `duongtu-codex/Gui3-UIUX-Conventions` **private** on its current billing plan with Discussions, Wiki and Pages **disabled**:

| GitHub surface | Current state & plan constraint | Existing GUI3 owner and surface | Decision, audience and private-access requirement |
| --- | --- | --- | --- |
| **Discussions** | `has_discussions: false`. Available to private collaborators if enabled by admin, but `@duongtu-codex` is currently the sole collaborator. | [Ideas](../ideas/) curates external workbench studies; [`proposal.yml`](../.github/ISSUE_TEMPLATE/proposal.yml) (`proposal` label) tracks actionable proposals linked to milestones and PRs. | **Keep disabled.** Actionable proposals belong in `ideas/` + Issues so `#N` references link directly to iterations and Control decisions. Only enable if multiple private repository collaborators need open-ended Q&A separate from Issues, owned by `@duongtu-codex`. |
| **Wiki** | `has_wiki: false`. Unavailable on private repositories under GitHub Free (`Upgrade to GitHub Pro or make this repository public`). | Versioned Markdown in [`README.md`](../README.md), [`CONTRIBUTING.md`](../CONTRIBUTING.md), [`docs/`](./) and [`plans-specs/`](../plans-specs/), owned by repository maintainers via reviewed PRs. | **Keep disabled.** Wiki pages live in an unreviewed side Git repository excluded from `Repository checks`, release archives and Zilliz semantic indexing. Contributors and agents read versioned guides in the main tree. |
| **Pages** | `has_pages: false` (`GET /pages` → HTTP 404). Unavailable on private GitHub Free repos; even on GitHub Pro/Team, Pages sites published from private repos are **publicly reachable** unless hosted on GitHub Enterprise Cloud with private Pages access control. | Self-contained offline Atlases (`START-HERE.html` in the r5 runtime ZIP, [`atlas/decision-r1/`](../atlas/decision-r1/), package Atlases under `packages/gui3-*/`), owned by Latest Standard and each package. | **Keep disabled.** Publishing internal GUI3 Atlases to a public Pages URL would violate private access, and Enterprise Cloud is outside the current personal plan. Reviewers and consumers open the offline Atlases directly from a checkout or verified Release archive. |
