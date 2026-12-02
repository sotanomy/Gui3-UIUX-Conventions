# GUI3 Iteration 0013 · Executor 04 pre-review disposition

**HOLD · 2 December 2026.** The replacement runner passed source intake on the active catalog. The assembled revision failed the N11 accessibility gate in both browsers, retained the N13 visual HOLD, and lacks an accepted provider for the remaining developer gates. Independent review and Phase 5 remain gated on an eligible freeze.

## Exact identity and source intake

| Item | Verified value |
| --- | --- |
| Released r5 tag, commit, tree | `release/repo-2026-12-01-r5` · `6db2fa4720dd21761ae8a3631e52c732efa4282a` · `a388390d65d9bb4f3720c91554321b701d8497e8` |
| Active catalog and sole runner parent | `a39a7a6561cba074f4f510c468a856d6ecd0b3e0` · tree `cd2a7bc5473b827d21be26988c7c2b947c599d46` |
| Runner and locally tested revision | `9146624aede89d62e8936964dddaf68a48de64d7` · tree `8a2f9d57300090dc57f4d5414cda4e1b03a500ee` |
| 01 catalog patch, 665,291 bytes | `80b8b2ee3d0c039018932fd35986d8ff76667c523b4a1b2df02a65e40c224bab` |
| 01 catalog manifest, 51,662 bytes | `b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958` |
| Catalog index, 19,123 bytes | `8617c8ceffca7fa2c0c52461d57ba80937cdede738e523d35dfcac2a0ce22751` · Git blob `b063b7d852f1599190546e8ab3f958b07e412f55` |
| 02 repair manifest, 29,280 bytes | `b91499a47bfe09dcc4fe18fa49bb340c6fa9b873ef36491bcd86115edef7e79d` |
| 02 runner bundle, 6,408,866 bytes | `5ff8f02c72dac50390285ede5fc06c6a06eef4228a5bfe1960fc02781496357a` |
| 02 raw patch, 8,651,770 bytes | `799dce88a5fa3e0dba882a28bda1b63e1b50e9024b9a974d8f2946e1acb7a23c` |

