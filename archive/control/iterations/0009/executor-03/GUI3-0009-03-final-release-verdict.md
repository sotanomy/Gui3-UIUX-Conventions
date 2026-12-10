# GUI3 Iteration 0009 · Executor 03 (Claude Opus 5.5) · Final independent release verdict

**Decision: HOLD for GUI3 Latest Standard r5 (`2026-12-01-r5`).**

This is a hold on missing evidence, not a defect finding. Neither independent review nor this replay found a content, hash, tree, mode, test or behavior defect in any r5 byte it could read. The independent byte-level gate the assignment requires was not met: an 11/11, exit-0 run of `verify-release.py --run-strict-consumer` against all four downloaded live files. Two of the four live files could not be downloaded by any of the three independent reviewers.

- The r5 identities stand as the baseline. No repair and no successor version is indicated.
- Closing this hold needs only a retest against the same IDs and hashes (section 8).

| | |
|---|---|
| Release | `2026-12-01-r5` · tag `release/repo-2026-12-01-r5` · commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` · tree `a388390d65d9bb4f3720c91554321b701d8497e8` (2,113 paths) |
| Live destination | [Latest Standard / releases](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM) (`1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`) |
| Decision date | 2026-12-01 (verifier run 03:24:58Z; final observation 03:31:29Z) |
| Writer | Executor 03 · Claude Opus 5.5 · sole final-review writer ([assignment](https://docs.google.com/document/d/15_bXpUWsftL5U2RuHbchVBMb4otsra6vKN61VGHpytg/edit)) |
| Input report 01 | [GUI3-0009-01-runtime-atlas-verdict.md](https://docs.google.com/document/d/1e9_nnMNG_2UOGtmn6qVnaZspQGTEdAaLeKlGcv5Rmf0/edit) · Gemini Carbon A · **HOLD (scoped)** |
| Input report 02 | [GUI3-0009-02-source-verdict.md](https://drive.google.com/file/d/1nQN8WIrFquScxXcQ3t2hfRkgNlbliLfQ/view) · Gemini Carbon B · **HOLD (scoped)** |
| Fresh verifier JSON | `GUI3-0009-03-verifier.json` (this folder) · exit 2 · `missing_input` |
| Iteration plan | [GUI3 Execution Plan — Iteration 0009](https://docs.google.com/document/d/1nISmaucNMYp8UV3O-MYM_Fi2c3h_0rege8aiDtsmU1M/edit) |
| Release receipt row | [Refresh!A147:B147](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=459030689&range=A126:B148) ("Independent review · Claude Opus 5.5") |

## 1. Why HOLD and not ACCEPTED

The assignment sets two conditions for ACCEPTED:

1. All eleven verifier sections pass with exit 0, including `drive_snapshot`, `git_parity` and `strict_consumer_replay`.
2. Both reports and this replay agree.

Condition 2 is met. Both reports and this replay agree, on identical inputs, on every point they share. Condition 1 is not met by any independent reviewer:

| Reviewer | Exit | Sections passed | Blocking finding |
|---|---|---|---|
| Executor 03 (this run) | 2 | 1/11 (`drive_snapshot`) | `MISSING_REQUIRED_INPUT` × 2 (runtime ZIP, bundle) |
| Executor 01 · Carbon A | 2 | 1/11 (`drive_snapshot`) | same two findings |
| Executor 02 · Carbon B | 2 | 1/11 (`drive_snapshot`) | same two findings |
| Coordinator (technical, not independent) | 0 | 11/11 | none |

The coordinator's 11/11 readback ([GUI3-0009-publication-readback.json](https://drive.google.com/file/d/1DwVo1VZhbTfkiLNvwT95gJBVeO0TM5Rq/view), SHA-256 `90e54ff4f54d87d895d9aa50ba3d7119b53eaace8aecb08187ecd7e1d07b21c5`) is recorded here as the already-passed technical verification. As the assignment requires, it is kept separate from the independent reviews and is not counted toward the independent decision.

**Mitigating evidence (not sufficient on its own).** Each of the two unread files has exactly one Drive revision, created at upload: runtime ZIP 2026-11-30T18:54:19Z, bundle 2026-11-30T18:54:51Z. Live size, ID, parent and `modifiedTime` equal the dated inventory captured at 19:00:06Z, which is the inventory the coordinator hashed against. Nothing has been re-uploaded since the coordinator's hash, but this is provenance, not an independent byte check.

## 2. Input reports: presence, identity and integrity

Both output folders were opened at startup. Both required verdict files were present.

| Report | Drive ID | Owner / modified | Bytes | SHA-256 (verified here) | Version match |
|---|---|---|---|---|---|
| `GUI3-0009-01-runtime-atlas-verdict.md` (Carbon A) | `1e9_nnMNG_2UOGtmn6qVnaZspQGTEdAaLeKlGcv5Rmf0` | release-owner account · 2026-12-01T02:01:54Z | 35,549 (original .md in evidence bundle) | `442df148c645695f5375b850a29b6988afa2fef09e658b24a4466d0c102218a0` matches its SHA256SUMS | r5 identities throughout |
| `GUI3-0009-02-source-verdict.md` (Carbon B) | `1nQN8WIrFquScxXcQ3t2hfRkgNlbliLfQ` | second reviewer account · 2026-12-01T02:48:32Z | 26,372 | `4bba6ea0f7afba7982e887e9130c38c145823f1e1e252c7a20196e531c024853` matches its SHA256SUMS | r5 identities throughout |

Report 01 is stored in Drive as a converted Google Doc. Its exact `.md` bytes were verified from [GUI3-0009-01-evidence-bundle.zip](https://drive.google.com/file/d/1IPThqWvLde8EVZ0jtGVffpYt-Wm10TsO/view) (30,793 B, `1d660bbdf981b2ac4ad7660844885d8e24bae11c7f7ce7bcb09520e9485ec8dc`). All three lines of that bundle's SHA256SUMS check OK.

Supporting logs downloaded and verified against each executor's SHA256SUMS:

- **Carbon A**
  - [GUI3-0009-01-test-evidence.json](https://drive.google.com/file/d/1n9ILTA72QR4GJQipczxOYzLvym6k90uj/view): 73,744 B, `42be493f8592226b51e8c8590fb5cf1563c5497e3068ae5e9313eca5acb320b2`, OK
  - [GUI3-0009-01-r5-verifier-partial.json](https://drive.google.com/file/d/1UTrl4bS7OtN_4wNVd39_qWetW_B7t5JZ/view): 4,826 B, `11130a826189824f296a8fb70631dc79c4f63813ac86e1202ec147117c9629bf`, OK
- **Carbon B**
  - [GUI3-0009-02-verifier-accessible.json](https://drive.google.com/file/d/1qMZv8RJwmVeW1cjFXbLElDiGE5j5bNJF/view): 5,046 B, `ea6093233a07d017e0c40681cce19cff11b7c70c46b39ed342094e01b70fc2ef`, OK
  - [GUI3-0009-02-test-log.txt](https://drive.google.com/file/d/15ycgAeW0JgvlLP2r8sa2ZvLEo4Ibopah/view): 15,119 B, `d2014e3619d3f418942a46994b5037b8a24bf4bb119930433f927fd4c1791e76`, OK
  - [GUI3-0009-02-tree-comparison.json](https://drive.google.com/file/d/1rcL0ouCZwxIW-lfLBYDca5YT-G3DKrUQ/view): 680,817 B, `39fa45e4efcabe45de87f2c7443cb8ed7f81ed1b3cd887a95182a6310d8e4a89`, OK

## 3. Live release files: independent download and comparison

These are the direct children of `1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`, read live: exactly four files and no extras. The expected values come from the [frozen selection](https://drive.google.com/file/d/1--Eu7ZOwRtuOcVw6CrE6JQZpNNl14dJH/view), the [dated inventory](https://drive.google.com/file/d/1oEk7B2nsKkKAAqgHrAKA2s64HjC-jlTG/view), receipt rows 127–141, the release index and both reports. They agree on every ID, filename, parent, byte count and SHA-256.

| File | Drive ID | Live bytes | Expected SHA-256 (receipt = selection = inventory) | Observed here | Status |
|---|---|---|---|---|---|
| `GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip` | `1hLHr2B9NfN-hxf_i_Idy_Cn2TouemEJG` | 93,302,884 | `72359fb765457c19493fa38a268a6df01273bda0d39bcc8f24e83d897274ea39` | not downloadable (connector 10 MB cap) | **BLOCKED** |
| `GUI3-UIUX-Conventions-Repository-2026-12-01-r5.zip` | `1NV3xLhzwAxmqHtVnmqwqviMVpLcRWZFj` | 7,976,065 | `11fabd5405cc5c7a0132e56be96ac65192934007e1d2f3a442ba110776190c57` | `11fabd54…76190c57`, 7,976,065 B | **PASS** |
| `GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle` | `1s5FyED4fxDISB662z1lupTVjZjY_buLT` | 22,312,256 | `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32` | not downloadable (connector 10 MB cap) | **BLOCKED** |
| `GUI3-Latest-Standard-2026-12-01-r5.sha256` | `1g5fs9YLHHhPR5xUdg-7LJK5AzHqQiyxk` | 358 | `b96ee0a8103e9c0e23028feccd541a0b08cdddbcdfbe7a21feb57b59998a7c0a` | `b96ee0a8103e9c0e23028feccd541a0b08cdddbcdfbe7a21feb57b59998a7c0a`, 358 B; lists exactly the three expected filenames and digests | **PASS** |

Control inputs, downloaded and hashed:

- `GUI3-r5-selection.json`: 168,005 B, `70f03e36ed8216756d96598d191549f5116823fb28cfc7fbe22b1bb8c0695421`
- `GUI3-r5-drive-inventory.json`: 41,293 B, `a2f15fc7e4141d6f4401adc0379e92f9e46122e0197d8ce9b4f1045529aadd82`, captured 2026-11-30T19:00:06Z, 112 items

Both match the values recorded by both Carbon reports and the coordinator.

**Access attempts for the two blocked files**

| Route | Result |
|---|---|
| Drive connector | Refused: "over Google's 10 MB limit for downloads through this connector" |
| Unauthenticated Drive API | HTTP 403 |
| `drive.usercontent.google.com` | 302 redirect to sign-in (files are private) |
| Read-only Drive API credential | Requested through the secure form; the request was declined |
| User's computer via Remote Control | None attached (`list_computer_folders` returned no folders) |

## 4. Fresh verifier run

Run from `repo/` (fresh extraction of the r5 repository ZIP), with `release/` holding the two downloadable live files and `controls/` the two external JSON inputs:

```
python tools/repository/verify-release.py --release-dir ../release --selection ../controls/GUI3-r5-selection.json --drive-inventory ../controls/GUI3-r5-drive-inventory.json --run-strict-consumer --json-out ../GUI3-0009-03-verifier.json
```

Result: exit **2** (`missing_input`), `inputsUntouched: true`, run time 0.56 s.

| Section | Status here | Note |
|---|---|---|
| outer_receipt | partial_blocked | `repo_zip` passed (`11fabd54…`); `runtime_zip` and `bundle` missing locally |
| runtime_membership | blocked | runtime ZIP unavailable |
| runtime_hashes | blocked | runtime ZIP unavailable |
| packages | blocked | runtime ZIP unavailable |
| demos | blocked | runtime ZIP unavailable |
| compatibility | blocked | runtime ZIP unavailable |
| references | blocked | runtime ZIP unavailable |
| held_exclusions | blocked | runtime ZIP unavailable |
| git_parity | blocked | ZIP side verified: 2,113 tracked, tree `a388390d…`, comment `6db2fa47…`, root check exit 0; bundle side blocked |
| drive_snapshot | **passed** | 112 observed items, captured 2026-11-30T19:00:06Z |
| strict_consumer_replay | untested | the verifier runs it only after file and selection checks pass |

Findings: 2 × `MISSING_REQUIRED_INPUT` (`../release/GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip`, `../release/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle`).

## 5. Additional independent checks on the bytes that were available

| Check | Result |
|---|---|
| Git tree of the r5 repository ZIP, recomputed with `git add` / `git write-tree` | `a388390d65d9bb4f3720c91554321b701d8497e8`; 2,113 paths; modes 2,110 × `100644`, 3 × `100755` (`packages/gui3-lint/bin/gui3-lint.mjs`, `tools/repository/fixtures/verify-release/build_miniature_fixture.py`, `tools/repository/verify-release.py`); 0 symlinks; ZIP comment `6db2fa47…` |
| `npm run check` (fresh extraction) | exit 0: 13 package identities, release pins, peer ranges, exports, source producers |
| `npm test` | exit 0, 5/5 |
| `npm run verify:release:test` | exit 0, 12/12 |
| r4.1 → r5 lineage (r4.1 repo ZIP `1eR0D0O-OETPTu9PuGZ2YDo3CSf86RJiv`) | r4.1 tree `7502b128c15b833b9f2727566dd38b09292c2162`, 2,088 paths, ZIP comment `da18840e…`; diff r4.1 → r5: 51 paths (26 A / 1 D / 24 M), +1,871 / −422. Matches Carbon B exactly. Bundle-side ancestry (`merge-base --is-ancestor`) is blocked. |

## 6. Nested Activity Bar: independent offline replay

| | |
|---|---|
| Input | [00. Container Atlas - Download for review.zip](https://drive.google.com/file/d/1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB/view) (`1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB`) |
| Archive | 316,897 B, `cca81e5d9941d3b7bd9d6ff1c572700dcc15a3b2fe23ba456303ca871cdd1601`; all 7 internal SHA256SUMS lines OK |
| Page | `atlas/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html`: 319,677 B, `ad22a2ba79b65aa88da6bbc614df719029a8fafdac7111ac31f24505d6f72037`, identical to the selection's standalone demo and both Carbon reports |
| Installer | `vendor/gui3-containers-0.1.0-alpha.5.tgz`: `634a9cb2…1fc8f926` |
| Engine | Chromium 158.0.8127.36 via Playwright 1.63.0, headless, `file://` |
| Network | every non-`file:` / `data:` / `blob:` request aborted |

