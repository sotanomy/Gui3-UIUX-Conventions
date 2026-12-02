# GUI3 Iteration 0007 — Executor 02 (Gemini Carbon B) — Frozen Verifier Candidate & Pristine r4 Report

- **Assignment**: [GUI3 Iteration 0007 — Executor 02 — Gemini Carbon B — Build the offline release checker](gui3-iteration-0007-executor-02-gemini-carbon-b-build-the-offline-release-checker.md)  
- **Iteration Plan**: [GUI3 Execution Plan — Iteration 0007 — Release verification — Keep Dev files out of Latest Standard](../../gui3-execution-plan-iteration-0007-release-verification-keep-dev-files-out-of-latest.md)  
- **Predecessor Slot Checked (`2026-11-30T12:30Z` & `2026-11-30T13:04:10Z`)**: [Executor 01 Output Folder (`1CGIT1OlAjsqBHRCZVMrRMdwU-tVhhul6`)](../executor-01) — contains only [Executor 01 Assignment Prompt](../executor-01/gui3-iteration-0007-executor-01-gemini-carbon-a-specify-the-approved-r4-inventory.md); `selection-r4.json` and `drive-inventory.json` remain pending from Executor 01 (Gemini Carbon A).  
- **Handoff Destination (Recipients: Executor 03 & Executor 04\)**: [Executor 02 Output Folder (`10rmSztvfyyRL7QQNf8A_NnhMj66mZqYG`)](.)  
- **Environment**: Linux (`x86_64`), Python `3.11.2`, Git `2.39.5`, Node.js `v18.20.4`, npm `10.7.0` (outbound network disabled).  
- **Cache-read usage**: `unmeasured`.

## 1\. Frozen Candidate Identity & Artifact SHA-256 Receipt

All changes were authored read-only against the exact tracked tree of `release/repo-2026-11-30-r4` (`main` commit `e380dee70a7cf0b79faef1154e102bcf8c19345c`, Git tree `20d8a05f2785d3a21c32559a1b9d2b5430042c0b`) from [Repository ZIP (r4)](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.zip). Applying `0007-exec02-verify-release.patch` onto `release/repo-2026-11-30-r4` yields the exact post-patch Git tree `3e5ecdc8f3893f3f71c8d097b56d486d839cc74a`.

| Item | Identifier / Revision / Bytes | SHA-256 |
| :---- | :---- | :---- |
| Baseline tag & commit | `release/repo-2026-11-30-r4` · `e380dee70a7cf0b79faef1154e102bcf8c19345c` | Tree `20d8a05f2785d3a21c32559a1b9d2b5430042c0b` |
| Candidate branch & commit | `iter0007/exec02-verify-release` · `365be2f949ab45eb64ed1dc10f52ca3a8e76a5e0` | Tree `3e5ecdc8f3893f3f71c8d097b56d486d839cc74a` |
| `0007-exec02-verify-release.patch` | `224,530` bytes (primary unified Git patch onto `r4`) | `b96b7b6deb1894a61e550cb95317207131e677429d229eee3459564c4e179c04` |
| `0007-exec02-verify-release.bundle` | `5,868,167` bytes (self-contained branch bundle from `r4` tree) | `23f3693d4f63342217137af4db9fa85b66aa1d8974b21d72f3b1eff1c50a8b6d` |
| `miniature-fixture-report.json` | `6,302` bytes (`exit 0`, full 6-input offline match) | `6cba5ae65349a7b8ea79d5441bda946ea81d16dc0055124e266a571feb552ed0` |
| `pristine-r4-report.json` | `5,094` bytes (`exit 2`, sandbox-accessible `r4` \+ Drive snapshot) | `6461b99dbe96bc996294cf976f9086e80e9965888a25545a2627e1593497a702` |
| `r4-drive-inventory-2026-11-30.json` | `14,079` bytes (dated read-only Drive snapshot `2026-11-30T13:04:10Z`) | `d70fbe795150d947d87fdc4b3ebe7c1bf21e8d0ac4e1999ec53cc334d5057b8d` |
| `r4-provisional-selection-from-register.json` | `17,993` bytes (provisional register baseline until 01 delivers `selection-r4.json`) | `c048718a39f4e8a259b14bdcdb03a3d998ba89b6e9c11812bd88d9f6cde1436f` |

### Changed & Added Repository Paths (10 files; `packages/*` and `r3` verifier untouched)

