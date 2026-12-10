# GUI3 Iteration 0007 · Field Contract & Fixture Guide (`v1`)

**Owner:** Executor 01 · Gemini Carbon A ([Assignment 01](https://docs.google.com/document/d/1HvxIdwOAuC72JV8nuwKekoG9nboGiKNHc8nFlE7HRbM/edit) · [Slot 01 Folder](https://drive.google.com/drive/folders/1CGIT1OlAjsqBHRCZVMrRMdwU-tVhhul6))  
**Consumers:** Executor 02 ([Assignment 02](https://docs.google.com/document/d/1jspxJbRzfyZb5swsuM5c7f8XbX6Fv6p4MUrjqTgzXDc/edit)), Executor 03 ([Assignment 03](https://docs.google.com/document/d/1pw7oHGOARj9s5cH5_g_jo882B4ihODOjV9_GHoXqhyU/edit)), Executor 04 ([Assignment 04](https://docs.google.com/document/d/1I1_UnMjUqTd88DjgBY_TGJWHQaDgLGSbrNfZs0Z_5os/edit))  
**Snapshot Timestamp:** `2026-11-30T12:48:47Z`

## 1. Core Security Invariant (No Self-Approval)

A candidate archive (`GUI3-Latest-Standard-Working-Release-*.zip`, repository `.zip`, `.bundle`, or candidate-supplied `.sha256`) **must never approve its own contents**:

1. **Authoritative Input (`selection-r4.json`, schema `gui3.release-selection.v1`)**: Defines the exact 4 release filenames, release parent ID, Git commit/tree/tag, 13 selected `@gui3/*` npm packages, 13 dedicated offline HTML demos, 5 formal pins, `@gui3/containers@0.1.0-alpha.3` compatibility tarball, 10 locked external peer tarballs, held packages (`@gui3/patterns@0.1.0-alpha.1`), Charts/bridge Drive nesting vs archive path rules, UI Container local vs optional external export rules, and the complete 100-member runtime allowlist (`expectedRuntimeEntries`).
2. **Read-Only Drive Snapshot (`drive-inventory-2026-11-30.json` / `drive-inventory.json`, schema `gui3.drive-inventory.v1`)**: Independently captured listing of [Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) (`1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK`) and [Latest/releases](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM) (`1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`). If `--drive-inventory` is omitted or older than a caller-specified freshness window, report the Drive layer as `UNVERIFIED` rather than contacting Google Drive over the network.
3. **Candidate Internal Bookkeeping (`release-manifest.json`, `SHA256SUMS.txt`)**: Checked **for internal consistency and agreement with `selection-r4.json`**. If a mutated candidate adds an unapproved file (whether a Dev QA report like `verification/offline-entry-checks.json` or an ordinary-looking file like `packages/gui3-charts/notes.txt`) and updates its own `release-manifest.json`, internal `SHA256SUMS.txt`, and a test-only outer `.sha256` receipt, the verifier **must fail at the content-allowlist layer** because `expectedRuntimeEntries` has no matching authorized entry (`heldAndForbiddenInRelease.unlistedFilePolicy == "REJECT_ANY_UNLISTED_MEMBER"`).

## 2. Schema Reference: `gui3.release-selection.v1` (`selection-r4.json` & `selection-mini.json`)

| Top-Level Key | Type | Contract & Verifier Responsibility |
|---|---|---|
| `schemaVersion` | `string` | Must equal `"gui3.release-selection.v1"`. |
| `releaseId` | `string` | Release identifier (`"2026-11-30-r4"` for full baseline; `"2026-11-30-mini-r4"` for mini fixture). |
| `authority` | `object` | `selfApprovalForbidden: true` plus canonical URLs for the [r4 receipt](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=459030689&range=A71:B88), [Distribution](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=480263902), [Demo Atlases](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=378419051), and [Release Index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit). |
| `releaseDownloads` | `object` | `releaseParentFolderId` (`1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM`), `expectedDirectChildCount` (`4`), `externalReceiptListsExactly` (exact 3 filenames in `.sha256`), and `files.{runtimeZip,repositoryZip,gitBundle,checksumReceipt}` (`filename`, `driveId`, `parentId`, `bytes`, `sha256` / `observedFileSha256`). Note: `.sha256` lists the 3 payload archives; `checksumReceipt.observedFileSha256` is verified against Drive snapshot/local file metadata when checking frozen r4, while mutation tests in Slot 03 may pass a test-only receipt flag or compare receipt lines against the 3 local archives to reach inner layers. |
| `gitDelivery` | `object` | `defaultBranch` (`"main"`), `releaseTag` (`"release/repo-2026-11-30-r4"`), `peeledTagRef`, `previousTag`, `commitOid`, `treeOid`, `trackedPathCount` (`2082`), and `requiredAdvertisedRefs`. In a scratch offline bundle clone, verify `HEAD == main == peeledTag == commitOid`, `HEAD^{tree} == treeOid`, and verify every member of `repositoryZip` matches the exact committed Git blobs (reusing `tools/repository/export-release.py:verify_zip`). |
| `counts` | `object` | Exact expected cardinalities: `selectedNpmPackages` (`13`), `dedicatedOfflineDemos` (`13`), `formalMaturityPins` (`5`), `sharedHostCompatibilityTarballs` (`1`), `lockedExternalPeerTarballs` (`10`), `heldPackagesInDev` (`1`), `releaseManifestEntries` (`98`), `runtimeBookkeepingFiles` (`2`), `runtimeZipTotalMembers` (`100`), `internalSha256SumsEntries` (`99`). |
| `formalPins` | `array` | The 5 formal maturity pins (`@gui3/standards@0.4.1`, `@gui3/tokens@0.4.0`, `@gui3/lint@0.1.0`, `@gui3/ux-core@0.1.0`, `@gui3/charts@0.1.0`) with `pinnedVersion` and `tarballSha256`. |
| `selectedPackages` | `array` | One object per selected npm identity (`13` in r4, `2` in mini fixture): `packageKey`, `npmName`, `version`, `isFormalPin`, `formalPin`, `repoDirectory`, `zipDirectory`, `driveRegistration` (`latestRegisteredFolderId`, `latestRegisteredParentId`, `nestedUnderPackageKey`), `tarball` (`zipMember`, `bytes`, `sha256`, `latestDriveId`, `devDriveId`), and `dedicatedDemo` (`zipMember`, `bytes`, `sha256`, `latestDriveId`, `devDriveId`, `replayEvidenceUrl`). Verifier must unpack `package/package.json` from each `tarball.zipMember` to confirm `name == npmName` and `version == selectedPackages[i].version`, and confirm all 13 `dedicatedDemo.zipMember` paths are distinct package-local `.html` files matching `dedicatedDemo.sha256`. |
| `chartsBridgeOwnershipRule` | `object` | Enforces that on Drive `gui3-echarts-offline-bridge` (`1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M`) has `parentId == 1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7` (`gui3-charts`), appears **at most once** in the `Latest Standard` subtree (`0` times directly under `Latest Standard` root), counts as its own selected npm identity (`@gui3/echarts-offline-bridge@5.6.1`), and uses `packages/gui3-echarts-offline-bridge/` in the runtime ZIP and Git repository. |
| `containersDualVersionRule` | `object` | Distinguishes `standaloneSelection` (`@gui3/containers@0.1.0-alpha.4` at `packages/gui3-containers/gui3-containers-0.1.0-alpha.4.tgz`) from `sharedWorkbenchCompatibility` (`@gui3/containers@0.1.0-alpha.3` at `compatibility/gui3-containers-0.1.0-alpha.3.tgz`, `countToward13SelectedPackages: false`). |
| `uiContainerReferenceRule` | `object` | Requires `includedInteractiveHtml` (`ui-container-atlas-v0.8.1.html`) and `includedEditableSource` (`ui-container-atlas-v0.8.1-source.zip`) inside the runtime ZIP while enforcing `optionalExternalStaticExport` (`ui-container-atlas-v0.8.1-html.zip`, `1kZNGvYdpCBHsW7SLVZmyx2VZ7vBkUzzK`, `25,962,112` B) is **external and excluded** from the consumer runtime ZIP. |
| `heldAndForbiddenInRelease` | `object` | Lists `heldPackages` (`@gui3/patterns@0.1.0-alpha.1`) and `explicitlyExcludedHistoricalQaExamples`, plus `unlistedFilePolicy: "REJECT_ANY_UNLISTED_MEMBER"`. |
| `expectedRuntimeEntries` | `array` | Exact 1-to-1 specification of all `100` runtime ZIP members (`98` with `inReleaseManifest: true` + `2` bookkeeping files; `99` with `inSha256Sums: true`). Each entry specifies `entryId`, `role`, `verificationMode`, `zipMember`, `allowedMemberPatterns`, `sha256` (for all `exact_sha256` entries), `bytes`, `driveId`, `driveParentId`, and `accountableRole`. |

### Matching `expectedRuntimeEntries` Without Self-Approval

To match a candidate runtime ZIP's file entries against `expectedRuntimeEntries`:
1. Reject directory-only ZIP entries, path traversal (`..`), absolute paths, backslashes, or duplicate member names.
2. Verify `SHA256SUMS.txt` parses cleanly, contains exactly `counts.internalSha256SumsEntries` (`99` in r4) unique sibling paths (every file except `SHA256SUMS.txt` itself), and every listed digest matches the actual uncompressed member bytes in the ZIP.
3. Verify `release-manifest.json` lists `workingPackageCount == counts.selectedNpmPackages` (`13` in r4) matching `selectedPackages` and accounts for `counts.releaseManifestEntries` (`98` in r4) non-bookkeeping members.
4. Establish a strict **1-to-1 bijection** between the `100` non-directory ZIP members and `expectedRuntimeEntries`:
   - For `verificationMode == "exact_sha256"` (95 entries in r4: 76 stored folder files + 3 Latest root archives + 6 `strict-consumer` files + 10 locked external peer tarballs): member path must belong to `allowedMemberPatterns` AND `sha256(member_bytes) == entry.sha256` AND `len(member_bytes) == entry.bytes`.
   - For `verificationMode in ("rendered_google_doc", "generated_instruction_listed_in_manifest_and_sha256sums", "bookkeeping_manifest_checked_against_owner_selection", "bookkeeping_checksum_list_verifying_99_siblings")` (the 5 non-binary/packager-rendered entries: N07 compatibility guide rendered from Doc `15Y2MdYrcn6K8FDBHLEnp6x3b7TnjsTLpCs86z8kAnjs`, `START-HERE.html`, `README.md`, `release-manifest.json`, `SHA256SUMS.txt`): member path must belong to `allowedMemberPatterns` and pass internal checksum/manifest checks.
   - Any unmatched ZIP member (extra QA file, held `@gui3/patterns` archive, or arbitrary benign-named file) or any unsatisfied `expectedRuntimeEntries` row (e.g. missing Table demo) **must fail with a nonzero exit code** naming the exact member path, role, Drive ID (if any), and expected vs observed value.

## 3. Schema Reference: `gui3.drive-inventory.v1` (`drive-inventory-2026-11-30.json` / `drive-inventory.json`)

- `capturedAtUtc`: ISO-8601 UTC capture timestamp (`"2026-11-30T12:48:47Z"`).
- `folders[]`: Each folder's `driveId`, `title`, `parentId`, `role`, `packageKey`, `npmName`, `selectedVersion`, `etag`, `modifiedTime`, `owner`, `viewUrl`.
- `files[]`: All 86 in-scope Drive items (`4` in `releases/`, `4` at `Latest Standard` root, and `78` across the 14 package/reference subfolders), with `driveId`, `title`, `parentId`, `mimeType`, `isNativeWorkspaceDoc`, `bytes`, `sha256` (for all 84 stored binaries), `etag`, `modifiedTime`, `accountableRole`, `role`, `version`, `in78PackageAndReferenceCount`, `zipDisposition`, `zipMember`, `exportedRepresentation` (for native Google Docs), and `approvalRecordUrl`.
- `bridgeOwnershipObservation`: Pre-computed and raw folder-verifiable summary confirming `gui3-echarts-offline-bridge` (`1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M`) has sole parent `1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7` (`gui3-charts`) and `0` instances directly under `Latest Standard` root (`1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK`).

## 4. Miniature Valid Fixture (`fixture-mini-r4.zip`)

Unpack `fixture-mini-r4.zip` into a scratch folder to exercise positive and negative test layers immediately in `< 1s`:
- `fixture-mini-r4/selection-mini.json` (`gui3.release-selection.v1`)
- `fixture-mini-r4/drive-inventory-mini-2026-11-30.json` (`gui3.drive-inventory.v1`)
- `fixture-mini-r4/releases/GUI3-Mini-Working-Release-2026-11-30-r4.zip`
- `fixture-mini-r4/releases/GUI3-Mini-Repository-2026-11-30-r4.zip`
- `fixture-mini-r4/releases/GUI3-Mini-Repository-2026-11-30-r4.bundle`
- `fixture-mini-r4/releases/GUI3-Mini-2026-11-30-r4.sha256`
