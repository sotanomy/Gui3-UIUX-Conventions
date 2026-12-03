# Iteration 0021 · Improve Zilliz retrieval from main

The retrieval work below shipped in [PR #11](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/11). The subsequent repository-operations work is complete. Its four slot PRs, final main build, r5 verification and hosted Zilliz results are linked in the [delivery record](repository-operations/plan.md#delivery-record) and [slot outputs](repository-operations/outputs/).

**Objective.** Make source and verified iteration handoffs easier to retrieve, retain deterministic Git verification during an in-place index update, and identify results that differ from the local checkout.

**Baseline.** [`main` at `d894011`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/tree/d8940116cdb56ea9b34d173b683190c7da78c247). Carbon's size-only scan counts 346 iteration files and 10,025,592 bytes before the indexer's other exclusions. The tree includes 494,369 bytes of replay JSON, a 492,731-byte patch and a 491,304-byte HTML blob present at three paths. The current query checks exact `top_dir`, uses a single query embedding and returns a single ungrouped result set. Hosted results are independently reconstructed from Git.

**Decisions.** Keep the existing collection, its main-only trigger and the private reference-only Checks transport. Reconcile policy changes against existing rows and reuse unchanged IDs. Retain pending slot records on GitHub and make their search visibility selectable. Deliver tier, kind and iteration filters from existing fields in this edition. A physical schema migration would need a measured performance case and a separately verified cutover.

| Slot | First independent action and owned delivery | Acceptance |
| --- | --- | --- |
| 01 · Index policy | Measure eligible paths and duplicate generated artifacts. Own the tracked ignore rules, the standard-library source policy and incremental sync/reconciliation. | Old derived rows retire after a successful replacement, retries reuse committed chunks, and authored specs and source stay eligible. [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Chunk context | Compare v1 row IDs and byte/line contracts on committed Markdown and code. Own deterministic chunking, contextual headings/symbols, status tags and legacy reconstruction. | Old and new references verify against the same blob, byte limits hold and useful source ranges survive. [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Retrieval | Reproduce exact directory filtering and mirror crowding. Own the direct search/CLI, directory and metadata filters, candidate deduplication and batched embeddings. | Umbrella and deep paths retrieve their intended files, statuses and filters work, and each query receives its own ranked hits. [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · Hosted searches | Trace a single workflow dispatch through its private GitHub Check. Own the Actions inputs, grouped references and hosted Git reader. | One dispatch serves multiple queries with ordered, content-free references and local hash verification, including legacy reads. [Prompt](prompts/04.md) · [Output](outputs/04.md) |

**Integration.** The coordinator owns Git writes in the shared checkout, the local worktree comparison, cross-module tests and the user guide. Publish this folder to `main` before dispatch. Merge the work through `work/0021-search-retrieval`. Verify the existing suite, legacy single-query JSON, batch grouping, local changes and the main-only sync. Record live query results, checkpoint and any external service limits in the work PR. Each slot writes its handoff in this folder.

## Delivery record

[Planning PR #10](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/10) published all four prompts and pending outputs at [`093489c`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/093489c97ace74feda8061948bb6e0ce2341ce0b) before dispatch. [Work PR #11](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/11) collects the source changes, completed outputs and post-merge service checks.

| Handoff | Delivered commit |
| --- | --- |
| [01 · Ignore rules and recovery](outputs/01.md) | [`ba02d43`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/ba02d439fdbea57e8205c911ee923de9058010b7) |
| [02 · Source context and Git verification](outputs/02.md) | [`6148e73`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/6148e73ccf511cc6d867d1e9e057f0a71e4e4cfe) |
| [03 · Directory and metadata searches](outputs/03.md) | [`fa5c6fa`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/fa5c6fac8a45ff9f49425c8dbee385ba988eaa86) |
| [04 · Hosted batches and historical clients](outputs/04.md) | [`7cac2cd`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/7cac2cd4abc46dced626c898f1cfd10b43d7edfe) |
| Checkout comparison, sync reporting and agent guidance | [`a65bdae`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/a65bdaecb455a273c6289d36539abcebbb51d73d) |

The four slots and integration passed 54 Python tests. The repository checks validated all 13 package identities, five source tests and twelve release-verifier fixtures. The 610 locally filed Drive records still match the recorded hashes. The [retrieval review](retrieval-review.md) records the original measurements. The [work PR](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/11) links the completed live sync and the queries run against it.
