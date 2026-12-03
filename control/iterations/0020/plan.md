# Iteration 0020 · File executor prompts and outputs on main

**Objective.** An agent can open a numbered folder on `main`, read the plan and its assigned prompt, and return to the same folder for the verified output. These records become searchable through the existing main-only Zilliz index.

**Starting revision.** [`main` at `b4c0118`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/tree/b4c0118714af8e716b94e0981710f844e33a11a0). Iterations 0001–0018 have imported plans and working files. Iteration 0019 has a [filed plan](../gui3-execution-plan-iteration-0019-github-agent-workflow.md) and [verified PR handoffs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/7).

**Publication.** The planner commits this plan first on `plan/0020-main-iteration-records`, then files both assignment prompts and pending output records in this folder. Merge that planning PR to `main` and verify its files at the merge SHA before dispatch. A subsequent `work/0020-main-iteration-records` PR carries the implementation and completed outputs. The planner is the Git writer for the shared checkout.

| Slot | First action and owned work | Acceptance and destination |
| --- | --- | --- |
| 01 · Planning skill | Read the active skill and planner/executor prompts. Revise the skill, templates and prompts to publish a complete numbered folder to `main` before dispatch. | A fresh agent can discover its prompt and file its verified output using the documented paths. [Assignment](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Iteration records | Inspect the original filed iterations and PR #7. Build the directory index and file the evidenced assignments and outcomes for 0019 beside its historical plan. | All 20 iterations are reachable. The 0019 records distinguish a reconstructed assignment from a verbatim transcript and link actual slot commits and verification. [Assignment](prompts/02.md) · [Output](outputs/02.md) |

The slots can begin together from the planning merge SHA. Each executor writes only its assigned paths and its own output. Return scope conflicts to the planner. On a retry, reopen this folder at the dispatch revision and read the latest output on `main`.

## Integration

The planner updates the repository entry points, contribution and search guides, PR template and an automated layout check. Keep the original imported files and their hashes intact. Verify local links, the new slot records, the root checks and search tests. After merging the work PR, verify the GitHub build, Zilliz sync and ranked retrieval of a filed prompt and completed output at the merged revision.
