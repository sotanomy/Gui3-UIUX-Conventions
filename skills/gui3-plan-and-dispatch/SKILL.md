---
name: gui3-plan-and-dispatch
description: Use when planning, starting or resuming a GUI3 repository change. Publish a numbered plan on GitHub, coordinate one to four executor slots and verify their commits in the tracking pull request.
---

# Plan and dispatch a GUI3 repository change

Use one numbered plan and one tracking pull request (PR) per objective. For a read-only question, use the [repository search guide](../../docs/code-search.md). For a request to prepare a plan only, finish when the plan is published and link the draft PR.

## Find the current plan

From a checkout with authenticated GitHub CLI access, list open plan PRs, including drafts. Check the title and the owned paths in each relevant plan. Resume the same PR and slot when the objective already has an owner.

```sh
gh pr list --base main --state open --limit 1000 --json number,headRefName,title,url \
  --jq '.[] | select(.headRefName | startswith("plan/")) | [.number, .title, .url] | @tsv'
git ls-remote --heads origin 'plan/*'
```

For a new objective, choose the next unused four-digit number across [filed plans](../../control/iterations/), open plans and newly pushed plan branches. The coordinator owns the plan file and the PR. Record the starting commit and links to the exact inputs. If the change affects a Drive filing or release, include its registered owner, source revision and acceptance evidence from Control.

## Commit the plan and publish it before implementation

Start in a clean checkout at the repository root. Set `iteration` and `topic` to the chosen number and a short hyphenated name. The values below illustrate a new objective.

```sh
iteration=0020
topic=table-keyboard-navigation
plan_branch="plan/$iteration-$topic"
plan_path="control/iterations/gui3-execution-plan-iteration-$iteration-$topic.md"
git fetch origin refs/heads/main
git switch --no-track -c "$plan_branch" FETCH_HEAD
git rev-parse HEAD
cp skills/gui3-plan-and-dispatch/templates/plan.md "$plan_path"
```

Fill in the [plan template](templates/plan.md) with that baseline SHA, the assignments and their checks. The plan is the branch's first change. Commit that file alone and push it.

```sh
git add -- "$plan_path"
git commit --only -m "Plan iteration $iteration for $topic" -- "$plan_path"
plan_sha=$(git rev-parse HEAD)
git push -u origin "$plan_branch"
```

Open a draft PR with a permalink to the file at its full commit SHA. Read back both the draft's head and the plan from GitHub before dispatch. The two `test` commands must succeed.

```sh
repo_url=$(gh repo view --json url --jq .url)
plan_url="$repo_url/blob/$plan_sha/$plan_path"
gh pr create --draft --base main --head "$plan_branch" \
  --title "[Plan $iteration] $topic" --body-file - <<EOF
Published plan [$iteration]($plan_url). Slot handoffs and verification will be recorded here.
EOF
test "$(gh pr view "$plan_branch" --json headRefOid --jq .headRefOid)" = "$plan_sha"
test "$(gh api "repos/{owner}/{repo}/contents/$plan_path?ref=$plan_sha" --jq .html_url)" = "$plan_url"
```

If publication fails, resume on this branch and check for an existing draft before retrying. Start implementation once the plan is readable on GitHub and the user has requested the work.

## Assign one to four executors

The coordinating planner stays outside the executor count. Check unfinished plans for active assignments. Use one slot for serial work and at most four active executor slots in total across GUI3 iterations. In a solo session, publish the plan as coordinator, then carry out its single slot. Queue additional work until a slot is released.

Immediately before dispatch, recheck open PRs, plan branches, claimed slots and owned paths. If two planners claimed the same number, slot or path, the lower-numbered PR keeps the assignment. The later planner gives a duplicate iteration a new number, republishes its plan and waits for any claimed slot or path it still needs.

Give each ready executor its slot number, the draft PR URL, the immutable plan URL and SHA, available input revision, first action, owned paths, expected deliverable and acceptance check. Each ready slot must be able to produce its first deliverable from the published inputs. Start independent slots together. Assign one writer per path, including shared configuration and registers. Schedule dependent work after the named predecessor has supplied a verified commit or artifact.

In separate clones or worktrees, each executor starts its own branch at the assigned work SHA, commits only its files, pushes the branch and hands the commit SHA to the coordinator. In a shared checkout, executors edit their assigned paths and hand the paths and test results to one Git writer. That writer alone switches branches, stages, commits and pushes. Record which arrangement the plan uses.

## Resume an assignment and record the handoff

Open the draft PR and read its current plan permalink and latest slot handoff. In a fresh clone, set `pr_number`, `plan_sha` and `plan_path` from the PR. The following commands show the plan without switching a shared checkout.

```sh
gh pr view "$pr_number" --json body,comments --jq '.body, (.comments[] | .body)'
git fetch origin "refs/pull/$pr_number/head"
git merge-base --is-ancestor "$plan_sha" FETCH_HEAD && git show "$plan_sha:$plan_path"
```

Use the same slot on retry. If a path, dependency or acceptance criterion changes, the coordinator updates the plan in a new commit, pushes it, verifies the new permalink and supplies it to affected slots before they continue. Preserve prior permalinks in the PR.

Track each slot as ready, running, waiting, blocked or done in the PR. For each handoff, record the slot and plan SHA, changed paths and pushed commit, verification command and observed result, and any remaining action with its owner. In a shared checkout, the Git writer supplies the pushed SHA.

The coordinator checks each diff against its ownership boundary, integrates the verified commits in dependency order and records the outcome in the plan. Push the integration to the tracking PR, run the root and affected checks, then mark the PR ready and merge according to the repository's review rules. Record the merge commit and applicable post-merge checks in that PR. [Contribution checks](../../CONTRIBUTING.md)

Indexing and semantic search use the Actions repository secrets `GEMINI_API_KEY`, `ZILLIZ_TOKEN` and `ZILLIZ_URI`. Keep secret values out of plans, commits, PRs and logs. The semantic index follows `main`. For an open branch, use its pinned plan directly. [Search settings and verification](../../docs/code-search.md)