The two patches replayed in order with the filed committer identities, `commit.gpgsign=false` and `git am --committer-date-is-author-date`. Both commits and trees matched the published bundles. Reassembling the two Drive patch parts matched the decompressed patch byte for byte. All 13 entries in 02’s checksum manifest matched. The 71 added paths exactly matched 02’s manifest and stayed within the assigned runner roots, with zero drift under 01’s owned roots. The active-catalog ancestry check exited 0. 02’s declared tested commit and tree matched Git; both archived normalized full reports matched the separately filed report. The archived runs used Node 18 and recorded Firefox as blocked. The fresh runs below cover Node 24 and both engines. [02 repaired receipt](https://docs.google.com/document/d/15QoL5cu0_Mk0nmrjlxTXA7MkJsP7ppDpDv-Rq8vLE8o/edit) · [02 raw repair manifest](https://drive.google.com/file/d/1VzyU1J_0GyiEeOZGXvTR6mFCrvQYdmxn/view) · [02 repaired intake result](https://drive.google.com/file/d/1mF7fwpRsPJUbp-Jtgm9SSUW4QIRtKJyM/view)

## Applicable gates executed

Linux x86-64, Node v24.22.3, npm 11.19.1, Playwright Chromium 145.0.7632.6 and Firefox 146.0.1. The cache supplied the browser builds pinned by Playwright 1.58.2. Tracked and nonignored untracked Git status was clean after the runs.

| Gate or control | Exit | Observation |
| --- | --- | --- |
| Repository `npm run check`, `npm test`, `npm run verify:release:test` and catalog validator with negative controls | 0 each | Released commands and catalog validation passed |
| Reference `node verify-files.mjs`, `node run-tests.mjs`, `node run-browser.mjs` | 0 each | 230 files verified, 56 named tests passed, seven journeys and two axe scans passed in each engine |
| Incremental `node replay.mjs` | 0 | 17 tests passed, known missing-mapping negative control exited 1 as expected |
| Runner `npm test` with both engines provisioned | 0 | 8 tests passed, including all 26 contract controls and browser fault checks |
| Runner `npm run coverage:full -- --browsers chromium,firefox --out <fresh-dir>` | 1 twice | 26/26 contract controls passed. Chromium and Firefox each passed 12/13 journeys and failed N11. N13 remained HOLD. No required browser was blocked or skipped. |
| Runner no-change and missing-mapping controls | 0 twice, 1 twice | No change selected zero cases. The omitted snapshots mapping produced `GOV.COV.MISSING_MAPPING` and HOLD as expected. |
| Runner Tokens positive and `--expect-red` fault controls | 0 twice, 1 twice | The deliberate fault produced the expected failing assertion. |
| Git-only impact controls, using disposable probe commits | alpha.5 0 twice, alpha.3 1 twice, unknown scope 1 twice | alpha.5 selected Containers alone and passed. The alpha.3 compatibility path selected Containers, Charts, Forms, Table and Tree and reached the N11 failure. Unknown scope selected the full profile and reached the existing browser blockers. |

Each pair of normalized reports was byte-identical. The full-run report SHA-256 is `44227f43b14a1462b3ebc158ff14e749dbd4454b70497a7e337a0203e624e94c`. The individual browser runs are direct local evidence. The disposable Git changes and packed contract fault cases are controlled local fixtures.

## Blocking controls, owners and reruns

| Gate | Exact observation | Owner and recovery |
| --- | --- | --- |
| **N11 accessibility · FAIL** | `N11.BOUNDARY.SPARSE_ZERO_VS_NULL` reported `FINDING.UI.AXE_VIOLATION` in Chromium and Firefox, including the focused rerun (exit 1). axe `scrollable-region-focusable`, impact serious, identifies `.gui3-chart-table-wrap` on the packed Charts Atlas sparse scenario. The keyboard readout and sparse-zero/null assertions passed. Packed `@gui3/charts@0.1.0` SHA-256 `c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`, Atlas SHA-256 `67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4`. | N11 Charts owner and release coordinator. Provide authorized packed remediation, then rerun the case in both engines with the rule enabled and both full replays. |
| **N13 visual · HOLD** | `VISUAL.N13` returned `FINDING.N13.UNQUALIFIED_VISUAL_BASELINE`, including the focused rerun (exit 1). All four scenes differed by 2.2533–2.2826% against 0.1%. Chromium 145 differed from the historical renderer profile. The archived high-contrast-dark fixture still reported `aria-required-children`. | N13 `@gui3/qa@0.1.0-alpha.1` owner and 02 own fixture/renderer qualification. 03 reviews qualified evidence at its assigned review stage. Reproduce with the approved renderer and qualification evidence. |
| **Developer gates · BLOCKED** | The exact stack’s root `package.json` (SHA-256 `40de107076e44ca92041fdcd8b7f7724c86ab26026a601b5ab84545c16100ec5`) exposes only `packages`, `check`, `test`, `package`, `verify:release` and `verify:release:test`. The cited 0010 F2 provider at `9211088feec272a5383b0157c2b2ba9f5d6deee8` (tree `a86e0d1e3a6893fb5876123e75b0172c9fbf8757`, kit SHA-256 `f075c169386dad34b16a49ea4c04ce021911e0ce6bfec396e62f17451cf7005f`) remains on HOLD and awaits matching review. | Planner and developer-gate maintainer identify the accepted provider by ref, tree, digest and scope. 04 then reruns the exact checks below. [0010 provider disposition](https://docs.google.com/document/d/1L85bnbVgQtNZr0nfg9aU3NaasaiptpmC/edit) |

From `tools/gui3-conventions-coverage` on the identified input with Node 24 and the provisioned Playwright browsers:

```sh
npm run coverage:case -- --case N11.BOUNDARY.SPARSE_ZERO_VS_NULL --browsers chromium,firefox --out <fresh-n11-directory>
npm run coverage:case -- --case VISUAL.N13 --out <fresh-n13-directory>
npm run coverage:full -- --browsers chromium,firefox --out <fresh-full-1-directory>
npm run coverage:full -- --browsers chromium,firefox --out <fresh-full-2-directory>
cmp <fresh-full-1-directory>/report.normalized.json <fresh-full-2-directory>/report.normalized.json
```

On the exact assembled stack with the accepted developer-gate provider, rerun `npm run registry:build` twice, `npm run registry:check`, tracked/staged/untracked Git drift, and `npm run verify:all -- --base release/repo-2026-12-01-r5` and `npm run verify:fast -- --base release/repo-2026-12-01-r5`. Replay `npm run verify:handoff -- --file <substantive-handoff>` and its empty-handoff control. Run `npm run verify:ui -- --json-out <output-json> --screenshot-dir <output-dir>` in Chromium. From the accepted provider run all four package-guide controls: valid link, missing link, valid command, missing command. Expect exits 0, 1, 0, 1 respectively with the corresponding path or command diagnostic.

No candidate freeze was filed. Executor 03’s 0013 output still has pre-freeze materials. Phase 5 requires matching `verdict.md` and `matrix.json` bound to an eligible freeze. Hosted evidence and the debt audit are pending that identity. The reconciled [0014 tooling HOLD](https://drive.google.com/file/d/1lbGJ6LQOWLstn-1d3bzfqIyT-z45UG6u/view) covers its separate verifier.

Evidence archive: [0013-04-pre-review-evidence-9146624a.zip](https://drive.google.com/file/d/1Y5FkCQ7DlWdMCjC6np7BrXbP-_FtZcDC/view) · 423,125 bytes · SHA-256 `e13216bb060f1a1bd87529508e9199e5c6c138ca519921af839252713384c8da`. The archive contains replay logs, normalized reports, run metadata and diagnostics.