**Result: 28/28 steps passed**, 0 external requests, 0 console or page errors.

| Area | Steps | Observed |
|---|---|---|
| Pointer group/child round trip | S0, A1–A7 | Workspace/Explorer → Search with query `signals` → Analysis (own row; default Signals) → Events → back to Workspace restores **Search** with the query intact. Back to Analysis restores **Events**. A typed `notes.md` draft is preserved character for character across all switches. |
| Chooser and Escape | B1–B4 | "Choose Workspace view" opens a dialog. Escape closes it and returns focus to the invoker with the selection unchanged. Picking unpinned Run and Debug selects it, and a group round trip restores it. |
| Persistence | R1 | Navigation persists in `localStorage` key `gui3.n07.nested-activity.v1.navigation`. A reload restores Workspace/Search, with Analysis still on Events. |
| Keyboard only (fresh context, empty storage) | C0–C7 | Tab reaches the rail's roving stop. ArrowDown moves focus without activating; Enter activates Analysis (Signals). Tab enters the child row; ArrowRight moves focus without activating; Enter selects Events, and the roving tabindex follows. Shift+Tab returns to the rail; ArrowUp+Enter returns to Workspace/Explorer. ArrowDown+Enter restores Events. Enter on the chooser, then Escape, returns focus to "Choose Analysis view". |
| Narrow sidebar | D1–D2 | Using the Atlas's own Sidebar width control at 520/320/240/160/120 px, the child row never clips (`scrollWidth ≤ clientWidth`), the chooser stays visible and the selection is kept. At 120 px two views plus the chooser show, and the chooser lists all 5 Workspace views. |

