---
name: gui3-plan-and-dispatch
description: Use when planning, starting or resuming a GUI3 repository change. File the plan, one to four executor prompts and their outputs on main, then verify the delivered commits.
---

# Plan and dispatch a GUI3 repository change

Each new iteration lives on `main` under `control/iterations/NNNN/`. A named follow-up owns its own `control/iterations/NNNN/<follow-up>/` inside that iteration. In either directory, `plan.md` links to one runnable `prompts/SS.md` and one `outputs/SS.md` for each assigned slot, numbered 01–04. The planning pull request (PR) publishes these files before execution. A separate work PR or set of slot PRs delivers the changes and completed outputs. [Repository search guide](../../docs/code-search.md)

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

Choose the next unused four-digit iteration across `main`, open plans and newly pushed branches. The coordinator owns the plan and integration and stays outside the executor count. Select **one to four executor slots** across active GUI3 iterations. A solo agent can plan and then execute one slot. Start independent slots together from pinned inputs. Give each write path one owner, including shared configuration and registers. Queue a dependent step until its predecessor has supplied the named commit or evidence.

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

For independently claimable observations, file a `pool.json` next to the plan. Give each card one stable `app/surface` key, source, boundary and canonical evidence directory. Reuse the registered app directory. Additional states, screenshots and aliases extend that observation. The manifest fixes the number of cards in the wave. The curator owns the shared comparison file. Each worker owns its numbered output and gains write access to one evidence directory while holding its card. Keep those directories outside every static write set. [Published 0023 example](../../control/iterations/0023/plan.md) · [Manifest](../../control/iterations/0023/pool.json)

The coordinator files or reuses one research Issue for each card key and one coordination Issue for each slot. Place the exact marker `<!-- gui3-container-card: APP/SURFACE -->` on its own line in each card Issue, using the manifest key. Initialize the dedicated queue branch with a local JSON object mapping each key to its research Issue number. From the repository root in a checkout containing the [pool command](pool.py), the 0023 example uses its published pin and the complete Issue map.

```sh
iter_dir=control/iterations/0023
pin=$(gh pr view 31 --json mergeCommit --jq .mergeCommit.oid)
issue_map=./card-issues.json
python3 skills/gui3-plan-and-dispatch/pool.py "$iter_dir" init --pin "$pin" --issues "$issue_map"
python3 skills/gui3-plan-and-dispatch/pool.py "$iter_dir" status
```

The worker selects a Ready key from `status`, sets its assigned slot and generates a fresh session ID once per claim attempt. Save that ID for retries, including when several sessions share one GitHub login. Run the claim before editing. A successful receipt names the card, assigned directory and board commit. If another worker won the card, read the latest board and select another Ready key.

```sh
key=code-oss/primary-sidebar
slot=02
session_id=$(python3 -c 'import uuid; print(uuid.uuid4())')
python3 skills/gui3-plan-and-dispatch/pool.py "$iter_dir" claim "$key" --slot "$slot" --session "$session_id"
```

Deliver the claimed evidence in a scoped work PR against `main` and reference its card Issue. In a shared checkout, give the Git writer the files and obtain the pushed revision and PR number. Set `work_pr` to that number. Submit the card for review and post the resulting receipt to the slot Issue. The worker can pull another Ready card while the curator reviews this one.

```sh
python3 skills/gui3-plan-and-dispatch/pool.py "$iter_dir" submit "$key" --slot "$slot" --session "$session_id" --pr "$work_pr"
```

To hand back an unfinished Doing card, run `release "$key" --slot "$slot" --session "$session_id"` with the same command and iteration directory. A retry of a transition uses the same key, session and PR. The command checks the current board revision before publishing. Each worker can hold one Doing card. The curator opens the evidence at the PR's merge SHA, checks the description and source, and records acceptance with `python3 skills/gui3-plan-and-dispatch/pool.py "$iter_dir" accept "$key" --pr "$work_pr"`. Acceptance closes the card Issue. Record accepted cards over the manifest total, with separate counts for apps and families. Link the final board commit and accepted evidence from the main closeout.

Open the native Project card to report progress. After a successful claim, set its Project status to **In Progress** and comment on the Issue with the slot and claim receipt. Add the work PR and the next check at submission. Keep all discussion for that observation on the original Issue or PR. Record a cross-card handoff on the slot Issue. The coordinator posts wave totals with a queue permalink in Project status updates. [Wave 1 board](https://github.com/users/duongtu-codex/projects/3/views/1) · [Agent assignments](https://github.com/users/duongtu-codex/projects/3/views/2) · [Reporting guide](../../docs/github-work-tracking.md#private-project-and-agent-reports)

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
