# GUI3 execution plan · Iteration NNNN · {objective}

**Outcome.** Describe the change and what someone can observe when it works.

**Baseline and inputs.** Link the starting commit on `main` and the exact files, versions or artifacts available at dispatch.

**Dispatch revision.** After the planning PR merges, give each executor the merge SHA and links at that revision to this plan, their prompt and their initial output. Keep the entire assignment directory in every link, including a named follow-up if applicable.

**Coordination.** Name the planner, planning branch and integration owner. Identify the work branch or slot PRs for delivery and the Git writer in a shared checkout. State whether the request covers planning alone or implementation and publication.

## Assignments

Use one to four rows for slots 01–04. Reserve each literal file or directory for one writer and copy the exact write set into that slot's prompt. In the copied plan, turn each slot's prompt and output paths into relative Markdown links.

| Slot and owner | Pinned input and first action | Owned paths and deliverable | Acceptance and recipient | Filed records |
| --- | --- | --- | --- | --- |
| 01 · {owner} | {source or revision} · {action} | {paths} · {output} | {command and expected result} · {recipient} | `prompts/01.md` · `outputs/01.md` |

**Dependencies.** Name any later step, its prerequisite commit or evidence and who resumes it. Identify the current owner of each shared file.

## Integration and closeout

List the integration order, root and affected checks, and the owner of each failed check. Merge the plan, runnable prompts and pending outputs to `main` before dispatch. Give each executor the three GitHub permalinks at the planning merge SHA.

After execution, merge the implementation and completed slot outputs to `main` through the work PR or slot PRs. Link the implementation commits, checks, observed results and remaining owners in those records.
