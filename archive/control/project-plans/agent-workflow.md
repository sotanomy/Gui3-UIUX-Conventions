# Agent workflow tooling

This is the coordinator's plan for operating the workflow tooling milestone in the shared GitHub Project. It covers the rules, tools and skills used to dispatch work, assess a PR and recover a failed review. Its baseline is [main at 8d6b75d](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/8d6b75d1b6ccb05a8162de837a82351e99aae2ae). The active research iteration assigns ownership of planning and shared tooling to the coordinator. [Coordinator scope](../iterations/0024/plan.md#board-workflow) · [GUI3 Work Tracking](https://github.com/users/duongtu-codex/projects/3)

[Workflow tooling board](https://github.com/users/duongtu-codex/projects/3/views/9) · [Current tooling milestone](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/8)

## What a session receives

Give every session the same [board worker prompt](../../skills/gui3-plan-and-dispatch/SKILL.md#start-from-a-project-board). Sessions may start at different times. The board shows tooling Issues across milestones. The active iteration pointer selects the current manifest, which binds each Issue to a work branch and a merged planning PR. Native Issue dependencies control eligibility. Double-check an open PR or an unfiled output before closing an Issue. [Active iteration](agent-workflow.current) · [Current dispatch manifest](../iterations/0026/dispatch.json)

```sh
git fetch origin main
iter_dir=$(git show FETCH_HEAD:control/project-plans/agent-workflow.current)
python3 tools/repository/board-next.py "$iter_dir"
```

The coordinator recovered the original planning branch after the planners filed Issue comments and stopped. The planning PR retained the original commits and published the execution pins. The later amendment added the dependent rehearsal and the next-action command. [Original handoff](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/91#issuecomment-7378610738) · [Original planning PR](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/96) · [Planning amendment](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/98)

## Current assignments for staggered sessions

Native [milestone 8](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/8) files the independent Project synchronizer, branch handoff and wait command, plus a rehearsal that depends on all three. Each worker claims a task when its session starts. The numbered outputs hold that task’s acceptance checks and eventual return. [Planning PR #106](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/106) · [Iteration 0026](../iterations/0026/plan.md)

## Iteration 0025 returns

| Assignment | Prerequisites | Evidence |
| --- | --- | --- |
| [#91 · Reviewed-head merge gate](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/91) | Independent | [Gate checks and read-only live replay](../iterations/0025/outputs/01.md) |
| [#92 · Single repair owner](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/92) | Independent | [Contention, retry and backwards compatibility](../iterations/0025/outputs/02.md) |
| [#93 · Integrated rehearsal](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/93) | Verified #91 and #92 | [Repair, re-review and dependency release](../iterations/0025/outputs/03.md) |
| [#97 · Continuous board dispatch](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/97) | Independent | [Staggered sessions and milestone completion](../iterations/0025/outputs/04.md) |

## Current merge contract

1. Use the successful conditional update of the queue file as the claim receipt. The Project displays the resulting state.
2. Use a dedicated branch or worktree for each PR. Reference the card using `Refs #N`. The peer reviews the exact head and records findings there. A branch update changes the revision to review.
3. The maintainer checks Linux and Windows source checks, the Tokens build and pack job, and release-verifier and index tests before merging the reviewed head. A shared GitHub login uses a peer receipt identifying the reviewing slot and SHA.
4. The peer accepts the merged evidence. Acceptance closes the card Issue and releases dependents whose prerequisites are all accepted.

GitHub Pro supports auto-merge on private repositories. Native merge queues require an organization-owned repository that meets GitHub's eligibility conditions. A future auto-merge pilot must preserve the exact-head peer gate and verify how branch updates start CI. [Repository merge procedure](../../docs/github-work-tracking.md#pr-checks-reviewed-head-merges-and-plan-restrictions) · [GitHub auto-merge](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/automatically-merging-a-pull-request) · [GitHub merge queues](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)
