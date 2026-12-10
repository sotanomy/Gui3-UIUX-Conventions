# GUI3 Iteration 0007 final integration

**ACCEPT for local adoption of the staged release checker.** The independently reviewed candidate checks r4 with the corrected v2 inventory. The published consumer edition is still r4. This decision supersedes the earlier pre-integration HOLD for Executor 02’s original candidate.

[Download the candidate Git bundle](https://drive.google.com/file/d/1fCWE3JtcYzezd6qOlduuNhG_gWxsB7EL/view) · [Local Git and verification commands](https://drive.google.com/file/d/17iTxrpUNNwNgVrh8gBOZAWkrwlmOaBxX/view) · [Final independent verdict](https://drive.google.com/file/d/1d_TZqoWBq1EImgJZKvxiM4P2ocKQLP4a/view) · [Independent test matrix](https://drive.google.com/file/d/1LXPQoDecMmyzydz8AQzav8GKt_PG-Grb/view)

## Reviewed source

| Record | Value |
|---|---|
| Review branch | `refs/heads/iteration/0007-verified-release-checker` |
| Published r4 ancestor | `e380dee70a7cf0b79faef1154e102bcf8c19345c` |
| Accepted Executor 02 parent | `dc63dd37e0119723065f63fdf8ad3fdce2add024` |
| Integrated commit | `16a746aec5b0225f3a33c6a2b7e3da401d70457e` |
| Integrated tree | `facde3e0e221abe9e064ffc7116d95a394e3c104` |
| Downloaded candidate bundle | 22,169,359 bytes. SHA-256 `8a2e522fd78b3089cff67d808aacf095b0c22fba1997644243a7b90e38e6f082` |

The integration commit updates the operator instructions with a detached local worktree and separate directories for the release files and the two independent control inputs. The bundle is self-contained and retains the genuine r4 tag and ancestry. The historical r3 helper is byte-identical.

## Rehearsal

| Check | Observed on the integrated commit |
|---|---|
| Fresh local clone | Bundle opened on the review branch at the expected commit and tree. The working tree was clean before and after the checks. |
| Existing repository contracts and tests | All 13 package identities passed the repository check. Five of five root tests passed. |
| Verifier-specific tests | 12 of 12 repository tests passed, including receipt selection and a stale or absent Drive observation. |
| Pristine r4 | Public `npm run verify:release` exited zero with the corrected v2 pair. The three released artifacts, published checksum receipt and both separate controls retained their original hashes. |
| Independent real-r4 regression through npm | 13 of 13 cases passed in isolated network namespaces. The known-good release passed, and all 12 controlled defects produced their expected diagnostic. |
| Independent final replay | Executor 03 verified 28 of 28 cases on a separate fresh clone at the integrated commit. This covers the real r4 profile, the original miniature fixture and two supplementary failures. |
| Strict shared host | A fresh offline install used all 19 local tarballs. Charts, Tree, Table and Forms shared Containers alpha.3. The published smoke passed tree projection, numeric-ID selection, chart brushing, numeric validation and simultaneous React rendering. |
| Live release filing | The four r4 downloads and the Charts and bridge tarballs were downloaded again and SHA-256 matched. Drive listed 106 children across 20 in-scope folders with no membership drift. The Charts folder contained the single registered bridge. |

Linux x86-64, Python 3.12, Git 2.56, Node 24 and npm 11 were exercised for this rehearsal. The independent verifier used a second fresh checkout. Native Windows remains untested. Use the supported npm workflow in the operator guide; a direct Python invocation with the isolated `-I` option suppresses imports of adjacent helper modules.

The superseded v1 inventory contains historical path assumptions and correctly returns a content discrepancy. To repeat the r4 rehearsal use `selection-r4-v2.json` and `drive-inventory-v2.json` obtained through the approved inventory handoff. They are distributed separately from the source candidate. The current edition and package selection are available in [Latest Standard/releases](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM).
