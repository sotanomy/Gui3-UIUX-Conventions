# Agent workflow tooling

This is the coordinator's planning backlog for the shared GitHub Project. It covers the rules, tools and skills used to dispatch work, assess a PR and recover a failed review. Its baseline is [main at 8d6b75d](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/8d6b75d1b6ccb05a8162de837a82351e99aae2ae). The active research iteration assigns ownership of planning and shared tooling to the coordinator. [Coordinator scope](../iterations/0024/plan.md#board-workflow) · [GUI3 Work Tracking](https://github.com/users/duongtu-codex/projects/3)

[Workflow tooling board](https://github.com/users/duongtu-codex/projects/3/views/9) · [Tooling milestone](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/7)

## What a session receives

Send the scoped Project view URL for planning or the assignment Issue URL for execution. Identify the repository and milestone from that view or Issue. A planning assignment inspects the listed tasks, allowed paths, acceptance checks and prerequisite Issues. An execution assignment also links a published runnable queue and its revision. The executor claims through that queue, works on one branch per card, submits its PR, checks for reviews and pulls again. [Planning and dispatch skill](../../skills/gui3-plan-and-dispatch/SKILL.md)

To inspect this milestone, run the following command from the repository root. It reports unblocked, waiting and closed Issues and keeps each open prerequisite's URL. The short prompt is in the [planning skill](../../skills/gui3-plan-and-dispatch/SKILL.md#start-from-a-project-board).

```sh
python3 tools/repository/iteration-tracking.py milestone 7 --repo duongtu-codex/Gui3-UIUX-Conventions
```

## Work proposed for the tooling milestone

| Task | Allowed paths for a future implementation | Prerequisites | Acceptance evidence |
| --- | --- | --- | --- |
| [Bind peer review to the exact PR head · #91](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/91) | `skills/gui3-plan-and-dispatch/merge_gate.py`, `tests/test_pool_merge_gate.py` | Independent | An offline fixture passes with the four required checks and an independent peer's receipt for the same SHA. A changed SHA, missing or failed check, self-review, or out-of-scope file produces a hold with a reason. |
| [Return a failed PR to one repair owner · #92](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/92) | `skills/gui3-plan-and-dispatch/pool.py`, `tests/test_research_pool.py` | Independent | Two simulated workers request a repair. One wins, the other can pull unrelated work. Retries recover the same owner, Issue and PR. Its dependent tasks wait throughout repair. |
| [Rehearse review, repair and acceptance · #93](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/93) | `tests/test_pool_merge_rehearsal.py`, `docs/github-work-tracking.md` | Both tasks above | Simulate a base update, fresh checks and peer review, then acceptance and the release of a dependent. A conflicting PR stays with one repair owner while an independent PR can progress. Publish the fixture command and results. |

These three Issues are planning records with no reserved worker slots. A future execution assignment can name the responsible worker and pin the inputs. The rehearsal uses synthetic Issues and PRs. Enabling repository-wide merge rules or authorizing an unattended merge is a separate maintainer decision.

## Current merge contract

1. Use the successful conditional update of the queue file as the claim receipt. The Project displays the resulting state.
2. Use a dedicated branch or worktree for each PR. Reference the card using `Refs #N`. The peer reviews the exact head and records findings there. A branch update changes the revision to review.
3. The maintainer checks Linux and Windows source checks, the Tokens build and pack job, and release-verifier and index tests before merging the reviewed head. A shared GitHub login uses a peer receipt identifying the reviewing slot and SHA.
4. The peer accepts the merged evidence. Acceptance closes the card Issue and releases dependents whose prerequisites are all accepted.

GitHub Pro supports auto-merge on private repositories. Native merge queues require an organization-owned repository that meets GitHub's eligibility conditions. A future auto-merge pilot must preserve the exact-head peer gate and verify how branch updates start CI. [Repository merge procedure](../../docs/github-work-tracking.md#pr-checks-reviewed-head-merges-and-plan-restrictions) · [GitHub auto-merge](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/automatically-merging-a-pull-request) · [GitHub merge queues](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)
