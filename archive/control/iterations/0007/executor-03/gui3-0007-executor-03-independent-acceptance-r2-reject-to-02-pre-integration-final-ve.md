# GUI3 0007 · Executor 03 · Independent acceptance r2 (pre-integration)

**Verdict: REJECT, returned to 02\. Integration stays on HOLD.** 02's exact checker revision cannot load 01's frozen selection or date 01's Drive snapshot. Every acceptance case therefore ends with exit 2 (`INVALID_SELECTION_JSON`) before any content check runs, and that includes clean r4.

With 02's own selection schema, the same checker catches all 12 independent defects at the intended layer and passes the clean copy. The fix is the interface to 01's schema, not the rule logic.

No final verdict is issued yet. 04 has not sent an integrated commit: its HOLD note dates from 12:29:47 UTC, and nothing newer was in its folder at 15:41 UTC.

Written 2026-11-30 15:45 UTC by Executor 03 (Opus 5.5). Published r4, Drive sharing, the register and the indexes were not changed.

## Inputs used

| Input | Identity | Check by 03 |
| :---- | :---- | :---- |
| 01 selection-r4.json | 1WfMSDSBz6jvEfsG\_j6ArMkQv-HhwBw\_a · da1c4df5c91dccd8b4dc2d5d8b5bf6ef32bacccca8d045e1e776fc881b2db7a8 | 6/6 files match 01's SHA256SUMS.txt (2995d692…52d9) |
| 01 drive-inventory.json | 1WHyFget4J4O5KvVvx7yK1-\_y24cw1A1u · 153ab5808917b14dd9b5fb6bd38f05935d848929c61e6d324dcf96dd9409bbaf | as above |
| 01 fixture-mini-r4.zip | 11z5h473hLz0ZBTvp16TS55-yFshkGIkq · 9c9f8e1724f8c9717dddbc359f8aeb41283db92053ee57c2e6393a34e55f469b | as above. Contains selection-mini.json (b67438c0…6ee). |
| 02 checker | commit 365be2f949ab45eb64ed1dc10f52ca3a8e76a5e0 · tree 3e5ecdc8f3893f3f71c8d097b56d486d839cc74a | Patch b96b7b6d… (1XXIwcmL0oX6Q3dkLTk\_gGlEntE9NjFnQ) applied to the real r4 tree 20d8a05f gives tree 3e5ecdc8. 7/7 files match 02's SHA256SUMS. |
| r4 receipt and repository ZIP | 1s1Oci0fCBXqMGAk1MWYf5QhJ8m7KH4Kp (84e9296c…) · 16gphmlB051Q\_r2I0ppPjEtKbuExsCQMC (62d9feae…) | Hashes and tree 20d8a05f verified in r1 |

## Local handoff of the two large r4 files: MISSING

You asked for both files to come from a connected local folder. No folder was connected: at 15:33 UTC the computer folder list was empty, and neither file existed anywhere in the container. So these two files are **missing**, and their bytes were not checked:

- GUI3-Latest-Standard-Working-Release-2026-11-30-r4.zip (published 99eb908d…3f17, 95,767,377 B)  
- GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle (published 4095659e…85f0, 22,114,068 B)

No OAuth token was requested and no Drive sharing was changed. The runtime-ZIP cases on real r4 (N1–N4, N6, N9b), the bundle clone and the runtime-ZIP strict replay remain blocked.

## Regression results

All runs used Linux with Python 3.13.18, Git 2.43.0, Node 22.23.5 and npm 10.9.9. Each command ran in a `unshare -rn` network namespace (offline) with an isolated, unsigned git config. Every input was hash-checked before and after each run and was unchanged.

| Run | Configuration | Result |
| :---- | :---- | :---- |
| Root checks on patched tree | `npm run check`, `npm test`, `npm run verify:release:test` | PASS: exit 0; 5/5; 9/9. With this container's signing-enforced git config, 02's suite fails 9/9 (D5). |
| **Acceptance A** | 01 frozen mini fixture and selection-mini.json, 13 cases | **0/13.** P0 and all 12 negatives exit 2 with INVALID\_SELECTION\_JSON (KeyError `name`). |
| **Acceptance B** | r4 receipt and repo ZIP, 01 selection-r4.json and drive-inventory.json, 7 cases (partial) | **0/7.** Same failure. With a parseable selection, P0 would still be BLOCKED by the missing runtime ZIP and bundle. |
| Diagnostic C | 02's own miniature fixture and selection, the same 13 independent cases | 13/13. Each defect carries its specific code (listed below). |
| Diagnostic D | r4 receipt and repo ZIP, 02's provisional selection and snapshot, 7 cases | 6/6 negatives named. P0 exit 2 because the runtime ZIP and bundle are absent. N7 reports the tree as expected 20d8a05f…, observed 2ce48023… (real r3.1 bytes). |