- `tools/repository/verify-release.py` (new read-only offline release verifier; stdlib Python 3.9+, reuses `tools/repository/export-release.py` and `config/package-catalog.json`)  
- `tools/repository/run-python.mjs` (new cross-platform Windows `py -3`/`python` and POSIX `python3`/`python` launcher)  
- `tools/repository/fixtures/verify-release/build_miniature_fixture.py` (deterministic miniature release & legacy `r3` fixture builder; zero binary bloat in Git)  
- `tools/repository/fixtures/verify-release/README.md` (schema field guide, usage, and failure remediation)  
- `tools/repository/verify-release.test.mjs` (9-suite offline automated test matrix)  
- `package.json`, `gui3-uiux-conventions.code-workspace`, `README.md`, `CONTRIBUTING.md`, `docs/local-git.md` (wires `npm run verify:release` and `npm run verify:release:test` while keeping `npm run check` and `npm test` fast and download-free)

## 2\. Copyable Commands (Windows PowerShell & POSIX)

> **Platform note**: Commands below were executed and verified on POSIX (`Linux x86_64`, Python `3.11.2`, Git `2.39.5`, Node `v18.20.4`). Windows PowerShell commands use `py -3` and `Path` / `PurePosixPath` / `PureWindowsPath` normalization and were statically verified (native Windows host execution `untested` in this Linux container).

### Apply Candidate Patch onto `release/repo-2026-11-30-r4`

**Windows PowerShell:**

```
git clone C:\Downloads\GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle C:\src\gui3-verify-stage
Set-Location C:\src\gui3-verify-stage
git checkout -b stage/iter0007-verify-release release/repo-2026-11-30-r4
git apply --index C:\Downloads\0007-exec02-verify-release.patch
git write-tree
# Expected tree OID: 3e5ecdc8f3893f3f71c8d097b56d486d839cc74a
npm run check
npm test
npm run verify:release:test
```

**POSIX shell:**

```sh
git clone /path/to/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle /tmp/gui3-verify-stage
cd /tmp/gui3-verify-stage
git checkout -b stage/iter0007-verify-release release/repo-2026-11-30-r4
git apply --index /path/to/0007-exec02-verify-release.patch
git write-tree
# Expected tree OID: 3e5ecdc8f3893f3f71c8d097b56d486d839cc74a
npm run check
npm test
npm run verify:release:test
```

### Run Read-Only Release Verification on Pristine `r4` (or Any Candidate)

**Windows PowerShell:**

```
py -3 tools\repository\verify-release.py `
  --release-dir C:\Downloads\gui3-r4 `
  --selection C:\Downloads\selection-r4.json `
  --drive-inventory C:\Downloads\drive-inventory.json `
  --json-out $env:TEMP\gui3-r4-report.json
```

**POSIX shell:**

```sh
python3 tools/repository/verify-release.py \
  --release-dir /path/to/gui3-r4 \
  --selection /path/to/selection-r4.json \
  --drive-inventory /path/to/drive-inventory.json \
  --json-out /tmp/gui3-r4-report.json
```

**Cross-platform `npm` entry point (Windows PowerShell & POSIX):**

```sh
npm run verify:release -- --release-dir /path/to/gui3-r4 --selection /path/to/selection-r4.json --drive-inventory /path/to/drive-inventory.json --json-out /tmp/gui3-r4-report.json
```

Explicit file flags (`--runtime-zip`, `--repo-zip`, `--bundle`, `--checksums`, `--tag`, `--allow-unverified-drive`, `--run-strict-consumer`) can also be supplied individually or used to override single files inside `--release-dir` during Executor 03 mutation tests.

## 3\. Historical `r3` Verifier Reproduction & Preservation (`staged acceptance`: PASSED)

- **Historical script preserved byte-for-byte**: `tools/gui3-release/r3/verification/check-package-atlases.py` (`git diff` empty).  
- **Clean v6 / `r4` reproduction (`PASSED`)**: Running `python3 tools/gui3-release/r3/verification/check-package-atlases.py` against a clean v6 consumer runtime ZIP lacking Dev QA reports exits `1` with `KeyError: "There is no item named 'verification/offline-entry-checks.json' in the archive"`, matching [Current Filing Rules](../../../00-start-here-what-may-enter-gui3-latest-standard.md) that keep raw QA reports in Dev.  
- **Historical `r3` compatibility (`PASSED`)**: Running the untouched `check-package-atlases.py` against an `r3`\-layout ZIP containing `verification/offline-entry-checks.json` exits `0` (`4 distinct package Atlases verified.`).

## 4\. Miniature Fixture & Negative Failure-Layer Verification (`staged acceptance`: 9/9 PASSED)

