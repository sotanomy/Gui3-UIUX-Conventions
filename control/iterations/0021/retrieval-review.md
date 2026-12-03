# Carbon's retrieval review · Iteration 0021

## What the baseline shows

At [`d894011`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/tree/d8940116cdb56ea9b34d173b683190c7da78c247), the 500 KiB size-only scan finds 346 files and 10,025,592 bytes under `control/iterations/`. Applying the indexer's path, Git mode and UTF-8 checks leaves **336 files and 9,280,252 source bytes** there, out of 4,071 eligible files across the repository. These measurements precede the runtime credential-content exclusion.

Among eligible HTML and CSS blobs of at least 256,000 bytes, 17 distinct Git blob IDs have extra copies. Their 23 additional paths account for 9,224,498 repeated source bytes. A live eight-hit query about embedded icon fonts returned seven distinct bodies. Duplicate frequency across other searches remains unmeasured.

Live queries returned zero hits for both `--dir packages` and `--dir control/iterations/0020`. The previous filter requires equality with the stored one- or two-component partition key. The repository already contains files in both requested scopes.

## Decisions

| Proposal | Decision for this iteration | Reason |
| --- | --- | --- |
| Ignore generated artifacts and collapse mirrors | Track explicit ignore rules, reconcile old rows and deduplicate exact passage bodies before taking the requested result count. | A blanket HTML, CSS or JSON ban would hide authored specifications and runnable source. Matching Git bytes and passage bodies gives repeatable evidence. |
| Search arbitrary directories | Support directory boundaries at every depth and retain partition pruning where the stored key permits it. | A selected iteration and all packages are legitimate scopes. Literal path characters must stay literal in a database expression. |
| Report branch and sync drift | Report the completed index revision and flag changed indexed paths. Offer a local-only search over staged, unstaged and untracked changes. | A three-dot diff starts at a merge base. Comparing the indexed tree directly to the checkout also catches a file changed only on the indexed side of a branch split. |
| Add section context and output status | Reconstruct both chunk formats from the committed blob. Tag pending outputs and make their visibility selectable. | Agents need the published pending record for active work and a completed-record filter for historical evidence. |
| Add tier, kind and iteration filters | Expose these selectors against the existing collection. Reconsider physical scalar fields if selective queries need lower latency or higher recall than the measured implementation provides. | The current schema has dynamic fields disabled. A new collection and cutover add operational cost and require separate acceptance. |
| Batch private searches | Embed a query batch together and dispatch one hosted workflow. Preserve a distinct ordered result group for each query and verify every reference against Git. | Runner startup is shared. The single-query JSON contract and historical Check readback remain important to existing agents. |

The [plan and slot outputs](plan.md) trace these decisions to the implementation, measured migration and live checks.
