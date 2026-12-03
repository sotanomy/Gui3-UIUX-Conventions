# GUI3 execution plan · Iteration 0019 · Publish agent plans on GitHub

**Objective.** Give every agent entering this repository a shared way to find its assignment, verify how to use private code search and carry a planned change through review.

**Starting revision.** [`main` at `20f6dace`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/tree/20f6dace4a2afe27164ae8af6f7984ce7991fda3). The [planner](../../prompts/planner.txt) and [executor](../../prompts/executor.txt) already assign disjoint work in up to four slots. The [search guide](../../docs/code-search.md) describes the deployed Gemini and Zilliz workflows.

**Publication and ownership.** The coordinating planner owns this plan and branch `plan/0019-github-agent-workflow`. Its first commit contains this file alone. Push that commit, open a draft pull request against `main`, verify the plan at the pushed SHA and give both executors that permalink and the PR. The user has requested implementation and publication of the rules in this repository.

## Parallel assignments

Two slots can start from the same published plan. Both report to the planner. The planner is the only Git writer in this shared checkout and commits each slot's files separately.

| Slot | First action and owned files | Deliverable and acceptance |
| --- | --- | --- |
| 01 · Planning skill | Compare the [planner](../../prompts/planner.txt) and [executor](../../prompts/executor.txt) with the [existing slot rules](../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md). Own `skills/`, the new `.agents/skills/gui3-plan-and-dispatch/` entry and those two active prompts. | A discoverable skill and reusable plan template let a fresh executor find the draft PR, open its pinned plan, identify its scope, verify its work and hand it back. The existing package skills point to that workflow. |
| 02 · Search credentials | Read the [index workflow](../../.github/workflows/sync-rag.yml) and [search workflow](../../.github/workflows/search-rag.yml) at the starting revision. Own `docs/code-search.md`. | Document the GitHub Actions Secrets settings path and the three names the workflows read. Run a search through the public CLI entry point and report an actual source match. Keep credential values out of every handoff. |

The planner owns the root agent instructions, repository and Control entry points, PR template and thin instructions for Claude, Gemini and Copilot. It reviews both handoffs after the independent work. If an assignment needs another writer's files, return the dependency to the planner before editing them. On interruption, resume the same slot from the PR and the last published commit.

## Integration and acceptance

1. Record the output, verification command, observed result and remaining work for each slot in the tracking PR. Verify the changes from each tool's entry point through to the same skill, numbered plan and credential instructions.
2. Check local links, skill metadata and the three secret bindings in both workflows. Run `npm run check`, `npm test` and the existing search tests. Review the GitHub build on the integration commit.
3. Record closure in this plan, push the implementation and complete the PR after its checks pass. After merge, verify the main-branch index run and use a scoped semantic query to retrieve the newly published guidance.

**Dispatch state.** Both slots are ready at publication. The draft PR will carry the immutable plan link, work in progress and verification results.
