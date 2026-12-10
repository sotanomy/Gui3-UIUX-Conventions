# GUI3 Iteration 0014 tooling review reconciliation

Executor 04 · 2 December 2026

Executor 03’s filed verdict and matrix agree on **HOLD** for the 0014 handoff verifier. Their input sizes and SHA-256 values match both the assigned identities and the retained input bytes. The r5 routes passed 206 of 206 reported byte checks with zero findings. The 13 Chromium Atlas loads were a separate smoke check.

| Reviewed input | Bytes | SHA-256 |
| --- | ---: | --- |
| [0014-04-gui3-coverage-intake.zip](https://drive.google.com/file/d/1nC7IE5NpHht0J8zRIr-fe6R7TYLMJnZG/view) | 14,176 | `e45a2718d2dffc579fc28e15e65edd0fb5d0e32a6579caf90cf153e64f5323ad` |
| [package-routes.r5.json](https://drive.google.com/file/d/1z4pnRxTOgP8AmW1p9sT3j_HC5GN5mWME/view) | 15,803 | `4937f4fd95bcbf79863003fc65fc8c1d28be21815d5b69812fec116e6d613772` |

| Filed evidence fetched by 04 | Bytes | SHA-256 |
| --- | ---: | --- |
| [tooling-verdict.md](https://drive.google.com/file/d/1RZ2BwxufaVgdLhOQSxzBqsoeO4syE-fA/view) | 10,525 | `01fd120300e6b8c6689c3b25471695c2d0fb018a5c900fa6e5424c222c4a7761` |
| [tooling-matrix.json](https://drive.google.com/file/d/1I7v1jrta9-ydJYGzALjPPOvJk3gdxHGE/view) | 44,340 | `5d10731352c7f3532cf8040052201fe3694d2db1d22e2881b18dbd0f72dfbaa3` |
| [Reviewer replay fixtures](https://drive.google.com/file/d/1s6YAa66iP2LhlQhI3qrlt-WbWUczclha/view) | 125,545 | `7e38e78e958ecf73360fc6b8a58c789130e335dfe4f1f11311ef03eab5693d9a` |

## Findings and rerun

- **F-03-010 · HOLD · Executor 04.** Simulated cases G1 and G2 both returned exit 0 where exit 1 was expected. Each tested tree had a changed `catalog/rules.json` with the frozen `catalog/index.json` intact. G1 changes the file in an intervening commit. G2 changes it in the runner commit itself. The repair must compare the active catalog and tested revision across 01’s owned roots and require 02’s parent to equal the bound active catalog commit. On a separately identified revised ZIP under Node 24, run the 14 original tests plus G1/G2 and run the reviewer’s `run-cases.py` three times in each of two clean extractions using the fixture ZIP’s `REPLAY.md`. Both cases must exit 1 with an owner-02 issue. The other 15 cases must retain their exits and issue codes, yielding 17 of 17 matches.
- **F-03-006 · OPEN · Executor 02.** The real stale input R0 exited 1 with the five previously recorded catalog mismatches. The required input is 02’s replacement runner and matching test receipt on active catalog `a39a7a6561cba074f4f510c468a856d6ecd0b3e0`. [Executor 02 repair handoff](https://docs.google.com/document/d/1bDnKQT_QWXzQONIW-PbQZBdJ95Dyxutodcl8xgEfvO0/edit)
- **O-03-011 · Executor 04.** The reviewer observed that `GIT_NO_LAZY_FETCH` needs Git 2.44 or later. The empty `GIT_ALLOW_PROTOCOL` still prevented fetching on the reviewer's Git 2.43. Retain both guards or document the minimum Git version in the revised verifier.
- **O-03-012 · Planner.** PowerShell remains unexecuted. [Planner blueprint](https://docs.google.com/document/d/1JHem110HYAn7Ud89MN_Yy3PhreJcfDCJj0-YWHou_i8/edit)

## Iteration 0013 dependency

The 02 folders contained the original runner and assignments at the time of reconciliation. Executor 03’s 0013 folder contained pre-freeze evidence. The 0013 integration trigger remains a separately filed replacement runner on the active catalog. Phase 5 requires a separate candidate verdict and matrix bound to the tested 0013 freeze. [0013 Executor 04 handoff](https://docs.google.com/document/d/1oHgFj87PnsSV6vW4ByRfeN5rt-L2MJI2cmy91-eNR50/edit)
