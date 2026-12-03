# Iteration 0022 · Repository tooling and Control

A maintainer should be able to answer four questions from a checkout. Can this npm version test the packed Tokens consumer? Which Issue and PR belong to this slot? Which Git tree produced this artifact? Which revision did Zilliz actually index?

**Baseline.** Start from the integrated [0021 closeout](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/b11a9c2551b69494ccf6e44b27f4fe4099040dfe/control/iterations/0021/repository-operations/plan.md) on [main at b11a9c2](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/b11a9c2551b69494ccf6e44b27f4fe4099040dfe). Slot 01 found that npm 12 changed the pack report shape. Slot 02 replayed four Issue IDs using GitHub calls. Slot 03 verified a downloaded artifact against GitHub and its build log. Slot 04 checked the Zilliz checkpoint and launched hosted searches to verify its handoff. The new work turns each of those manual steps into a repeatable check.

**Dispatch.** This PR publishes four assignments and four pending outputs. All first actions can run in parallel. Each executor uses the merge commit of `plan/0022-repository-tooling-control` as its dispatch revision. The coordinator supplies permalinks to that commit, owns the plan, integration and iteration index, and handles all Git writes in a shared checkout. Each prompt lists its exclusive write paths.

| Slot | First action | Result to verify | Assignment and handoff |
| --- | --- | --- | --- |
| 01 · Tokens packaging | Run the current packed-consumer check and compare npm 10/11 and npm 12 pack reports. | The real offline install and 100-role/export probe pass on both report shapes. | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Iteration tracking | Resolve the four closed 0021 Issues and the new 0022 Issues by exact assignment key. | A repeatable tracker reports the same milestone and Issue IDs on replay, including closed records and native Issue forms. | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Tokens artifact verification | Download a successful main build and a PR build with their GitHub artifact metadata. | One command verifies the ZIP, tarball and Git provenance and identifies the tested main revision or PR test merge. | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · Index verification | Compare a main push run's event SHA, checked-out SHA and Zilliz checkpoint with a hosted search result. | A maintainer can read one receipt for the requested revision and verify a returned Control record at the actual indexed SHA. | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

**Handoffs.** Slot 02 gives the coordinator the Issue map for each work PR. Slot 03 can verify historical artifacts immediately and consumes slot 01's new build run for its final live example. Slot 04 uses existing records for fixtures and waits for the coordinator's main merge for the hosted receipt. Slot 01 owns contributor guidance for the packed-consumer check, slot 03 owns artifact guidance, and slot 04 owns the index workflow.

**Integration.** Use scoped `work/0022-SS-…` PRs with the matching Issue and output. Run `npm run doctor`, `npm run check`, `npm test`, `npm run verify:release:test` and the full Python suite with the index dependencies. Review each PR at its tested head. The coordinator verifies the four outputs on main, the automated push sync, the actual Zilliz checkpoint and a scoped search. File the build, tracking and search links in the closeout. [Contributor workflow](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/b11a9c2551b69494ccf6e44b27f4fe4099040dfe/CONTRIBUTING.md)

## Returned assignments

| Slot | State on main | Evidence or next receipt |
| --- | --- | --- |
| 01 · Tokens packaging | Merged | [PR #27](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/27) verified the offline consumer on npm 10, 11 and 12. [Output](outputs/01.md) |
| 02 · Iteration tracking | Merged, live replays verified | [PR #64](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/64) (`e88eb49`) delivered `tools/repository/iteration-tracking.py` and verified idempotent replays on `0021/repository-operations` and `0022`, closing [Issue #24](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/24). [Output](outputs/02.md) |
| 03 · Artifact verification | Implementation merged, live checks verified | [PR #28](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/28) and [PR #29](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/29) delivered the verifier and verified the slot 01 build, the verifier PR and its main push, including independent local rebuilds. [Output and digests](outputs/03.md) |
| 04 · Zilliz receipts | Merged, live sync and hosted search verified | [PR #53](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/53) (`5bcde1d`) and [PR #62](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/62) (`bd3d6a2`) published `rag-index-receipt` artifacts from `sync-rag.yml` and verified `exact`, `covered` and `--hosted` Control handoffs, closing [Issue #26](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/26). [Output](outputs/04.md) |

All four slot outputs are complete on `main`, and [Milestone #2](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/2) is closed (`0` open, `11` closed).
