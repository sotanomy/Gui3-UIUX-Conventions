---
name: gui3-plan-and-dispatch
description: Use when planning from a GitHub Project view or executing a pinned GUI3 assignment. Read milestone dependencies, file executor prompts and outputs, and verify delivered commits.
---

# Plan and dispatch a GUI3 repository change

Each new iteration lives on `main` under `control/iterations/NNNN/`. A named follow-up owns its own `control/iterations/NNNN/<follow-up>/` inside that iteration. In either directory, `plan.md` links to one runnable `prompts/SS.md` and one `outputs/SS.md` for each assigned slot, numbered 01–04. The planning pull request (PR) publishes these files before execution. A separate work PR or set of slot PRs delivers the changes and completed outputs. [Repository search guide](../../docs/code-search.md)

## Start from a Project board

> Work the GUI3 tooling board at https://github.com/users/duongtu-codex/projects/3/views/9. Follow AGENTS.md on current main in duongtu-codex/Gui3-UIUX-Conventions. Resume or claim one eligible tooling Issue, verify it, file its PR and pull again. Recover unfinished plans and reviews. Wait through active checks. Stop when the milestone is verified complete or only an external blocker remains.

Use the same prompt for any session, whenever it starts. The Project view follows the tooling label across milestones. Read the active iteration pointer on current main to identify the milestone and dispatch. If the private view is unavailable, use the native repository milestone linked in that iteration plan. An explicitly planning-only request ends when its specified planning deliverable is published. For planning and execution, a plan on an agent branch still needs a planning PR, its merge revision and a pinned dispatch. An available coordinator can finish those steps in the same session under the repository’s review rules. [Active iteration pointer](../../control/project-plans/agent-workflow.current) · [Control plan](../../control/project-plans/agent-workflow.md)

From current main, inspect the tooling milestone. For a new session, generate a unique ID once and save it in that session’s notes. Restore that ID when returning to the same work. The worker reads the selected iteration’s dispatch manifest from remote main. The report lists the action for each Issue, including open prerequisites and active PRs. Run these commands in a current main checkout with Git, Python 3 and the GitHub CLI. If `gh auth status --hostname github.com` fails and this session has the configured `GITHUB_CLASSIC_TOKEN`, supply it to the CLI in the session with `export GH_TOKEN="$GITHUB_CLASSIC_TOKEN"`. Verify repository access with `gh api repos/duongtu-codex/Gui3-UIUX-Conventions --jq .full_name`. Keep the main checkout available to read subsequent dispatches from an assigned worktree.

```sh
git fetch origin main
iter_dir=$(git show FETCH_HEAD:control/project-plans/agent-workflow.current)
python3 tools/repository/board-next.py "$iter_dir"
# New session only. Save this value for retries.
session_id=$(python3 -c 'import uuid; print(uuid.uuid4().hex)')
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id" --claim
```

1. **Recover planning work.** If a plan exists only on a branch, open the Issue handoff, find the original commit and any PR for it, and publish or finish that PR. After the plan merges, record its SHA, prompt, output and work branch in the dispatch. Only the merged assignment authorizes edits.
2. **Claim and execute.** An explicit claim creates one work branch for the Issue. Only the successful claimant uses it. A retry with the same ID can recover the branch. Acknowledge on the Issue with the branch and move its Project card to In Progress. Keep an isolated worktree for the branch and follow its pinned prompt, including acceptance checks and write scope. Use the branch returned by the successful claim. Fetch its remote tip with `git fetch origin "refs/heads/$branch"`, then create the isolated checkout with `git worktree add -b "$local_name" "$worktree" FETCH_HEAD`. After committing, publish with `git -C "$worktree" push origin "HEAD:refs/heads/$branch"`. An older working branch may have an owner’s acknowledgment on its Issue.
3. **Return, review and repair.** File the tested SHA and numbered output on the Issue and open the scoped PR. Rescan for eligible work, including independent reviews. For failed checks or a conflict, resume the existing PR. A new head needs fresh checks and peer review. A merged PR can still need a verified output and Issue closure. Move its Project card to Done after verifying both. If Project access is unavailable, record the outstanding board update on the Issue and continue eligible repository work.
4. **Wait or finish.** If another session or CI is active, keep the session running and rescan after the next event. For a known PR, use `gh pr checks N --watch --interval 30` and fix or review the result. For active predecessors, wait 30–60 seconds and rerun the board command with your saved ID. A failed check is a repair action. If progress requires outside access or a decision, publish the Issue or PR, failed action, responsible party and event to resume. After the verified outputs, merged PRs and completed Issues agree, fetch the pointer again. Follow the next published tooling iteration if the coordinator has promoted one. Closing a session ends its polling.