`npm run verify:release:test` (`tools/repository/verify-release.test.mjs`) builds isolated miniature releases via `tools/repository/export-release.py` and verifies every layer independently (refreshing candidate `release-manifest.json`, `SHA256SUMS.txt`, and test-only outer `.sha256` receipts where needed so outer checksum mismatches never mask inner content defects):

| Case | Scenario | Expected Exit & Code | Observed Result |
| :---- | :---- | :---- | :---- |
| 1 | Historical `r3` gap on clean v6 ZIP \+ `r3` pass on legacy ZIP | `r3` tool exits `1` on v6, `0` on `r3` | `PASSED` |
| 2 | Pristine miniature release (4 packages incl. nested bridge, `alpha.3` compat, external peer, Table & UI Container references, optional external static export, 4 Drive `releases` files, input immutability) | Exit `0`, `inputsUntouched: true` | `PASSED` (`miniature-fixture-report.json`) |
| 3a | Extra raw bridge QA file (`packages/gui3-echarts-offline-bridge/qa/svg-smoke-report.json`) blessed by candidate manifest & outer receipt | Exit `1`, `UNAPPROVED_RUNTIME_MEMBER` (`dev_qa_artifact`) | `PASSED` |
| 3b | Innocent-looking unselected file (`packages/gui3-charts/NOTES.txt`) blessed by candidate manifest & outer receipt | Exit `1`, `UNAPPROVED_RUNTIME_MEMBER` (`unselected_file`) | `PASSED` |
| 4a | Missing dedicated demo (`packages/gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html`) | Exit `1`, `MISSING_DEDICATED_DEMO` (`@gui3/table@0.1.0-alpha.2`) | `PASSED` |
| 4b | Held package (`@gui3/patterns@0.1.0-alpha.1`, [Hold Decision](../../0004/executor-03/masterdetail-decision.md)) | Exit `1`, `HELD_PACKAGE_PRESENT` | `PASSED` |
| 4c | Modified tarball bytes & `package.json` version with refreshed inner/outer checksums | Exit `1`, `PACKAGE_TARBALL_HASH_MISMATCH` & `PACKAGE_IDENTITY_MISMATCH` | `PASSED` |
| 5a | Misplaced [bridge Drive folder (`1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M`)](../../../../latest-standard/gui3-charts/gui3-echarts-offline-bridge) under [Latest Standard root](../../../../latest-standard) instead of [Charts (`1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7`)](../../../../latest-standard/gui3-charts) | Exit `1`, `DRIVE_BRIDGE_PARENT_MISMATCH` | `PASSED` |
| 5b | Duplicated bridge folder in Drive snapshot | Exit `1`, `DRIVE_DUPLICATE_PACKAGE_OBSERVATION` | `PASSED` |
| 5c | Stale `r3.1` archive left in [Drive `releases` (`1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`)](../../../../latest-standard/releases) | Exit `1`, `DRIVE_RELEASES_MEMBERSHIP_MISMATCH` | `PASSED` |
| 6a | Source ZIP from modified Git tree (`README.md`) paired with matching test outer `.sha256` receipt | Exit `1`, `REPO_ZIP_GIT_TREE_MISMATCH` (`target=README.md`) | `PASSED` |
| 6b | Swapped outer `.sha256` digests | Exit `1`, `OUTER_RECEIPT_HASH_MISMATCH` | `PASSED` |
| 7 | Absent / stale `--drive-inventory` & missing CLI input | `unverified` (`exit 2`/`1`), `0` only with `--allow-unverified-drive` | `PASSED` |
| 8 | Executor 01 / Drive REST v3 schema aliases (`listingTime`, `approvedPins`, `zipMember`, `hash`, `parents[]`) | Exit `0` | `PASSED` |
| 9 | Relative CLI paths (`--release-dir`, `--selection`, `--drive-inventory`) from arbitrary working directory | Exit `0` | `PASSED` |

## 5\. Pristine `r4` Verification & Scoped Blockers (`pristine-r4-report.json`)

Checked inputs from [Current Release Downloads (`1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`)](../../../../latest-standard/releases), [Latest Standard Release Index](../../../../latest-standard/00.-gui3-latest-standard-release-index.md), and [Package Reconciliation Register](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx):