**Transparency note.** A first pass of this script reported two failures, C3 and C5. Both came from my script reusing persisted `localStorage` state after a reload, not from the product. The corrected run isolates the keyboard pass in a fresh browser context and adds R1 to assert the persistence explicitly.

**Smoke check.** All 10 `START-HERE.html` links resolve to files inside the archive. The Workbench Container Atlas loads at the default route and at `#preview`, `#panes`, `#tabs`, `#commands`, `#layers` and `#windows` with 0 external requests and 0 console errors. This is a load-level check only; the six companion scenarios were not replayed step by step here (Carbon A replayed them in Chromium 156).

**Not run here.** Firefox is not installed in this container, so this replay is Chromium only. Carbon A recorded the same gap (H-ENV-02). The coordinator's Firefox 146.0.1 replay remains coordinator evidence.

## 7. Reconciliation of the three independent reviews

- **Agreement on identities.** Both reports, this replay, the selection, the inventory and receipt rows 126–145 carry identical IDs, filenames, byte counts and SHA-256 for the four r5 files and for every N07 artifact checked.
- **Agreement on verifier output.** On identical inputs (selection `70f03e36…`, inventory `a2f15fc7…`, repo ZIP `11fabd54…`), the three independent verifier runs produce identical section statuses and identical findings.
- **Agreement on the blocker.** All three are blocked by the same connector limit on the same two files. No reviewer observed a content defect.
- **No disagreements on bytes.** Carbon B's offline rebuild reproduced the Nested Activity Bar HTML byte for byte (`ad22a2ba…`), which matches this replay's input. Carbon A's Chromium 156 behavior matrix agrees with this Chromium 158 replay on every overlapping step (round trip, keyboard, chooser and Escape, narrow widths).
- **F-LINK-01 (Carbon A): confirmed, reclassified as non-blocking.** I downloaded `GUI3-Atlas-Framework-Demo.html` (`1Pzjx1ucNtAYZsexkCtzz6WLnHrp3vAwj`, 290,974 B, `4675482c…`). It builds relative `./atlas-casebook/index.html#…` links. No `atlas-casebook/` path is in the selection's 105 expected runtime entries; those pages ship inside the selected `GUI3-Atlas-Framework-Offline.zip`. Under `file:` the demo also offers "Open hosted casebook". The runtime therefore matches its frozen allowlist, so this is a navigation note owed by the N14 @gui3/atlas-framework owner, not an r5 byte defect. I did not independently open `Table-Atlas-2.7.3.html` (F-LINK-01b); it remains with the Table Atlas design-reference owner as reported. **Correction:** a scope note in the Demo Atlases register or package README, or a versioned successor that ships the extracted pages.
- **Shared-host strict consumer.** Carbon A's alpha.3 replay used tarballs staged from Latest Drive copies and is labeled a scoped reconstruction. It does not substitute for the verifier's `strict_consumer_replay` section on the runtime ZIP's own members, and I did not repeat it.

