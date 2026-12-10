# GUI3 Iteration 0007 · Executor 04 · HOLD after independent rejection

**Disposition — HOLD. Not ready for local repository adoption.** All three predecessor handoffs are now present. Executor 03 independently rejected Executor 02’s only filed revision. Executor 04 reproduced that failure on the complete, byte-verified r4 inputs. There is no accepted candidate branch, integrated commit/tree, or final independent verdict. Nothing was sent to 03 as an integrated commit. Published r4, package selections, Drive sharing, register, shared indexes and Site are unchanged.

This update supersedes the 30 November 2026 19:29 ICT missing-handoff HOLD and keeps the same Control file ID. At 23:40:19 ICT (16:40:19 UTC), complete direct listings of slots 02 and 03 still showed no corrected verifier revision or later verdict. [Assignment](https://docs.google.com/document/d/1I1_UnMjUqTd88DjgBY_TGJWHQaDgLGSbrNfZs0Z_5os/edit) · [Plan](https://docs.google.com/document/d/1rzGHcJ7yex5aMRcF3t7gc_wp1fMdMMuZmyVbg8HrPe8/edit) · [Filing rules](https://docs.google.com/document/d/1KM8yknhXw7X4plPuk8q6rUGPU7VZQvdzdLpcgkjrwUk/edit)

## Verified handoffs

| Owner | Verified artifact / revision | Integration status |
|---|---|---|
| 01 | [selection-r4.json](https://drive.google.com/file/d/1WfMSDSBz6jvEfsG_j6ArMkQv-HhwBw_a/view), SHA-256 `da1c4df5c91dccd8b4dc2d5d8b5bf6ef32bacccca8d045e1e776fc881b2db7a8`. [drive-inventory.json](https://drive.google.com/file/d/1WHyFget4J4O5KvVvx7yK1-_y24cw1A1u/view), SHA-256 `153ab5808917b14dd9b5fb6bd38f05935d848929c61e6d324dcf96dd9409bbaf`. [Evidence crosswalk](https://drive.google.com/file/d/1ZWh3DeGrrm021zp5Em--EY-ZX6qbi8XL/view). | Frozen. Use these byte-exact inputs, not 02’s provisional schema. |
| 02 | [0007-exec02-verify-release.patch](https://drive.google.com/file/d/1XXIwcmL0oX6Q3dkLTk_gGlEntE9NjFnQ/view), SHA-256 `b96b7b6deb1894a61e550cb95317207131e677429d229eee3459564c4e179c04`. Author commit `365be2f949ab45eb64ed1dc10f52ca3a8e76a5e0`, tree `3e5ecdc8f3893f3f71c8d097b56d486d839cc74a`. [Author operator guide](https://docs.google.com/document/d/1D-HoQh6N9PMYnCPF8ZHphaIAPDSIVBZtD4MJHhXLrZ4/edit). | **REJECTED.** Missing a corrected replacement patch, new revision/tree and checksum, and pristine-r4 evidence against 01’s schema. No replacement filename has been filed. |
| 03 | [Independent verdict r2](https://docs.google.com/document/d/1U_ZgHQpOcrBekjpD5G82G9RjOoAbyBuoiVqRZnHpzv8/edit), [acceptance kit r2](https://drive.google.com/file/d/14XnLXM8IGL-6v6TL3WXNm0KKJKMD7rzl/view) SHA-256 `b31116e530979c42faaf9be74574a2d4e067ded0f67b65bd071cadbd13ada999`, [acceptance matrix r2](https://drive.google.com/file/d/1xhBcqGjdqWooTskxUn0tuk4icAPfQWst/view) SHA-256 `caf40de69692cddbc5a046e06e957998cd9cfb01fbbb263226d5261e6a960d7f`. | Pre-integration **REJECT**. Missing an acceptance verdict on a corrected 02 revision, then independent final replay on a separately staged 04 commit. |

## Executor 04 diagnostic replay

Linux x86_64, Git 2.56.1, Node v24.22.3, npm 11.19.1, Python 3.12.14. Windows untested. Cache-read usage unmeasured. The independent regression harness used `unshare -rn` on each case. Root npm tests used an isolated unsigned Git configuration and offline npm.

The published bundle was cloned fresh, and its peeled `release/repo-2026-11-30-r4` was checked out detached at `e380dee70a7cf0b79faef1154e102bcf8c19345c` (tree `20d8a05f2785d3a21c32559a1b9d2b5430042c0b`). The rejected patch was applied only to this disposable checkout and its staged tree matched 02’s hash exactly. No candidate branch or commit was made. The historical r3 verifier remained byte-identical.

| Check | Actual result |
|---|---|
| `npm run check` | PASS. 13 identities, release pins, peers, exports and source producers. |
| `npm test` | PASS, 5/5. |
| `npm run verify:release:test` | PASS, 9/9 on 02’s own harness. This does not establish compatibility with 01’s exact schema. |
| `npm run verify:release` on all four pristine r4 files and 01’s unmodified JSONs | FAIL, exit 2 `INVALID_SELECTION_JSON` at `selectedPackages[].name`. No content layer ran. |
| 03 r2 harness, full real-r4 profile | Fixture self-check PASS, 13/13 intended cases (one positive and 12 negative). Checker acceptance **0/13**, runner exit 1. Every case exited 2 with the same selection error before content validation. [04 diagnostic matrix](https://drive.google.com/file/d/1PUKT7PTGTOhIFXkmYrxu91kRMBNFCVz0/view?usp=drivesdk). |
| Input immutability | Three downloadable artifacts still matched the r4 receipt after replay. Both 01 JSONs still matched their frozen SHA-256 values. QA cases used disposable copies. |

03 had not independently accessed the runtime ZIP and bundle in r2. Executor 04 verified both in this environment, so their integrity is established here, but this is not a substitute for 03’s independent replay. Use 03’s connected local folder for the two exact originals if its own connector cannot download them.

### Reproduce on the rejected diagnostic revision

These are the verified operator entry points for diagnosis, **not adoption instructions**. Run from the detached r4 checkout with the exact rejected patch applied. Put all four untouched r4 release files in the release-inputs directory, and keep the approved selection and dated Drive observation beside it. Run the root checks and `npm run verify:release:test` as above. The current expected result of the next command is exit 2; on the corrected accepted candidate pristine r4 must exit 0.

POSIX (tested):

```sh
npm run verify:release -- --release-dir ../release-inputs \
  --selection ../selection-r4.json --drive-inventory ../drive-inventory.json \
  --json-out ../pristine-01-report.json
```

PowerShell equivalent (untested):

```powershell
npm run verify:release -- --release-dir ..\release-inputs `
  --selection ..\selection-r4.json --drive-inventory ..\drive-inventory.json `
  --json-out ..\pristine-01-report.json
```

The r2 acceptance kit documents `tools/make_cases.py --profile r4`, `tools/selfcheck.py` and `tools/run_matrix.py`. Use 01’s unchanged inputs and the full four-file directory. The N7 r3.1 alternate source ZIP is deliberately not bundled. Retrieve the archived file ID `1xo3JioRGRAM5a_qBHkCiCqTEPiR7DdjQ`, verify `f67cace93d99091efa9c6daf58b8dbfe2716c2cccde5f5f84ff6b2d5b0772b3a`, then place it at the filename listed in the kit’s `sources-r4/SOURCES.json`. Use the current checker template flags `--release-dir {release} --selection {selection} --drive-inventory {inventory} --json-out {report}`. Linux `--offline` used `unshare -rn`. Do not use `--allow-unverified-drive` for acceptance.

## Corrections before integration

| Finding | Owner | Corrective action |
|---|---|---|
| D1 · `INVALID_SELECTION_JSON` (blocking) | 02 | Parse the complete frozen 01 v1 contract, starting with `selectedPackages[].npmName`, not `name`. Read the nested `tarball`, `dedicatedDemo` and `driveRegistration` records, plus canonical release and membership blocks. A name alias alone still leaves missing nested fields. Test the unmodified mini and full frozen inputs. Do not transform away authority checks or derive approvals from the candidate archive. |
| D2 · `DRIVE_INVENTORY_UNVERIFIED` (blocking) | 02 | Read `capturedAtUtc`. Recognize rows from `folders[]` as folders even without a MIME marker or `isFolder`. A direct normalizer probe returned `None` for the date and `isFolder: false` for both Charts and its bridge. Honor `files[]`, real parents and duplicate observations. Keep Dev-only moves outside Latest checks. |
| D3 · Extra stale `.sha256` obscures valid files | 02 | Resolve the approved receipt by its exact selection filename. Report the stale extra separately and continue all checks on the legitimate artifacts. Verify N8a does not label the four current files extra or omitted. |
| D4 · Synthetic Git ancestry | 02 / 04 | Treat 02’s synthetic bundle as diagnostic only. Do not import its r4 tag. Use the accepted patch on the independently verified published r4 tag, check ancestry/tree and preserve the r3 helper. |
| D5 · Fixture can inherit signing requirements | 02 | Disable commit signing only on disposable fixture Git commit commands via `git -c commit.gpgsign=false`. Test under a signing-enabled caller config. Do not change the user’s Git configuration. |

## Latest read-only rehearsal

Direct listings and metadata reopened at **23:38:07 ICT (16:38:07 UTC), 30 November 2026**. Fresh byte checks and the in-scope descendant scan completed by 23:38:42 ICT. [Latest/releases](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM) contained exactly the four frozen children below. Each sole parent was `1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`, itself under Latest Standard `1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK`. Names, counts, byte sizes, and checksums matched 01’s snapshot captured at 19:48:47 ICT. The published receipt listed exactly the three downloads.

| File | Drive ID | Bytes | SHA-256 |
|---|---|---:|---|
| Runtime ZIP | `1WTOvfksg_pFUWskTmP7z6NP0gIZZPZxO` | 95,767,377 | `99eb908dfa9444c9e1f336f1b6db65533c786e5be4a00a813bfd37271e863f17` |
| Repository ZIP | `16gphmlB051Q_r2I0ppPjEtKbuExsCQMC` | 7,796,582 | `62d9feaef721ce55b288523bb1aa6ccf63a7475c70363684ded972dea068e1d2` |
| Git bundle | `1a1V0EXuRfc5N2UKzGhaev2HqzV7h224_` | 22,114,068 | `4095659ec93370ef0ca8c03b186e1cbc46807fb0ccbc010d869b9f1a592385f0` |
| Receipt | `1s1Oci0fCBXqMGAk1MWYf5QhJ8m7KH4Kp` | 358 | `84e9296c6748fb3729909c55c0cc26e9787e55937f3d8d8216682ce6b93fa845` |

[Charts](https://drive.google.com/drive/folders/1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7) had eight exact frozen children including one [bridge folder](https://drive.google.com/drive/folders/1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M), whose sole parent was Charts and whose four children matched inventory. A scan of the 19 in-scope descendants found no second bridge. The exact downloaded tarballs independently yielded `@gui3/charts@0.1.0` (ID `1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC`, SHA-256 `c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`) and `@gui3/echarts-offline-bridge@5.6.1` (ID `1Kc4PlzjlbytBP4LOOP6vHlw6jZ2N0hJi`, SHA-256 `afce9a2ee455003f364bedd0f29891c13c8510d38d9c292b5eb22bf121012f9b`). No observed drift.

## Resume

02 files the corrected exact patch, commit, tree, and SHA-256 in its own slot. 03 reruns the full tests on 01’s unchanged frozen inputs and files a pre-integration ACCEPT on that exact revision. 04 then stages accepted changes on the genuine r4 ancestry, runs all four checks on a fresh candidate checkout and gives 03 the immutable integrated commit for its separate final replay. No adoption claim until its final verdict. Keep published r4 in place.
