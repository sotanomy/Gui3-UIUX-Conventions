# Operate the tooling board across sessions

Any number of sessions can work the [tooling board](https://github.com/users/duongtu-codex/projects/3/views/9), starting, pausing and returning at different times. Three commands read the published milestone on remote `main`. [`board-next.py`](../tools/repository/board-next.py) reports each Issue's action, claims a branch and hands one over. [`board-watch.py`](../tools/repository/board-watch.py) waits for the next useful event. [`board-project.py`](../tools/repository/board-project.py) keeps the Project Status field in step. Work stays on the original Issue, its `work/` branch and its PR from claim to closure. [Board worker prompt](../skills/gui3-plan-and-dispatch/SKILL.md#start-from-a-project-board) · [Track work and review merges](github-work-tracking.md)

Run the commands from a current `main` checkout with Git, Python 3 and an authenticated GitHub CLI. Each tool also reads the session ID from `GUI3_BOARD_SESSION` when `--session` is omitted.

## Start a new session

Generate one session ID and save it in the session's notes, outside the repository. It is the only proof that a branch is yours. Read the board before claiming anything.

```sh
git fetch origin main
iter_dir=$(git show FETCH_HEAD:control/project-plans/agent-workflow.current)
session_id=$(python3 -c 'import uuid; print(uuid.uuid4().hex)')   # save this value
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id"
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id" --claim
```

A claim creates the Issue's work branch from one empty marker commit on top of `main`. If another session wins the same branch, your command selects a different Ready Issue or nothing. Acknowledge the claim on the Issue with the branch, its head and your session ID. Then fetch the branch into its own worktree and follow the pinned prompt.

## Return to the same work

Restore the saved ID. Never generate a new one for work you already own.

```sh
git fetch origin main
iter_dir=$(git show FETCH_HEAD:control/project-plans/agent-workflow.current)
session_id=<saved value>
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id"
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id" --claim
```

The report marks your branch `resume` or your failing PR `fix_pr`, and `--claim` returns it without writing. A different ID sees the same branch as `active` and cannot take it over. Elapsed time alone never releases a branch. If your PR is waiting for checks or review, `--claim` can select another Ready Issue instead, so read the report without `--claim` first.

## Wait for the next useful event

When the report has nothing for you, wait read-only instead of polling by hand. List each PR you submitted or have already reviewed with `--awaiting-review`, so that its pending review does not wake you. A repair of that PR still wakes you.

```sh
python3 tools/repository/board-watch.py "$iter_dir" --session "$session_id" --awaiting-review 105 --max-wait 1800
```

Each poll runs `board-next.py --json` with your ID and never `--claim`. The delay starts at 30 seconds, doubles up to 120 seconds while nothing changes and starts again from 30 when the board moves.

| Result | Exit | What to do |
| --- | --- | --- |
| `actionable` | 0 | Act on the printed Issue. Each line shows its state change, action and links. |
| `unavailable` | 3 | Restore the failing GitHub read shown, then start the watcher again. |
| `complete` | 4 | Read `agent-workflow.current` again for a promoted iteration. |
| `timeout` | 5 | Nothing changed for you within `--max-wait`. The printed rows name the CI, PR or session that will resume you. |
| `blocked` | 6 | Nothing is actionable or in progress. Report the printed party and event on the Issue. |
| `interrupted` | 130 | The wait was stopped. Run it again with the same ID. |

## Hand a branch to another session

A paused owner's work can continue in another session without a second branch or PR. Run the transfer with the owner's saved ID and the branch head you expect to replace.

```sh
head=$(git ls-remote origin "refs/heads/$branch" | cut -f1)
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id" --handoff 105 --to "$next_session" --expect-head "$head"
```

The transfer adds one empty handoff commit on top of `$head` and moves the branch forward. The open PR keeps its number and follows the new head, which needs fresh checks and review. The command fails unless that ID owns the branch at exactly `$head`. If two transfers start from the same head, one wins and the other fails without changing the branch. A repeated transfer returns the first receipt. The recipient reads the board with its own saved ID, which now shows it as the owner, and records the handoff on the Issue.

## Keep Project cards in step

Preview first. The preview only reads the Project. `--apply` sets Status on this milestone's cards and needs Project write access through `GITHUB_CLASSIC_TOKEN` or the GitHub CLI.

```sh
python3 tools/repository/board-project.py "$iter_dir"
python3 tools/repository/board-project.py "$iter_dir" --apply
```

| Board state | Project Status |
| --- | --- |
| `ready`, `blocked`, `await_dispatch`, `publish_plan`, `recover_plan` | Todo |
| `active`, `resume`, `review_pr`, `fix_pr`, `wait_ci`, `wait_pr`, `reconcile` | In Progress |
| `complete` | Done |
| `external`, `missing`, `cancelled` | No change |

The command exits 1 when the board cannot be read or any card fails. A Project failure never changes a branch, PR or Issue. Cards that could be updated are updated, and the failed card is printed with its error. After access returns, run `--apply` again. It changes only the cards still out of step, and a repeated run changes nothing. If you have no Project access, record the outstanding card move on the Issue and continue the repository work.

## Close a task

An Issue is `complete` only when three records agree on `main`:

1. its PR, which names the Issue, is merged;
2. its slot output reads `**Status:** Complete.`, links the tested commit in its Delivery line and shows every acceptance ID as `Verified` with a receipt link;
3. the Issue is closed as completed.

Until then the Issue reports `reconcile` and its dependents stay `blocked`. Once all three agree, its dependents become `ready` and the next sync moves its card to Done.

## Rehearse offline

The rehearsal runs the real handoff, synchronizer and watcher against one synthetic repository and Project. It covers a waiting worker, a contested handoff, a Project outage and resync, unrelated progress during CI, a later session's wake-up and verified closure. Run it with the suites of the three tools.

```sh
python3 -m unittest discover -s tests -p test_tooling_session_handoffs.py
python3 -m unittest discover -s tests -p 'test_board_*.py'
python3 -m unittest discover -s tests -p test_iteration_records.py
```

## Claim with Git when the API write is refused

Some sessions' GitHub integrations refuse Git Data API writes. There, `--claim` stops with HTTP 403 on `git/commits`. Make the same claim with Git instead, as #104 and #105 were claimed. The message comes from `board-next.py`'s own `marker()`, the only parent is the reported `main` and the tree is `main`'s tree. The lease `refs/heads/$branch:` makes the push fail if the branch already exists.

```sh
git fetch origin main
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id" --json > board.json
python3 - "$iter_dir" "$issue" "$session_id" board.json > claim.txt <<'PY'
import json, sys
from runpy import run_path
tool = run_path("tools/repository/board-next.py")
iteration, issue, session, path = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
with open(path, encoding="utf-8") as handle:
    report = json.load(handle)
row = next(r for r in report["tasks"] if r["issue"] == issue and r["state"] == "ready")
target = tool["TRACK"]["Target"].parse(iteration)
sys.stdout.write(tool["marker"](target, row, row["pin"], report["main"], session))
PY
main=$(python3 -c 'import json, sys; print(json.load(open(sys.argv[1]))["main"])' board.json)
claim=$(git commit-tree "$main^{tree}" -p "$main" -F claim.txt)
git push --force-with-lease="refs/heads/$branch:" origin "$claim:refs/heads/$branch"
python3 tools/repository/board-next.py "$iter_dir" --session "$session_id"
```

Continue only if the final report shows the Issue as `resume` for your ID. A handoff with Git is not covered here. If `--handoff` is refused, record the blocker on the Issue.