## 8. Hold record: exact artifacts, owner, reproduction, correction, retest

| | |
|---|---|
| Held artifacts | `GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip` (`1hLHr2B9NfN-hxf_i_Idy_Cn2TouemEJG`, 93,302,884 B, `72359fb7…274ea39`) and `GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle` (`1s5FyED4fxDISB662z1lupTVjZjY_buLT`, 22,312,256 B, `e7461b1b…65b72d32`). The repository ZIP and receipt passed. |
| Hold type | Independent-evidence access. No content defect. No repair or successor needed. |
| Owner | Release coordinator: owns the filed artifacts and technical receipt, and must provide an independent full-byte read path. Executor 03 reruns. |
| Reproduction | Drive connector `download_file_content` on either ID returns the 10 MB refusal. Unauthenticated `GET https://www.googleapis.com/drive/v3/files/<id>?alt=media` returns 403. `verify-release.py` exits 2 with `MISSING_REQUIRED_INPUT` for `--runtime-zip` and `--bundle`. |
| Correction (access only) | Any one of: (a) a read-only Drive API credential for `www.googleapis.com` supplied to the reviewing session; (b) a reviewer host with the user's Drive (for example, a computer attached through Remote Control); (c) the release owner places byte-identical copies where the independent reviewer can fetch them, re-verified against the published receipt. The published files, IDs and receipt do not change. |

