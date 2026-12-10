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

**Dependencies.** Name each producer, recipient, expected revision or evidence and resumption event. Give each required check an ID in the prompt and its matching output row. Identify the owner of each shared file.

**Research pool, when used.** Link the manifest, queue branch and card Issues. Name the curator and workers, the card key, counting unit, canonical filing convention and evidence needed for acceptance. Reserve the shared comparison file for the curator and a separate static write set for each worker. A winning claim adds that card’s evidence directory to the worker’s scope until submission or release.

## Integration and closeout

List the integration order, root and affected checks, and the owner of each failed check. Merge the plan, runnable prompts and pending outputs to `main` before dispatch. Give each executor the three GitHub permalinks at the planning merge SHA.

Use each slot Issue for acknowledgment and return. Locate a return by Issue, PR, commit or any remote branch name. Verify the full tested SHA, the immutable output and every required receipt before closing the slot. Keep partial results and the next owner visible on the open Issue. For a pool, link the final board commit, accepted evidence and totals from the closeout on `main`.