| Pristine `r4` Check Scope | Verdict | Evidence & Observed Values |
| :---- | :---- | :---- |
| External receipt ([`GUI3-Latest-Standard-2026-11-30-r4.sha256`](../../../../dev/previous-dev-releases/gui3-previous-releases/GUI3-Latest-Standard-2026-11-30-r4.sha256), `358` B) | `PASSED` (local receipt \+ repo ZIP) | SHA-256 `84e9296c6748fb3729909c55c0cc26e9787e55937f3d8d8216682ce6b93fa845`; names exact 3 release downloads; local `Repository-r4.zip` matches `62d9feaef721ce55b288523bb1aa6ccf63a7475c70363684ded972dea068e1d2`. |
| Repository source ZIP ([`GUI3-UIUX-Conventions-Repository-2026-11-30-r4.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.zip), `7,796,582` B) | `PASSED` | Root layout verified; 2,082 tracked files reconstruct exact Git tree `20d8a05f2785d3a21c32559a1b9d2b5430042c0b` (ZIP comment `e380dee70a7cf0b79faef1154e102bcf8c19345c`); 13-package catalog parity, `npm run check`, and 5/5 root `npm test` checks passed offline. |
| Dated Drive snapshot (`r4-drive-inventory-2026-11-30.json`, captured `2026-11-30T13:04:10Z`) | `PASSED` (offline snapshot; live Drive offline mode marked `unverified`) | Exact 4 files in `releases` (`1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM` under `1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK`); all 13 consumer folders/tarballs/demos verified; single nested bridge folder `1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M` under `1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7`; [Table Atlas](../../../../latest-standard/gui3-table/gui3-table-atlas) & [UI Container Atlas](../../../../latest-standard/gui3-containers/gui3-ui-container-atlas) (incl. external optional [`ui-container-atlas-v0.8.1-html.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/ui-container-atlas-v0.8.1-html.zip), `25,962,112` B) verified; held `@gui3/patterns` absent. |
| Sampled `Latest Standard` tarballs & demos (\<10 MB direct Drive downloads) | `PASSED` | Verified byte-for-byte SHA-256 and `package/package.json` identities on [`gui3-charts-0.1.0.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz), [`gui3-echarts-offline-bridge-5.6.1.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-echarts-offline-bridge-5.6.1.tgz), [`gui3-containers-0.1.0-alpha.4.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.4.tgz), [`gui3-containers-0.1.0-alpha.3.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.3.tgz), [`gui3-table-0.1.0-alpha.2.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz), and their dedicated `.html` Atlases. |
| Full `r4` runtime ZIP ([`1WTOvfksg_pFUWskTmP7z6NP0gIZZPZxO`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-11-30-r4.zip), `95,767,377` B) & Git bundle ([`1a1V0EXuRfc5N2UKzGhaev2HqzV7h224_`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle), `22,114,068` B) | `BLOCKED` in MCP sandbox (`exit 2` `MISSING_REQUIRED_INPUT`) | Exceeds the 10 MB MCP Drive download limit in this isolated VM (outbound network disabled). `verify-release.py` accurately exits `2` naming both missing paths while completing all unblocked checks (`inputsUntouched: true`). |
| Frozen `selection-r4.json` & `drive-inventory.json` from Executor 01 | `BLOCKED` / Pending upstream | Checked [Executor 01 Folder (`1CGIT1OlAjsqBHRCZVMrRMdwU-tVhhul6`)](../executor-01) at `2026-11-30T12:30Z` and `2026-11-30T13:04:10Z`; **Executor 01 (Gemini Carbon A)** owns supplying the frozen `selection-r4.json` and `drive-inventory.json`. |

## 6\. Next Actions for Executor 03 & Executor 04

1. **Executor 03 ([Assignment 03](../executor-03/gui3-iteration-0007-executor-03-opus-5.5-test-clean-and-contaminated-releases.md))**: Apply `0007-exec02-verify-release.patch` (`SHA-256: b96b7b6deb1894a61e550cb95317207131e677429d229eee3459564c4e179c04`, tree `3e5ecdc8f3893f3f71c8d097b56d486d839cc74a`), pair with Executor 01's frozen `selection-r4.json` and `drive-inventory.json` once posted in [`1CGIT1OlAjsqBHRCZVMrRMdwU-tVhhul6`](../executor-01), and run pristine `r4` (including `--run-strict-consumer`) plus your independent broken-copy test matrix on a workstation holding all four `r4` downloads.  
2. **Executor 04 ([Assignment 04](../executor-04/gui3-iteration-0007-executor-04-gpt-sol-6.2-integrate-the-checker-and-rehearse-the-re.md))**: Integrate the accepted patch and fixtures on a staging branch from `release/repo-2026-11-30-r4`, rerun `npm run check`, `npm test`, `npm run verify:release:test`, and `npm run verify:release`, and record the read-only rehearsal verdict in [`13SFTFtoe-E3Vytcr0HxILgFST_lX0Y4u`](../executor-04).
