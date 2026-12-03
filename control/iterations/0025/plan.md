# GUI3 execution plan · Iteration 0025 · Merge gate and repair ownership for pool PRs

**Outcome.** A maintainer can run one read-only command for a pool card and get either the exact merge command for its reviewed PR head or every reason to hold. The hold reasons are stable codes that the repair transition and the later rehearsal reuse. This iteration implements the [workflow tooling milestone](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/7) one Issue at a time from the [control plan](../../project-plans/agent-workflow.md).

**Baseline and inputs.** Start from [main at cbd4ef4](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/cbd4ef49a0ed55b28879d2b234bf2627bf481443). The inputs are the queue tool [`pool.py`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/cbd4ef49a0ed55b28879d2b234bf2627bf481443/skills/gui3-plan-and-dispatch/pool.py), the four jobs in [`check.yml`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/cbd4ef49a0ed55b28879d2b234bf2627bf481443/.github/workflows/check.yml), the [reviewed-head merge procedure](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/cbd4ef49a0ed55b28879d2b234bf2627bf481443/docs/github-work-tracking.md#pr-checks-reviewed-head-merges-and-plan-restrictions) and the live [0024 manifest](../0024/pool.json) and [queue board](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/1306f1405633a1fdcdeef79e31f5418323611659/control/iterations/0024/board.md). No peer receipt has been filed on any pool PR yet, so slot 01 defines its format.

**Dispatch revision.** After the planning PR merges, give each executor the merge SHA and links at that revision to this plan, their prompt and their initial output.

**Coordination.** A Claude Code planning session filed this plan on branch `ccr-e9bfe576-zy4i9w`. The repository coordinator owns integration, the iteration index, the planning skill and the control plan. Each slot delivers through its own `work/0025-SS-…` PR that references its Issue. This request covers planning only. Implementation starts when the coordinator names an executor on the slot Issue.

## Assignments

| Slot and owner | Pinned input and first action | Owned paths and deliverable | Acceptance and recipient | Filed records |
| --- | --- | --- | --- | --- |
| 01 · Executor named at dispatch · [Issue #91](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/91) | Planning merge · build an offline fake of the GitHub reads listed in the prompt and a permitted fixture | `skills/gui3-plan-and-dispatch/merge_gate.py`, `tests/test_pool_merge_gate.py` · a read-only merge decision with stable hold codes | `python3 -m unittest discover -s tests -p test_pool_merge_gate.py` passes, and a live replay on the 0024 queue holds without writing · coordinator on #91 | [Prompt](prompts/01.md) · [Output](outputs/01.md) |

**Dependencies.** Slot 01 starts from the planning merge with no prerequisite. It reads `pool.py` without changing it, using only `validate_manifest`, `Pool.snapshot()` and the `state`, `slot` and `pr` fields of each card row. The hold codes `checks-failed`, `changes-requested` and `conflict` are the repair reasons for [#92](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/92). [#93](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/93) waits for #91 and #92 to close, and the coordinator files it later through a planning amendment.

## Integration and closeout

Review each slot PR at its head, check the four `Repository checks` jobs and merge with `gh pr merge --merge --match-head-commit`. Run `python3 -m unittest discover -s tests -p test_iteration_records.py` and the slot's acceptance commands on `main` after each merge. The coordinator then adds the merge gate to the planning skill and records the result in the control plan.

Use each slot Issue for acknowledgment and return. Verify the full tested SHA, the immutable output and every required receipt before closing the slot. Keep partial results and the next owner visible on the open Issue.