**Retest**

1. Download both IDs into `release/` next to the two files already verified.
2. Run `sha256sum -c GUI3-Latest-Standard-2026-12-01-r5.sha256` from `release/`. Expect 3 × OK.
3. From a fresh `repo/` extraction, rerun the exact command in section 4. Expect exit 0 and 11/11 `passed`, including `git_parity` (`mainCommit = peeledTagCommit = 6db2fa47…`, `bundleTree = a388390d…`) and `strict_consumer_replay` (exit 0).
4. Run `git merge-base --is-ancestor da18840eac2207c95d2c578023cadc29f10d457d 6db2fa4720dd21761ae8a3631e52c732efa4282a` in the bundle clone.
5. Extract the runtime ZIP, open root `START-HERE.html` offline, and confirm it reaches the Nested Activity Bar demo.

On a pass, Executor 03 updates these same two output files to **ACCEPTED** as a new revision.

## 9. Release history: previous four IDs

All four files of the previous edition (r4 runtime with r4.1 source) are in [release history](https://drive.google.com/drive/folders/1YhL4qpX_FcxeEbNZWU8jIKuucHyJsgm7) (`1YhL4qpX_FcxeEbNZWU8jIKuucHyJsgm7`) under their original IDs, as recorded in receipt rows 89–100.

| File | Drive ID | Live bytes | Receipt SHA-256 | Observed here |
|---|---|---|---|---|
| `GUI3-Latest-Standard-Working-Release-2026-11-30-r4.zip` | `1WTOvfksg_pFUWskTmP7z6NP0gIZZPZxO` | 95,767,377 | `99eb908dfa9444c9e1f336f1b6db65533c786e5be4a00a813bfd37271e863f17` | present; > 10 MB, not hashed |
| `GUI3-UIUX-Conventions-Repository-2026-12-01-r4.1.zip` | `1eR0D0O-OETPTu9PuGZ2YDo3CSf86RJiv` | 7,852,722 | `f0e50a004767a629b0623d130ffb832684be63e84594a95cef6cf5f75c0cd555` | **match**; tree `7502b128…`, 2,088 paths |
| `GUI3-UIUX-Conventions-Repository-2026-12-01-r4.1.bundle` | `1paLcnEZ17hiDdFjTn5fid57Y_4uRZFbV` | 22,172,793 | `271ce361dfc85580bfe19edc39b9613b2ffc9a07c4e428524438283fd86a7652` | present; bytes match row 97; > 10 MB, not hashed |
| `GUI3-Latest-Standard-2026-12-01-r4.1.sha256` | `1vxK_zzazOsJbNFzagnrZI70X-tIeRJFf` | 362 | `abe6b60ed75c63b53f47dd5906d81f7f5831ef788b135ab2eecb18fed4ba0f48` | **match**; its three lines equal receipt rows 91, 93 and 96 |

## 10. Gates carried forward (separate owners; not decided here)

- **Code-OSS host owner (M4/M5):** Windows-native Code-OSS mounting (`primaryRail="host"`), command and shortcut registration, and native AuxiliaryWindow.
- **Accessibility owner:** manual screen-reader use.
- **Product owner:** human visual acceptance of the two-level Activity Bar.
- **Independent multi-browser QA host:** Firefox replay by an independent reviewer.
- **Package owners:** M6-Charts (Canvas F-1c, physical 60 Hz, native host), M6-Table and M7.
- **N12 owner:** `@gui3/patterns@0.1.0-alpha.1` stays held in Dev. Absence from r5 is recorded by the selection and Carbon A; this run could not re-check `held_exclusions` against the runtime ZIP.
- **N14 owner and Table Atlas design-reference owner:** F-LINK-01 scope note (section 7).

The standalone browser pass in section 6 covers only its recorded scenarios.

## 11. Ledger entries (plan and receipt)

The iteration plan (a Google Doc) and the release receipt (a Google Sheet) can be changed in place only through the Google Docs and Google Sheets connectors. Neither connector is installed in this reviewer's session (only Google Drive is), so those two entries are **not yet written**. These are the exact entries for the sole final-review writer:

- **Iteration plan · "Final independent decision"**
  > 1 December 2026 · Claude Opus 5.5 · HOLD (independent-evidence access; no content defect). Reports: GUI3-0009-01-runtime-atlas-verdict.md (HOLD scoped) and GUI3-0009-02-source-verdict.md (HOLD scoped). Fresh verifier exit 2, 1/11 (runtime ZIP and bundle not downloadable by any independent reviewer). Nested Activity Bar replay 28/28. Decision and retest: GUI3-0009-03-final-release-verdict.md.
- **Receipt Refresh!B147 ("Independent review · Claude Opus 5.5")**
  > HOLD · 2026-12-01 · independent byte gate not met (r5 runtime ZIP and bundle unread, >10 MB connector cap); no defect found; r5 IDs and hashes unchanged · reports 01 and 02 HOLD (scoped) · verdict: GUI3-0009-03-final-release-verdict.md

## 12. Environment and telemetry

| | |
|---|---|
| Host | Linux 6.18.44 x86_64, Ubuntu 24.04.5 LTS (cloud container, unrestricted egress through an authenticated proxy) |
| Tools | Python 3.13.18; Node v22.23.5 (meets `>=22.13.0`); npm 10.9.9; Git 2.43.0; Playwright 1.63.0 with Chromium 158.0.8127.36 |
| Not available | Firefox; a Drive byte path for files over 10 MB |
| Cache-read telemetry | unmeasured |
| Evidence in this folder | `GUI3-0009-03-verifier.json` (raw verifier output), `GUI3-0009-03-replay-evidence.zip` (replay scripts, replay and smoke JSON, root-check logs, verifier stdout), `GUI3-0009-03-SHA256SUMS.txt` |
