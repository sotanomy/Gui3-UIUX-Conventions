# GUI3 execution plan · Iteration 0025 · Merge gate and repair ownership for pool PRs

**Outcome.** A maintainer can run one read-only command for a pool card and get either the exact merge command for its reviewed PR head or every reason to hold. The hold reasons are stable codes that the repair transition and the later rehearsal reuse. This iteration implements the [workflow tooling milestone](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/7) one Issue at a time from the [control plan](../../project-plans/agent-workflow.md).

**Baseline and inputs.** Start from [main at cbd4ef4](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/cbd4ef49a0ed55b28879d2b234bf2627bf481443). The inputs are the queue tool [`pool.py`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/cbd4ef49a0ed55b28879d2b234bf2627bf481443/skills/gui3-plan-and-dispatch/pool.py), the four jobs in [`check.yml`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/cbd4ef49a0ed55b28879d2b234bf2627bf481443/.github/workflows/check.yml), the [reviewed-head merge procedure](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/cbd4ef49a0ed55b28879d2b234bf2627bf481443/docs/github-work-tracking.md#pr-checks-reviewed-head-merges-and-plan-restrictions) and the live [0024 manifest](../0024/pool.json) and [queue board](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/1306f1405633a1fdcdeef79e31f5418323611659/control/iterations/0024/board.md). No peer receipt has been filed on any pool PR yet, so slot 01 defines its format.

**Dispatch revision.** After the planning PR merges, give each executor the merge SHA and links at that revision to this plan, their prompt and their initial output.

**Coordination.** A Claude Code planning session filed this plan on branch `ccr-e9bfe576-zy4i9w`. The repository coordinator owns integration, the iteration index, the planning skill and the control plan. Each slot delivers through its own `work/0025-SS-…` PR that references its Issue. The original planning handoffs are published in [PR #96](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/96). The coordinator has dispatched slots 01 and 02. This amendment also dispatches a board worker and a dependent rehearsal. The authorized milestone covers tooling, with fixtures for research-card transitions.

## Assignments

| Slot and owner | Pinned input and first action | Owned paths and deliverable | Acceptance and recipient | Filed records |
| --- | --- | --- | --- | --- |
| 01 · Executor named at dispatch · [Issue #91](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/91) | Planning merge · build an offline fake of the GitHub reads listed in the prompt and a permitted fixture | `skills/gui3-plan-and-dispatch/merge_gate.py`, `tests/test_pool_merge_gate.py` · a read-only merge decision with stable hold codes | `python3 -m unittest discover -s tests -p test_pool_merge_gate.py` passes, and a live replay on the 0024 queue holds without writing · coordinator on #91 | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Executor named at dispatch · [Issue #92](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/92) | Planning merge · reproduce two concurrent repair requests on one Review card with the existing fake GitHub | `skills/gui3-plan-and-dispatch/pool.py`, `tests/test_research_pool.py` · a `repair` command that moves a Review card back to one owner with its original PR | `python3 -m unittest discover -s tests -p test_research_pool.py` passes, and the live 0024 board still reads byte-for-byte · coordinator on #92 | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Rehearsal executor · [Issue #93](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/93) | Merged #91 and #92 · use their real gate and transitions against a synthetic queue | `tests/test_pool_merge_rehearsal.py`, `docs/github-work-tracking.md` · reproduce stale review, repair, independent progress and dependency release | Offline integration tests, four PR jobs and documented reproduction · coordinator on #93 | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · Board tooling executor · [Issue #97](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/97) | Amendment merge · model two staggered sessions against one scoped milestone | `tools/repository/board-next.py`, `tests/test_board_next.py` · dependency-aware next action and atomic, resumable claim | Offline contention, incomplete and completed states, read-only live milestone report and four PR jobs · coordinator on #97 | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

**Dependencies.** Both slots start from the planning merge with no prerequisite and can run in parallel. Slot 01 reads `pool.py` without changing it, using only `validate_manifest`, `Pool.snapshot()` and the `state`, `slot`, `pr` and `released` fields of each card row. Slot 02 is the only writer of `pool.py` and keeps those names. Slot 01's hold codes `checks-failed`, `changes-requested` and `conflict` are slot 02's repair reasons.

The two slots share one rule about authors. A repair is a `Doing` lease that keeps the original PR, and a takeover moves the earlier owner's attempt into `released`. Both slots therefore treat the current slot and every released slot as authors when they check reviewer independence and output scope. `pool.py` is also the runnable tool for the live [0024 queue](../0024/plan.md#board-workflow), which belongs to the 0024 coordinator. The coordinator hands `pool.py` to slot 02 for this change and confirms that on #92 at dispatch. 0024 workers stay on their pinned runnable revision until the coordinator publishes a new one on their slot Issues. [#93](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/93) waits for #91 and #92 to close. Its executor starts from the merged implementations and the slot 03 prompt published by this amendment. Slot 04 starts independently. The coordinator owns the dispatch manifest, the board entry point in the planning skill, and integration.

## Integration and closeout

Review each slot PR at its head, check the four `Repository checks` jobs and merge with `gh pr merge --merge --match-head-commit`. Run `python3 -m unittest discover -s tests -p test_iteration_records.py` and the slot's acceptance commands on `main` after each merge. The coordinator then adds the merge gate and the repair command to the planning skill and records the result in the control plan.

Use each slot Issue for acknowledgment and return. Verify the full tested SHA, the immutable output and every required receipt before closing the slot. Keep partial results and the next owner visible on the open Issue.


## Continuing a board session

The coordinator maintains [dispatch.json](dispatch.json) on main. Each task binds its native Issue to a planning PR, numbered assignment and unique work branch. For slots 01 and 02, PR #96 is the planning pin. Slots 03 and 04 use the amendment PR. Keep the pin for the assignment even if the work base advances for a prerequisite. Only a merged planning PR authorizes its listed paths.

The first available authorized session can publish a stranded plan branch, complete its checked PR and file the dispatch. Reuse the original branch and preserve authorship. An executor runs the scoped checks, opens or updates the slot PR, files the tested revision and output, and scans the same milestone again. An available session can review eligible work or reconcile a merged return. While CI or an active predecessor can make progress, wait and rescan. Report any genuinely external blocker with its Issue, the failed operation, who can resolve it and the event that resumes work. The milestone finishes when every Issue has verified delivery.

## Work PRs and receipts

| Slot | Work PR | Filed outcome |
| --- | --- | --- |
| 01 | [#101 · Reviewed-head merge gate](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/101) | [Gate tests, closed-PR replay and CI](outputs/01.md) |
| 02 | [#99 · Single repair owner](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/99) | [Contention tests, historical queues and CI](outputs/02.md) |
| 03 | [#108 · Integrated rehearsal](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/108) | [One synthetic queue from conflict through dependent release](outputs/03.md) |
| 04 | [#107 · Continuous board dispatch](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/107) | [Ownership, dependency and completion evidence](outputs/04.md) |

New sessions start from the [active tooling iteration](../../project-plans/agent-workflow.current). [Shared worker prompt](../../../skills/gui3-plan-and-dispatch/SKILL.md#start-from-a-project-board)