For other Project views, use the queue and revision named by that view’s assignment. To inspect native dependencies during planning, use `python3 tools/repository/iteration-tracking.py milestone NUMBER --repo OWNER/NAME`. [Research pool instructions](#work-from-a-shared-research-pool)

## Find or resume an iteration

Open the [iteration directory](../../control/iterations/) on `main`. Read the plan, your prompt and the latest output. Follow the slot Issue, its comments, and cross-referenced PRs. Executors may use agent-generated branch names. Search all heads and include merged and closed PRs when looking for a return.

```sh
issue=25
gh issue view "$issue" --comments
gh api --paginate "repos/{owner}/{repo}/issues/$issue/timeline" \
  --jq '.[] | select(.event == "cross-referenced") | .source.issue | select(.pull_request) | .html_url'
gh pr list --base main --state all --limit 1000 --json number,state,headRefName,headRefOid,title,url
git ls-remote --heads origin
```

When the executor supplied a revision, resolve the work PR with `gh api "repos/{owner}/{repo}/commits/$tested_sha/pulls" --jq '.[].html_url'`. Record the return found, or the Issue, original executor and requested next event if there is no visible return. Keep earlier work and its authorship intact when a new session resumes the slot.

## Open a pinned assignment

Use the iteration, optional follow-up, slot number and planning PR from your Issue or dispatch message. For example, Issue #16 assigns `0021/repository-operations/04`. The planning PR #12 merge fixes the plan, prompt and initial output at `7ad01cef3a646a46a375f71a39a185c1edeec706`. The current output on `main` shows the latest handoff. [Slot 02’s Issue handoff](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/16#issuecomment-7369490717) · [Pinned plan](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/7ad01cef3a646a46a375f71a39a185c1edeec706/control/iterations/0021/repository-operations/plan.md) · [Pinned prompt](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/7ad01cef3a646a46a375f71a39a185c1edeec706/control/iterations/0021/repository-operations/prompts/04.md) · [Pinned output](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/7ad01cef3a646a46a375f71a39a185c1edeec706/control/iterations/0021/repository-operations/outputs/04.md) · [Current output](../../control/iterations/0021/repository-operations/outputs/04.md)

Run this example from the repository root. Substitute your Issue’s values for another assignment. Set `followup=''` for the original numbered layout.

```sh
(
  set -e
  iteration=0021
  followup=repository-operations
  slot=04
  planning_pr=12
  iter_dir="control/iterations/$iteration${followup:+/$followup}"
  dispatch_sha=$(gh pr view "$planning_pr" --json mergeCommit --jq .mergeCommit.oid)
  git fetch origin refs/heads/main
  git merge-base --is-ancestor "$dispatch_sha" FETCH_HEAD
  git show "$dispatch_sha:$iter_dir/plan.md"
  git show "$dispatch_sha:$iter_dir/prompts/$slot.md"
  git show "$dispatch_sha:$iter_dir/outputs/$slot.md"
  git show "FETCH_HEAD:$iter_dir/outputs/$slot.md"
  python3 -m unittest discover -s tests -p test_iteration_records.py
)
```

Compare any newer assignment on `main` with the pinned prompt before resuming. The planner links amendments from the work PR and gives affected executors their merge SHA. The record check verifies both directory layouts, pairs slots 01–04 and identifies repository paths claimed by two writers in one plan.

## File the plan, prompts and pending outputs

Choose the next unused four-digit iteration across `main`, open plans and newly pushed branches. The coordinator owns the plan and integration. Select **one to four numbered assignments** across active GUI3 iterations. Each gets a prompt and output. A pool manifest can also admit workers who take tasks and return evidence through their task Issues. A solo agent can plan and then execute one slot. Start independent work from pinned inputs. Give each write path one owner, including shared configuration and registers. Queue a dependent step until its predecessor has supplied the named commit or evidence.

In a clean checkout at the repository root, choose the actual number, topic and assigned slots. These example values illustrate two independent assignments.

```sh
iteration=0021
topic=table-keyboard-navigation
slots="01 02"
iter_dir="control/iterations/$iteration"
templates="skills/gui3-plan-and-dispatch/templates"
plan_branch="plan/$iteration-$topic"
git fetch origin refs/heads/main
git switch --no-track -c "plan-$iteration-$topic" FETCH_HEAD
git rev-parse HEAD
mkdir -p "$iter_dir"
cp "$templates/plan.md" "$iter_dir/plan.md"
```

Fill in the [plan template](templates/plan.md) with the baseline SHA, the assignment links, first action, distinct paths, output and check for each slot. Commit and push the plan **alone** as the first change.

```sh
git add -- "$iter_dir/plan.md"
git commit --only -m "Plan iteration $iteration for $topic" -- "$iter_dir/plan.md"
git push origin "HEAD:refs/heads/$plan_branch"
mkdir -p "$iter_dir/prompts" "$iter_dir/outputs"
for slot in $slots; do
  cp "$templates/prompt.md" "$iter_dir/prompts/$slot.md"
  cp "$templates/output.md" "$iter_dir/outputs/$slot.md"
done
```

Give every prompt a first action that runs independently from an available input. In its `**Owned paths.**` paragraph, list literal repository-relative paths in backticks, separated by commas. Include the slot output. A directory reserves all descendants, including files the slot will create. List any dependency by producer, recipient and expected evidence. Name the executor and assignment in each pending output. A new iteration gets a row linking `NNNN/plan.md` in the iteration index. For a named follow-up, use its own subdirectory for the plan, prompts and outputs, and link its plan from the numbered plan. If another planner adds a row concurrently, retain both entries when reconciling the index. For package or Drive work, include the relevant source revisions, registered filing owner and release evidence. Run the record check before opening the planning PR. [Executor prompt](templates/prompt.md) · [Pending output](templates/output.md) · [Iteration index](../../control/iterations/README.md)

Give each required check an ID such as `A1`, a runnable procedure and an observable result. Include any verification that needs another slot’s build or a future main push. Copy the same IDs to the output's receipt table. Name the slot Issue as the return destination and identify the person who can resume each outstanding check.

```sh
git add -- "$iter_dir/prompts" "$iter_dir/outputs" control/iterations/README.md
git commit --only -m "File iteration $iteration assignments and pending outputs" \
  -- "$iter_dir/prompts" "$iter_dir/outputs" control/iterations/README.md
git push origin "HEAD:refs/heads/$plan_branch"
repo_url=$(gh repo view --json url --jq .url)
records_url="$repo_url/tree/$(git rev-parse HEAD)/$iter_dir"
gh pr create --draft --base main --head "$plan_branch" \
  --title "[Plan $iteration] $topic" --body-file - <<EOF
[Iteration $iteration plan, prompts and pending outputs]($records_url)
EOF
planning_pr=$(gh pr view "$plan_branch" --json number --jq .number)
```

Before merging, recheck active iterations and open PRs for conflicting numbers, slots or paths. The lower-numbered planning PR keeps a disputed reservation. The later planner renumbers a duplicate iteration and waits for any occupied slot or path. Review the complete folder, mark the PR ready and merge under the repository's review rules. Obtain the **merged** revision and verify all assigned records there before sending any executor prompt.

```sh
gh pr ready "$planning_pr" &&
  gh pr checks "$planning_pr" --watch &&
  gh pr merge "$planning_pr" --merge --match-head-commit "$(git rev-parse HEAD)"
dispatch_sha=$(gh pr view "$planning_pr" --json mergeCommit --jq .mergeCommit.oid)
git fetch origin refs/heads/main
(
  set -e
  git merge-base --is-ancestor "$dispatch_sha" FETCH_HEAD
  gh api "repos/{owner}/{repo}/contents/$iter_dir/plan.md?ref=$dispatch_sha" --jq .html_url
  for slot in $slots; do
    for directory in prompts outputs; do
      gh api "repos/{owner}/{repo}/contents/$iter_dir/$directory/$slot.md?ref=$dispatch_sha" --jq .html_url
    done
  done
)
```

Send each executor the slot Issue, planning PR, merge SHA and three immutable links for plan, prompt and output. If the command needed to start work landed later, link the runnable revision separately. An executor starting work acknowledges the assignment on the slot Issue with its working branch, draft PR or pool claim. A planning-only request ends with the filed assignments on `main`.

## Work from a shared research pool

Pull the next eligible Issue, deliver it, check incoming reviews and repeat. Each task has a stable key, a source and an evidence directory. Wave 2 starts with twelve independent observations. Comparison #88 waits for #84 and #87. Comparison #89 waits for #80 and #83. A comparison becomes eligible when every listed prerequisite reaches Accepted. Workers can start or resume independently as eligible work appears. [Selection and query inspectors](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/88) · [Detached and docked tool hosts](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/89) · [Task manifest](../../control/iterations/0024/pool.json) · [Pool command](pool.py)

Use the runnable tool revision linked on the Issues. Wave 2 accepts worker IDs `01`–`08` as sessions join. The four named sessions below own numbered prompts and outputs. Additional sessions use an unused ID `05`–`08`, read the plan and claimed task Issue, and return the merged evidence permalink on that Issue. Every worker owns its claimed evidence directory. The coordinator owns the shared family index. [Original four-slot dispatch](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/6c550f696d8da9a42130e00355877d0a01feb500/control/iterations/0024/plan.md)

**Pull a card.** From the repository root at the runnable revision, set `slot` to your worker ID. Generate and save a token once for this card. If the command is interrupted, rerun `pull` with the saved token. Generate a new token for the next card. The receipt names the key, Issue, directory, peer and queue revision.

```sh
pool=skills/gui3-plan-and-dispatch/pool.py
iter_dir=control/iterations/0024
slot=01
session_id=$(python3 -c 'import uuid; print(uuid.uuid4().hex)')
python3 "$pool" "$iter_dir" pull --slot "$slot" --session "$session_id"
python3 "$pool" "$iter_dir" status --slot "$slot"
```

The claim is the successful GitHub Contents API update to `board.md` on the queue branch. It supplies the board file’s previous blob SHA. When two workers read the same revision, GitHub rejects a write against the superseded SHA. The next attempt reads the current board. Only the worker holding the receipt edits that card, and each slot holds at most one Doing card. A paused worker keeps its claim until it submits the work or explicitly releases it.

**Deliver the task.** Write the card’s `README.md` in the assigned directory. An observation cites the upstream source and its evidence limits. A comparison opens the merged evidence for each prerequisite and links those exact revisions. Put progress, source questions and blockers in a comment on that card’s Issue. With independent worktrees, use a separate branch and PR for each card Issue. In a shared checkout, the coordinator owns branches, staging, commits and pushes. Give the coordinator the files, receive the PR number and use `Refs #<card-issue>` so acceptance can close the Issue after merge. Set `key` and `work_pr` from the receipt and the published PR.

```sh
python3 "$pool" "$iter_dir" submit "$key" --slot "$slot" --session "$session_id" --pr "$work_pr"
python3 "$pool" "$iter_dir" status --slot "$slot"
```

**Review incoming work.** Check `status --slot` after each submission and whenever a pull finds no eligible task. If a comparison is waiting, report its outstanding prerequisite Issues and owners. Open an incoming PR at its current head. Check the assigned directory, evidence and source links. Comment on the PR with your reviewer slot, the head SHA and findings. If the author changes the evidence, review the new head. When sessions share a GitHub account, this comment records the peer review. GitHub prevents an author account from approving its own PR. The maintainer verifies the required checks and merges the reviewed head. In the peer’s own session, use the incoming key and merged PR number to accept it. Acceptance counts toward dependent tasks immediately.

```sh
python3 "$pool" "$iter_dir" accept "$key" --slot "$slot" --pr "$work_pr"
```

If the designated reviewer is unavailable, another configured worker who did not author the task can review the PR and accept it after merge. Record the covering reviewer and the reviewed head on the PR. If only the author is active, the coordinator provides an independent review using `--slot coordinator`. In both cases, identify the designated reviewer with `--cover-for`.

```sh
python3 "$pool" "$iter_dir" accept "$key" --slot "$covering_reviewer" --cover-for "$designated_reviewer" --pr "$work_pr"
```

**Verify the head before merging.** Run the read-only gate on the current runnable tooling revision. A permit prints the merge command bound to that exact head. A hold names the reasons. Missing or changing evidence calls for a new read. A failed check, a requested change or a conflict can go back to a single repair owner on the same PR. Use a fresh repair session for the card. A takeover also supplies the generation from status. Submit the repaired PR for fresh checks and independent review, then accept its merged revision. [Merge gate](merge_gate.py) · [Operator rehearsal](../../docs/github-work-tracking.md)

```sh
python3 skills/gui3-plan-and-dispatch/merge_gate.py "$iter_dir" "$key" --pr "$work_pr"
python3 "$pool" "$iter_dir" repair "$key" --slot "$slot" --session "$repair_session" --pr "$work_pr" --reason checks-failed
```

**Recover a handoff.** An owner returning an unfinished Doing card runs `release "$key" --slot "$slot" --session "$session_id"` with the same tool and iteration arguments. If the machine comment or Project status update fails after the queue write, run `sync "$key"`. If acceptance succeeds but closing the Issue fails, repeat `accept` with the same reviewer slot and PR. A prolonged pause calls for contacting the owner and checking the card’s work PR before arranging a release.

Return authored and reviewed tasks on the card Issues with the evidence permalink at the merge SHA and acceptance receipt. Workers 01–04 also file these results in their numbered outputs. At closeout, use this wave’s queue commit to report accepted observations out of twelve and comparisons out of two. Count unique applications and container families from the observations. [Wave 2 board](https://github.com/users/duongtu-codex/projects/3/views/6) · [All-wave board](https://github.com/users/duongtu-codex/projects/3/views/1)

**Coordinator setup.** File one task Issue for each manifest key and one coordination Issue per numbered assignment. Put `<!-- gui3-container-card: APP/SURFACE -->` on its own line in the task Issue. Bind the manifest to the private Project. Initialize the dedicated queue branch with `init --pin <manifest-revision-on-main> --issues <issue-map.json>` using the complete JSON map of task keys to Issue numbers. Use a revision containing the runnable pool.json at its canonical path. Link the runnable revision, slot prompt, current output and board on each numbered assignment. [Native Project and reporting](../../docs/github-work-tracking.md#private-project-and-agent-reports)

**Add work to an open wave.** File the new task Issues and append their manifest entries and prerequisite keys at a newer commit on `main`. Preserve the published cards, their order, dependency edges and pool settings. Set `pin` to the new full SHA and `issue_map` to the JSON map of the added keys and Issue numbers, or the complete old-plus-new map. `extend` checks supplied existing bindings and adds each new task once. A repeat preserves the queue, claims, reviews and accepted evidence. Add the new Issues to the same Project. Run `sync KEY` for each new task to reconcile its native prerequisite links, waiting label and status. The published manifest supplies the scheduling dependencies. Workers refresh the queue checkout to the new revision and reuse their token when resuming a claim.

```sh
python3 skills/gui3-plan-and-dispatch/pool.py control/iterations/0024 extend --pin "$pin" --issues "$issue_map"
```

**Named assignments in 0024.** The table includes incoming work from additional workers when those IDs are active. The receipt identifies the designated peer for each PR.

| Slot and session | Send your PR to | Review PRs from | Slot Issue |
| --- | --- | --- | --- |
| 01 · Gemini Carbon A | 02 | 04, 05 | [#72](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/72) |
| 02 · Claude Opus 5.5 | 03 | 01, 06 | [#73](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/73) |
| 03 · Gemini Carbon B | 04 | 02, 07 | [#74](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/74) |
| 04 · GPT Sol 6.2 | 01 | 03, 08 | [#75](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/75) |

**Replay Wave 1.** Its schema 1 manifest assigns workers 02–04 and a curator in slot 01. Its tool uses `claim KEY --slot SS --session TOKEN` and curator `accept KEY --pr N`. The accepted queue receipt preserves the twelve historical observations. [Wave 1 manifest](../../control/iterations/0023/pool.json) · [Final queue](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/9309e7062d3e1efa77c64c93a252c1e0b67daf2a/control/iterations/0023/board.md) · [Archive view](https://github.com/users/duongtu-codex/projects/3/views/5)

## Deliver the implementation and completed outputs

In separate clones or worktrees, each executor starts a branch from the assigned work revision and sends its commits and output through a slot PR or to the coordinator's integration PR. In a shared checkout, each executor edits only its assigned paths and its own `outputs/SS.md`. One Git writer owns staging, commits, branches and pushes.

For an integration PR, the coordinator can use a local branch named `execute-…` and push it to the `work/…` branch on GitHub. Start it from the verified planning merge.

```sh
work_branch="work/$iteration-$topic"
git switch --no-track -c "execute-$iteration-$topic" "$dispatch_sha"
# Make and verify the assigned changes, then commit them and the slot outputs.
git push origin "HEAD:refs/heads/$work_branch"
repo_url=$(gh repo view --json url --jq .url)
gh pr create --base main --head "$work_branch" \
  --title "[Work $iteration] $topic" --body-file - <<EOF
Implements the [filed plan]($repo_url/blob/$dispatch_sha/$iter_dir/plan.md). The slot outputs in this PR record the checks and results.
EOF
```

File one exact `**Status:** Pending.`, `**Status:** Blocked.` or `**Status:** Complete.` line. Record each check's actual result and a published receipt. Use `Verified · <observed result>` for a verified row. Mark the output Complete when every required check is verified and the Delivery line links to the pushed implementation at a full Git SHA. An output may cite the preceding implementation commit. Once the output itself is pushed, return its immutable file link, the slot Issue, work PR and tested SHA to the coordinator through the slot Issue. The PR supplies the output-filing revision without requiring a file to predict its own commit.

Pending work may have verified rows. A blocked or partial handoff keeps its Issue open, records the remaining check and names the next owner and resumption event. Use `Refs #N` on its PR. Supply `Closes #N` for a slot after its required receipts are present. The word “Complete” at the start of a qualified status has historically been indexed as complete. The record check now verifies exact status and receipt fields in pooled plans. The coordinator opens the evidence links and compares the observed results to the pinned prompt. [Record check](../../tests/test_iteration_records.py)

The coordinator reviews each diff against its assignment, runs root and affected checks and merges the work PR or slot PRs in dependency order. Reopen the iteration on `main` at the resulting merge SHA and read the completed outputs. Link the work PRs, merged commits and relevant post-merge checks in the closeout. [Contribution checks](../../CONTRIBUTING.md)

For semantic discovery after the main sync, scope the query to this iteration. The CLI reports the indexed commit. Use `--status pending` to find open assignments and `--status complete` for completed handoffs. During execution, `--local-delta` also locates literal matches in changed files in your checkout. [Search guide](../../docs/code-search.md)

```sh
python3 scripts/rag_search.py "what did this slot verify?" --dir "$iter_dir" --kind output --status complete
```

If a write scope, dependency or acceptance check changes during execution, the coordinator updates the plan and affected prompts through a planning amendment PR to `main`. Preserve completed evidence and mark any reopened output with its owner and next check. Verify the amended records at the new merge SHA, then give that revision to affected slots before dependent work resumes.

The semantic index follows `main`. Use the pinned Git files while its next run is in progress. Both indexing and search use the Actions repository secrets `GEMINI_API_KEY`, `ZILLIZ_TOKEN` and `ZILLIZ_URI`. Keep credential values out of iteration files, PRs and logs. [Search settings and verification](../../docs/code-search.md)
