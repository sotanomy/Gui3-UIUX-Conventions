# GUI3 execution plan · Iteration NNNN · {objective}

**Outcome.** Describe the change and what someone can observe when it works.

**Baseline and inputs.** Link the starting commit on `main` and the exact files, versions or artifacts available at dispatch.

**Coordination.** Name the planner, plan branch and integration owner. State whether each executor has its own checkout or who handles Git in the shared checkout. Record whether the request covers planning alone or implementation and publication.

## Assignments

Use one row per active slot (01–04). Reserve each write path for one owner. Identify the pinned input and first useful output that each executor can produce immediately.

| Slot, owner and state | Pinned input and first action | Owned paths and deliverable | Acceptance check and handoff recipient |
| --- | --- | --- | --- |
| 01 · {owner} · ready | {source or revision} · {action} | {paths} · {output} | {command and expected result} · {recipient} |

**Dependencies.** Name any later step, its prerequisite commit or evidence and who resumes it. Identify the current owner of each shared file.

## Integration and closeout

List the integration order, root and affected checks, and any post-merge verification. Name the person or slot that resolves a failed check. The planner puts the first plan commit's permalink in the draft PR before assigning work.

After execution, record the actual slot commits, observed results, remaining work and owners. Link the tracking PR for handoffs, CI and merge status.