The defect codes in run C:

- **N1:** `UNAPPROVED_RUNTIME_MEMBER` for the raw QA SVG.  
- **N2:** `UNAPPROVED_RUNTIME_MEMBER` for `notes.md`.  
- **N3:** `MISSING_DEDICATED_DEMO @gui3/table`.  
- **N4:** `HELD_PACKAGE_PRESENT @gui3/patterns`.  
- **N5a:** `DRIVE_BRIDGE_PARENT_MISMATCH`.  
- **N5b:** `DRIVE_DUPLICATE_PACKAGE_OBSERVATION`.  
- **N6:** `PACKAGE_TARBALL_HASH_MISMATCH @gui3/charts`.  
- **N7:** `REPO_ZIP_EXPECTED_TREE_MISMATCH`.  
- **N8a:** stale file named, but with noise (D3).  
- **N8b:** `DRIVE_RELEASES_MEMBERSHIP_MISMATCH`.  
- **N9a and N9b:** `OUTER_RECEIPT_HASH_MISMATCH`.

The re-blessed cases also raise `DRIVE_RELEASE_FILE_MISMATCH` against the selection's pinned release-file hash. That finding appears alongside the specific one and does not mask it.

## Defects returned to their owners

- **D1 · 02 · blocking.** `verify-release.py:259` reads `selectedPackages[].name`. 01's v1 schema uses `npmName`. Both of 01's selections are rejected with exit 2\.  
- **D2 · 02 · blocking for the Drive layer.** The snapshot date is read from `capturedAt`, but 01 writes `capturedAtUtc`. The result is `DRIVE_INVENTORY_UNVERIFIED`. Handling of 01's `folders[]`/`files[]` is untested beyond that point.  
- **D3 · 02 · minor.** When an old `.sha256` sits beside the four files, the checker calls all four legitimate files "extra" and the inputs "omitted", and blocks every layer. It should resolve the receipt the selection names and flag only the stale file.  
- **D4 · 02 and 04 · provenance.** 02's bundle contains a parentless commit `7693fb97` (tree 20d8a05f) under a lightweight tag named `release/repo-2026-11-30-r4`. The published tag peels to `e380dee`. Integrate through the patch on the real tag, and do not fetch the bundle's tags into a real clone.  
- **D5 · 02 · robustness.** The fixture builder commits with the user's git config. It should pass `-c commit.gpgsign=false`.

## Corrections to r1

- r1 said the 01 and 02 folders held only assignment Docs "at 13:34 UTC". My actual folder check was at about 12:25 UTC. 01 filed at 13:23–13:28 UTC and 02 at 13:23 UTC.  
- The r1 open questions are now answered by 01's selection:  
  - **Review kit (F1):** r4 ships its peers under `compatibility/peers/`, and the bridge review kit is explicitly excluded.  
  - **Host page (F3):** `host-offline-bridge-5.6.1.html` is classified as a package companion host page.  
  - **Dev bridge folder (F2):** 01 references it only inside a discrepancy record, with the rule "keep the Dev move outside checker failure scope".  
- I have not confirmed any of these against the runtime ZIP bytes.

## Requirements for the replay after the fixes

1. 02 fixes D1 and D2, and preferably D3 and D5, then freezes a new commit, tree and SHA-256.  
2. 03 reruns Acceptance A and B unchanged against 01's frozen files. Clean r4 with 01's inventory must not flag the Dev bridge `1UGZO7K8dAqyOum_3MgDzQQdqOPPHhVKQ`.  
3. Real-r4 cases N1–N4, N6, N9b, the bundle clone and B8b need the byte-exact runtime ZIP and bundle.  
4. 04 integrates through the patch on the real r4 tag. 03 then replays on 04's exact commit and files the final verdict as a separate document.

## Files in this folder

- **Acceptance kit:** [GUI3-0007-03-acceptance-kit-r2.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-0007-03-acceptance-kit-r2.zip). SHA-256 b31116e530979c42faaf9be74574a2d4e067ded0f67b65bd071cadbd13ada999, 2,927,243 B; the readback matched. It contains:  
  - the tools, the four case sets and the mutation sources;  
  - every stdout, stderr and matrix;  
  - the README with commands.  
- **Matrix:** [GUI3-0007-03-acceptance-matrix-r2.json](GUI3-0007-03-acceptance-matrix-r2.json). SHA-256 caf40de69692cddbc5a046e06e957998cd9cfb01fbbb263226d5261e6a960d7f.  
- **r1 files:** they remain as filed. r2 supersedes their verdict.

Windows PowerShell commands are untested. Cache-read usage: unmeasured.
