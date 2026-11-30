# Offline Release Verifier Fixtures & Schema Guide

`tools/repository/verify-release.py` validates a proposed or published GUI3 Latest Standard release completely offline and leaves all input files byte-identical.

The historical r3 helper (`tools/gui3-release/r3/verification/check-package-atlases.py`) remains untouched for archived `r3` bundles that carry `verification/offline-entry-checks.json` inside the runtime ZIP. Under v6 filing rules (`r4+`), Dev QA reports stay in Dev outside the consumer distribution.

## Commands

The examples below replay the original 30 November r4 delivery and its independently frozen v2 Control records. The current release pairs the r4 working runtime with repository edition r4.1. See the [download and replay guide](../../../../docs/local-git.md#verify-a-release-candidate-offline) for the exact four historical inputs for this example. To exercise generated fixtures without the Control records, run `npm run verify:release:test`.

### POSIX (Linux / macOS)

```sh
python3 tools/repository/verify-release.py \
  --release-dir /path/to/r4-downloads \
  --selection /path/to/selection-r4-v2.json \
  --drive-inventory /path/to/drive-inventory-v2.json \
  --json-out /tmp/gui3-r4-report.json
```

Or through the cross-platform `npm` entry point:

```sh
npm run verify:release -- \
  --release-dir /path/to/r4-downloads \
  --selection /path/to/selection-r4-v2.json \
  --drive-inventory /path/to/drive-inventory-v2.json \
  --json-out /tmp/gui3-r4-report.json
```

### Windows PowerShell

```powershell
py -3 tools\repository\verify-release.py `
  --release-dir C:\Downloads\gui3-r4 `
  --selection C:\Downloads\gui3-control\selection-r4-v2.json `
  --drive-inventory C:\Downloads\gui3-control\drive-inventory-v2.json `
  --json-out $env:TEMP\gui3-r4-report.json
```

Or via `npm`:

```powershell
npm run verify:release -- `
  --release-dir C:\Downloads\gui3-r4 `
  --selection C:\Downloads\gui3-control\selection-r4-v2.json `
  --drive-inventory C:\Downloads\gui3-control\drive-inventory-v2.json `
  --json-out $env:TEMP\gui3-r4-report.json
```

Keep the four downloads identified by the selected delivery in the release directory. Store the selection, inventory, and report separately. Each extra file or folder is reported by name. The frozen selection can independently pin the receipt and all three downloads.

Explicit per-artifact flags (`--runtime-zip`, `--repo-zip`, `--bundle`, `--checksums`, `--tag`) may also be passed directly or combined with `--release-dir` when testing mutated copies. With --release-dir, each supplied release file must be a direct child of that directory. Use four explicit paths without --release-dir to verify downloads kept in different directories.

## Generate and Check the Miniature Fixture Offline

```sh
python3 tools/repository/fixtures/verify-release/build_miniature_fixture.py --out /tmp/gui3-mini-fixture
python3 tools/repository/verify-release.py \
  --release-dir /tmp/gui3-mini-fixture/release \
  --selection /tmp/gui3-mini-fixture/selection-miniature.json \
  --drive-inventory /tmp/gui3-mini-fixture/drive-inventory-miniature.json
```

Run the full automated regression suite (positive + 11 negative failure layers + `r3` preservation):

```sh
npm run verify:release:test
```

## Input Schema Summary

The following names describe the normalized fields used by the miniature fixtures. The production reader also accepts the Control v1 envelope with nested package identities, expected runtime members, and Drive folder and file records. The corrected r4 v2 input file names refer to the inventory revision.

### `--selection`
- `release` (or `releaseId` / `baseline`): release identifier string.
- `repositoryTag` (or `gitTag` / `tag`): tag in `release/` namespace (`release/repo-2026-11-30-r4`).
- `previousRepositoryTag` (optional): ancestor release tag (`release/repo-2026-11-30-r3.1`).
- `expectedCommit` / `expectedTree` (optional): expected Git commit and tree OIDs.
- `packages` (or `workingPackages`): list of selected npm identities (`name`, `version`, `formalPin`/`approvedPin`, `tarballMember`/`npmArchive`, `tarballSha256`/`packageSha256`, `driveFolderId`, `driveParentId`, `driveContentFolderId`, `tarballDriveId`, and `demo`/`dedicatedDemoAtlas` with `member`, `sha256`, `driveId`).
- `compatibility`: approved compatibility archives (`@gui3/containers@0.1.0-alpha.3` at `compatibility/gui3-containers-0.1.0-alpha.3.tgz`, `sha256`, `driveId`, `driveParentId`).
- `lockedExternalPeers`: locked external peer `.tgz` digests (`member`, `sha256`).
- `references`: adopted design references (`gui3-table-atlas`, `gui3-ui-container-atlas`) with `files` marking local ZIP assets vs `"optionalExternal": true` (`ui-container-atlas-v0.8.1-html.zip`).
- `held`: excluded Dev-only candidates (`@gui3/patterns@0.1.0-alpha.1`, `tarballSha256`, `forbiddenPrefix`).
- `members` (or `runtimeMembers` / `entries`): all remaining permitted runtime ZIP files (`START-HERE.html`, guides, registries, source ZIPs, strict-consumer scripts). `bookkeepingFiles` defaults to `["release-manifest.json", "SHA256SUMS.txt"]`.
- `drive`: `latestStandardRootId` (`1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK`), `releasesFolderId` (`1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`), and `releaseFiles` (the 4 expected filenames, Drive IDs, byte sizes, and SHA-256 values).

### `--drive-inventory`
- `capturedAt` (or `observedAt` / `listedAt`): RFC3339 UTC timestamp (`>=` release file `modifiedTime`).
- `items` (or `files` / `entries` / `folders`): read-only Drive metadata records containing `id`, `title` (or `name`), `parentId` (or `parents: [...]`), `mimeType`, `fileSize` (or `bytes`), and `modifiedTime`.

## Exit Codes & Remediation

| Exit Code | Meaning | Typical Codes & Remediation |
| --- | --- | --- |
| `0` | Complete match | All archive memberships, hashes, npm identities, dedicated demos, Git tree parity, and Drive parents verified. |
| `1` | Content, hash, Git, or Drive failure (or stale snapshot) | `UNAPPROVED_RUNTIME_MEMBER` (remove Dev/QA or unselected file), `MISSING_DEDICATED_DEMO` (restore package-local HTML demo), `HELD_PACKAGE_PRESENT` (keep held build in Dev), `PACKAGE_TARBALL_HASH_MISMATCH` / `PACKAGE_IDENTITY_MISMATCH` (re-align tarball with selection), `REPO_ZIP_GIT_TREE_MISMATCH` (re-export ZIP & bundle from same tagged commit via `export-release.py`), `DRIVE_BRIDGE_PARENT_MISMATCH` / `DRIVE_DUPLICATE_PACKAGE_OBSERVATION` (nest `1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M` once under `1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7`), `DRIVE_RELEASES_MEMBERSHIP_MISMATCH` (archive superseded files outside `releases`). |
| `2` | Missing or absent required input | Supply all 4 release artifacts, `--selection`, and `--drive-inventory`. |
