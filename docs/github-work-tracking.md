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

## Private Project and agent reports

The private **GUI3 Work Tracking** Project #3 belongs to `duongtu-codex` and is linked to this repository. Its built-in **Repository** field shows where each Issue or PR lives. Opening the item leads to its comments, milestone and evidence. The Wave 2 manifest binds its queue to this Project by owner and number. [Private Project](https://github.com/users/duongtu-codex/projects/3) · [Wave 2 planning record](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/6c550f696d8da9a42130e00355877d0a01feb500/control/iterations/0024/plan.md)

| Native view | Use |
| --- | --- |
| [All-wave board · view 1](https://github.com/users/duongtu-codex/projects/3/views/1) | Follow cards across waves. Select the wave’s own view before reporting its totals. |
| [Agent assignments · view 2](https://github.com/users/duongtu-codex/projects/3/views/2) | Find the numbered slot Issues and record a cross-card handoff or a blocker that needs another session. |
| [Pull request reviews · view 3](https://github.com/users/duongtu-codex/projects/3/views/3) | Open the work PR and review its exact head. |
| [Milestones · view 4](https://github.com/users/duongtu-codex/projects/3/views/4) | Inspect the repository milestone on each Issue or PR. |
| [Wave 1 archive · view 5](https://github.com/users/duongtu-codex/projects/3/views/5) | Revisit the twelve first-wave card Issues and their merged evidence. |
| [Wave 2 task pool · view 6](https://github.com/users/duongtu-codex/projects/3/views/6) | Follow the fourteen observation and comparison Issues. Each item opens the task’s discussion, dependencies and evidence. |
| [Waiting on dependencies · view 7](https://github.com/users/duongtu-codex/projects/3/views/7) | Open a waiting task and follow its native **Blocked by** links to the prerequisite Issues. |

### Read a card and report progress

| Detailed queue state | Native Status | What the card Issue should lead to |
| --- | --- | --- |
| Blocked | Todo | The `pool-blocked` label, the **Blocked by** list and outstanding prerequisites. |
| Ready | Todo | The pinned upstream source, scope and evidence directory. |
| Doing | In Progress | One worker’s successful claim and current work. |
| Review | In Progress | The submitted PR and its designated peer. |
| Accepted | Done | The peer’s acceptance, the merged PR and the evidence in the canonical directory. |

Start with the next eligible task. An observation can be pulled independently. A comparison waits for all its named prerequisite Issues to reach Accepted in the queue. Each worker can progress as tasks become eligible. If a pull finds no work, check the slot’s incoming reviews and report the specific blocking Issues. [Worker commands and review assignments](../skills/gui3-plan-and-dispatch/SKILL.md#work-from-a-shared-research-pool)

The queue receipt distinguishes Doing from Review. The conditional write with the previous queue-file SHA assigns the task. Use separate branches per task and post observations, source questions and blockers on the actual Issue. A review comment on the PR names the reviewer, reviewed head and findings. If the designated peer is unavailable, an independent worker or the coordinator can cover the review. The acceptance records both reviewers’ roles. Workers 01–04 also summarize their returns on their numbered slot Issues. Workers 05–08 use their task Issues for returns.

After a claim, `card_issue` is the Issue number from the receipt. For example, Wave 2’s `code-oss/activity-bar` observations belong on #76. Set `receipt_url` to the queue permalink and `observation` to a real finding or a question for another worker. This adds a human comment alongside the machine receipt. [Activity Bar Issue](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/76)

```sh
gh issue comment "$card_issue" --body-file - <<EOF
Slot $slot working on $key.
$observation
Queue receipt $receipt_url
EOF
```

The pool command reconciles the `pool-blocked` label, the machine comment on the card Issue and its native Project Status. A release restores Todo. When the last prerequisite is accepted, the comparison moves from Blocked to Ready and loses the `pool-blocked` label. If a mirror update fails after the queue write, run `python3 skills/gui3-plan-and-dispatch/pool.py control/iterations/0024 sync "$key"`, then check the Issue and its Project item. If closing an accepted Issue failed, repeat `accept` with the original peer slot and PR number.

### Verify a wave’s status

Wave 1 closed with **12/12 accepted across nine apps**. Its immutable queue and curator output give the final count. [Wave 1 queue at closeout](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/9309e7062d3e1efa77c64c93a252c1e0b67daf2a/control/iterations/0023/board.md) · [Wave 1 output](../control/iterations/0023/outputs/01.md)

Wave 2 research milestone #6 has fourteen task Issues. Twelve are observations, #76–87. The two comparison Issues list their native **Blocked by** relationships. When both observations in a row reach Accepted, the comparison becomes eligible on the next pull.

| Comparison | Prerequisite observations |
| --- | --- |
| [#88 · Selection and query inspectors](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/88) | [#84 · OpenReel clip selection inspector](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/84) and [#87 · Grafana Explore query inspector](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/87) |
| [#89 · Detached and docked tool hosts](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/89) | [#80 · SoundCraft separate Mix window](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/80) and [#83 · GridCraft worksheet task pane](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/83) |

The four slot Issues, #72–75, belong to coordination milestone #5. Run `python3 skills/gui3-plan-and-dispatch/pool.py control/iterations/0024 status` at the published tool revision for current counts. Link an immutable queue receipt in each Project status update. Report observations accepted out of twelve, comparisons accepted out of two, incoming reviews and unmet dependencies with their owners. [Research milestone #6](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/6) · [Coordination milestone #5](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/5) · [Wave 2 queue](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/queue/0024-containers/control/iterations/0024/board.md)

For an addition during the wave, publish the new Issues and prerequisite links, then extend the queue at the newer manifest SHA. Report the added scope with that revision and retain the earlier receipt for counts already published. [Pool extension command](../skills/gui3-plan-and-dispatch/SKILL.md#work-from-a-shared-research-pool)

During iteration 0021, the repository integration could read Issues but GitHub rejected creation of a personal Project with `Resource not accessible by integration`. Milestone #1 and the four slot Issues preserve that historical handoff. The maintainer subsequently linked private Project #3. Personal Project item and field writes use a credential with access to that Project. A maintainer can add an existing Issue or PR from its **Projects** field or with the command below. GitHub reuses an existing Project item on a repeat. [0021 access result](../control/iterations/0021/repository-operations/outputs/02.md) · [Worked card Issue #36](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/36)

```sh
gh project item-add 3 --owner duongtu-codex \
  --url https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/36
```

## PR checks, reviewed-head merges and plan restrictions

### Observed capability on this private personal repository

- **Default branch protection:** `GET /repos/duongtu-codex/Gui3-UIUX-Conventions/branches/main` reports `protected: false`.
- **Rulesets on the current plan.** In iteration 0021 the private repository’s rulesets endpoint returned HTTP 403 with a GitHub Pro upgrade requirement. After the owner upgraded to Pro, the endpoint returned an empty list and the branch API still reported `protected: false`. Project access and branch protection are separate settings. Recheck the active rules before relying on a server-enforced gate. [Iteration 0021 capability check](../control/iterations/0021/repository-operations/outputs/02.md)
- **Merge queue.** GitHub’s native merge queue is available for organization-owned public repositories and for organization-owned private repositories on GitHub Enterprise Cloud. This personal Pro repository uses sequential maintainer merges. Check each PR’s exact head and pass it to `gh pr merge --merge --match-head-commit`. [GitHub merge queue availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)
- **Collaborators and CODEOWNERS:** `GET /repos/{owner}/{repo}/collaborators` lists `@duongtu-codex` (`role_name: admin`, `push: true`) as the sole collaborator with write access. [`.github/CODEOWNERS`](../.github/CODEOWNERS) maps repository paths to `@duongtu-codex` and passes `GET /repos/{owner}/{repo}/codeowners/errors` with zero errors.
- **Merge methods:** Merge commits, squash and rebase are enabled (`allow_auto_merge: false`). GUI3 planning and work PRs use explicit merge commits (`--merge`) so `dispatch_sha` and merge receipts stay traceable on `main`.

### Server-enforced vs reviewed-head procedure

The following table records the checks in use while the default branch has no active ruleset.

| Control | Enforced where | Mechanism |
| --- | --- | --- |
| Exact reviewed commit merged | **GitHub server (merge API)** | `gh pr merge <pr> --merge --match-head-commit "$head_sha"` rejects the merge on the server if `headRefOid` changed after review or check completion. |
| Read-only PR tokens and main-only secrets | **GitHub Actions runtime** | [`check.yml`](../.github/workflows/check.yml) sets `permissions: contents: read` with `persist-credentials: false`; [`sync-rag.yml`](../.github/workflows/sync-rag.yml) and [`release.yml`](../.github/workflows/release.yml) guard `github.ref == 'refs/heads/main'`. |
| CODEOWNERS syntax and write eligibility | **GitHub server (validation) / Pro ruleset (gate)** | GitHub validates `.github/CODEOWNERS` and auto-requests `@duongtu-codex` on PRs opened by other accounts; blocking merges on owner approval requires a Pro ruleset. |
| Required CI checks before merge | **Maintainer reviewed-head procedure** | Verify all `Repository checks` jobs succeeded for the exact PR run before invoking `gh pr merge --match-head-commit`. |

### Required PR checks (`Repository checks`)

Every pull request targeting `main` — including grouped GitHub Actions updates from Dependabot — must pass the four jobs in [`.github/workflows/check.yml`](../.github/workflows/check.yml):

1. `Source checks on ubuntu-latest` — `npm run doctor`, root catalog and export checks, package workflow tests and clean-worktree `git diff --exit-code`.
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

### Rehearse and repair a held pool PR

Run the offline rehearsal from the repository root. It uses the real merge decision and queue transitions against one in-memory GitHub service. It starts with a permitted PR, advances `main`, changes the PR head, and records a stale approval, a failed check and a conflict. Two workers contend for the same repair. The losing worker completes another PR while the first stays with the winning owner. Fresh checks and independent review permit the repaired head. Accepting it releases the comparison once, including when acceptance is retried. [Rehearsal fixture](../tests/test_pool_merge_rehearsal.py)

```sh
python3 -m unittest discover -s tests -p test_pool_merge_rehearsal.py -v
```

For a real pool PR, set `iter_dir`, `key` and `pr` from the task’s queue receipt. Run the gate from the published tooling revision. Exit `0` returns a merge command pinned to the reviewed head. Exit `3` lists the holds. If a read fails or the evidence changes during verification, repeat the gate after the inputs are available. [Merge gate](../skills/gui3-plan-and-dispatch/merge_gate.py)

```sh
tools_dir=skills/gui3-plan-and-dispatch
python3 "$tools_dir/merge_gate.py" "$iter_dir" "$key" --pr "$pr" --json -
```

1. For `behind-base`, update the PR branch against current `main`. A changed head needs new checks and peer review. For `stale-review`, have the peer inspect that head and post a fresh receipt. For missing or pending checks, wait for the matching run or investigate why the workflow did not start.
2. For `checks-failed`, `changes-requested` or `conflict`, the producer can take a repair lease on the original PR. Select the actual `reason` from the holds, set `slot` to the worker ID and save a fresh `session` token for retries. A replacement owner adds `--takeover --expect-generation "$generation"` using the generation they read from the current queue. A losing worker checks the returned owner and may pull an unrelated Ready task. [Queue command](../skills/gui3-plan-and-dispatch/pool.py)

   ```sh
   session=$(python3 -c 'import uuid; print(uuid.uuid4().hex)')
   python3 "$tools_dir/pool.py" "$iter_dir" repair "$key" --slot "$slot" --session "$session" --pr "$pr" --reason "$reason"
   ```

3. Fix the branch, push the revised head to the same PR, and submit it using that lease. The peer checks the evidence, then posts a standalone receipt line in a top-level PR conversation comment, outside quotes and code fences. The marker records the card key, full head SHA, current producer, independent reviewer and verdict. A covering reviewer also supplies `cover-for`. The producer and earlier owners recorded on the card are authors. [Receipt format](../skills/gui3-plan-and-dispatch/merge_gate.py)

   The rehearsal’s final approval uses this line. Substitute the real card key, SHA and slots when reviewing a work PR.

   ```text
   <!-- gui3-peer-review: key=code/panel head=3333333333333333333333333333333333333333 producer=03 reviewer=04 verdict=approve -->
   ```

   ```sh
   python3 "$tools_dir/pool.py" "$iter_dir" submit "$key" --slot "$slot" --session "$session" --pr "$pr"
   python3 "$tools_dir/merge_gate.py" "$iter_dir" "$key" --pr "$pr"
   ```

4. When all four required jobs and the independent approval match the current head and `main` is current, the maintainer runs the exact `gh pr merge … --match-head-commit …` command returned by the gate. Rerun the gate if `main` advances or the PR changes. After the merge, the peer accepts the original PR. The queue records its merged evidence and releases each dependent whose prerequisites are all Accepted.

   ```sh
   python3 "$tools_dir/pool.py" "$iter_dir" accept "$key" --slot "$reviewer" --pr "$pr"
   ```

### Optional ruleset configuration on GitHub Pro

A maintainer choosing to enable server-enforced checks can create a branch ruleset targeting `~DEFAULT_BRANCH` (`POST /repos/{owner}/{repo}/rulesets`) requiring linear/non-force history, CODEOWNERS review and the four `Repository checks` contexts from GitHub Actions (`integration_id: 15368`). Note that GitHub prevents a PR author from approving their own PR; while `@duongtu-codex` is the sole human collaborator, either grant repository-admin bypass for owner-authored PRs or add a second reviewer account before setting `required_approving_review_count: 1`:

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
| **Wiki** | `has_wiki: false`. The repository uses reviewed Markdown for its maintained guides. | Versioned Markdown in [`README.md`](../README.md), [`CONTRIBUTING.md`](../CONTRIBUTING.md), [`docs/`](./) and [`plans-specs/`](../plans-specs/), owned by repository maintainers via reviewed PRs. | **Keep disabled.** Wiki pages live in an unreviewed side Git repository excluded from `Repository checks`, release archives and Zilliz semantic indexing. Contributors and agents read versioned guides in the main tree. |
| **Pages** | `has_pages: false` (`GET /pages` → HTTP 404). On GitHub Pro/Team, Pages sites published from private repos are **publicly reachable** unless hosted on GitHub Enterprise Cloud with private Pages access control. | Self-contained offline Atlases (`START-HERE.html` in the r5 runtime ZIP, [`atlas/decision-r1/`](../atlas/decision-r1/), package Atlases under `packages/gui3-*/`), owned by Latest Standard and each package. | **Keep disabled.** Publishing internal GUI3 Atlases to a public Pages URL would violate private access, and Enterprise Cloud is outside the current personal plan. Reviewers and consumers open the offline Atlases directly from a checkout or verified Release archive. |
