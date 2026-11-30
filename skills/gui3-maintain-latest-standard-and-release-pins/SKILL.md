---
name: gui3-maintain-latest-standard-and-release-pins
description: Use when selecting working Dev packages for the Latest Standard distribution, resolving a specification conflict or updating a formal stability pin.
---

# Use and maintain GUI3 Latest Standard

## Establish the baseline for a consumer

1. Open the [Latest Standard folder](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) and its [release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit). Read the distributed working version and formal maturity pin for each package. Follow the matching package directory to its tarball, source and tested-use evidence. Refresh both version fields on every use.
2. Find the lowercase package folder in [gui3-plans-specs](https://drive.google.com/drive/folders/1MBuoJuhYVL7c-zF_8RDiF15J5jlFuBpi). Read its node manifest and the linked normative specification. Use the [master plan](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) for dependencies, acceptance criteria and the next evidence needed. Inspect the released workbench contract and token registry for implemented values.
3. For a runnable scenario follow the release index to the dedicated offline package Atlas for the selected npm name and version. The shared Decision Atlas links out to those entries. For an alpha use the [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) to locate its exact archive and report. For example, the November Table Atlas 2.7.3 is a design reference, an earlier shared offline chooser embedded N10 alpha.1, and the Dev index lists the separate alpha.2 candidate. Check the current artifacts before reusing this example.

## Reconcile the four project records and publish the release ZIP

Use the [GUI3 reconciliation register](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit) for [Dev](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq), [Ideas / References](https://drive.google.com/drive/folders/1VFfsKag7QQQ0RI4eru8j1Ku-RpJhQqJr), [Control](https://drive.google.com/drive/folders/1BdvtAZUVinYfcwfTrWFZ-sQI4BWwNCgG), and [Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK). The planner owns the register and assigns the writer for shared records. Each root has an authoritative source and an accountable role.

| Source | Owner | Information to reconcile |
|---|---|---|
| Dev | Package producer and independent QA reviewer | Versioned candidate, npm manifest, source, test evidence, QA disposition and its scope |
| Ideas / References | Reference curator | Observed app behavior, evidence, attribution, proposal and affected package or scenario |
| Control | Planner and assigned writer | Scope, assignment, decision, exception, source links, next action and handoff |
| Latest Standard | Release publisher | Selected working version and matching package directory, lifecycle maturity and any formal pin decision, consumer guidance and final ZIP receipt |

At planning, read the last verified inventory of all four roots. At handoff, compare affected records by stable Drive ID and revision, or by last modification and content hash for stored files. Inspect new files, changed versions, renamed or moved records, missing IDs and changed peer links. Before iteration closeout or a release build, list all four roots, check additions and removals in the relevant child folders, and reconcile outstanding rows against both package indexes and the package graph. Update a single row per package identity. Register a reference, plan, historical snapshot or Atlas under its own role. Record explicit links between a reference, its Dev implementation, its Control decision and the applicable Latest pin.

For a disagreement, record both source links, revisions and the affected field. Use the packed manifest and hash for installed identity, independent QA for tested scope, the observed reference evidence for attributed behavior, and the release decision plus Latest index for the approved pin. Route the discrepancy to the owner of that field. The planner tracks the next action and keeps the prior verified value visible until the owner resolves it. The designated writer reopens the changed destinations, verifies the resolved values, revisions, IDs and links, and records the readback. Independent package work may proceed.

For a promotion, match the authorized release decision to the exact package name, version and SHA-256. Record a Dev acceptance at the scope in its decision. Update the release pin and consumer information together, verify the destination archive and source, and update the register. A separately versioned adapter or bridge receives its own row even when another node hosts its files.

For a final release ZIP:

1. Inventory every first-party packed npm identity in Dev, including packages hosted under another node. Select the latest working Dev build for each identity using its archive manifest, delivery history and evidence for its advertised use. Working alpha packages belong in the distribution. Record its source ID, version, SHA-256, tested scope, known issues, external peers and lifecycle status. Carry a formal mature pin and its decision in a separate field. Preserve the package chronology when evaluating updates.
2. An explicitly QA-held replacement stays staged. Select its last known working predecessor, if available. If a package has no working version, record the exclusion, reason, owner and next action. Mirror the selected build’s tarball, source, dedicated offline package Atlas and QA evidence under the matching Latest package directory. Preserve older releases and identify reference assets by role. Compare the complete working-package set and hashes across Dev, Latest directories, register and ZIP manifest. If a fully offline install is advertised, verify it from the ZIP with an empty cache.
3. Publish a pair of final ZIPs directly in the [releases folder](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM) under Latest Standard. Use the same release identifier for the working distribution and its editable source companion for `gui3-uiux-conventions`. Keep each per-package source kit and candidate bundle with its owning package. Include release notes, inventories and member checksums in the corresponding final archives.
4. Read back both files from Drive. Verify each name, ZIP MIME type, parent folder ID, byte count and SHA-256 against the local delivery. Record both direct URLs, IDs and receipts in the Control register and release index. Confirm each link reopens its verified file.

## Prepare the source companion for the local Git repository

1. Read the final working distribution manifest. Match each selected npm identity, version and archive SHA-256 to its authoring source. Record separately the formal pin, any compatibility copy, included examples and shared applications. Keep held or unselected Dev candidates in their existing Dev locations. Identify the exact runtime ZIP and its SHA-256 in the companion.
2. Use stable, repository-relative destinations across releases. Include first-party implementation, sources for shipped tools, Atlases and examples, editable assets, license notices, manifests, build and test configuration, generators, fixtures and available dependency locks. Preserve package-internal paths and relative links. Put distinct compatibility source and reference material at explicit destinations. Keep downloaded dependencies, caches, secrets, Git history and unrelated build output out of repository import paths. Keep authored runtime JavaScript or vendored inputs needed by a documented build where they are the distributed source, and identify their origin.
3. Include an import guide and machine-readable inventory. For each source component record destination path, version, original Drive ID or exact source revision, source archive hash when available, distributable identity and hash when applicable, and any missing authoring input. Inventory the extracted files with checksums. Identify build commands, independently verified checks and source-only or unrebuildable scopes. If an input cannot be recovered for an older release, label the scope partial and identify the missing item. Do not substitute reconstructed source silently.
4. Extract into a clean directory and check member hashes, package manifests and path uniqueness, including Windows case-insensitive collisions. Exercise the available build or tests from the extracted tree and record checks that require other inputs. For local import, start from a clean checkout or separate worktree. Verify the ZIP receipt and inventory, compare the affected paths, apply only reviewed changes and explicitly reconcile deletions or renames. Use `git status --short` and `git diff --cached` after staging to review the intended commit. Leave commit and push to the repository owner unless separately assigned.

## File package Atlases under their owning packages

In Latest Standard, keep a package’s design-reference Atlas folder and its contents inside the owning package. For example, Table design references live at `gui3-table/gui3-table-atlas/` and UI Container design references live at `gui3-containers/gui3-ui-container-atlas/`. Keep each versioned, runnable demo and its local assets beside the package build they demonstrate. The shared Decision Atlas and register link to these package-owned entries. When relocating an existing Atlas folder, move it in place and confirm its parent and original Drive ID. For each design-reference Atlas included in the release ZIP, preserve the same child folder beneath the owning package. After extraction, match each reference path to the manifest and open the entry from each offline index that links to it, using its shipped relative link.

## Verify a separate demo Atlas for every distributed package

Each selected installable npm identity ships its own version-identified offline Atlas. Include standards, tokens, lint, QA tools, frameworks and independently versioned bridges. The package owner first stages the runnable entry point and local assets in the versioned Dev folder. New packages need this delivery before readiness. Show the exact archive filename, npm name, version and tarball SHA-256. Give the user a real fixture/input, an action and observable output. For tool packages identify the command and label captured output from the installed tool. State the demonstrated behavior, known limitations and open gates.

Independent QA repeats the scenario offline on the downloaded entry point and compares the output with the expected result. Link the exact Atlas hash, tarball hash, browser or tool/runtime, requests and errors in the evidence. Verify the working Atlas and assets in the matching Latest package folder and inside the extracted release ZIP. Use relative links in the offline Decision Atlas and release index so each package opens independently from disk. Keep Drive links for online navigation.

Reconcile the package name/version, archive and Atlas hashes, direct Dev and Latest Atlas file URLs, verification evidence, release ZIP receipt and relative entry path in the [Demo Atlases register](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=378419051). Verify the Drive IDs after filing and the relative links after extraction. Enter an available held preview in Dev as **HOLD** with its defect and next owner. Keep it outside the working package set. Record a missing Atlas as a delivery gap with an owner. Preserve existing formal pins and their recorded decision scope.

## Reconcile a discrepancy or promotion

| Question | Deciding evidence |
|---|---|
| Which version is distributed in the current ZIP? | Latest working Dev build for that packed identity, its matching Latest directory and the ZIP manifest |
| Which version carries formal stable approval? | Recorded promotion decision and the formal maturity pin |
| Which package/version would this archive install? | Tarball manifest, exports and checksum |
| Which behavior did QA exercise? | Versioned test report, locked inputs and actual demo route |
| What remains before approval? | Node-specific gate criteria and outstanding evidence |

For a documentation mismatch, compare the released contract or registry with the conflicting passage. Correct the active specification and any current index or machine-plan entry that repeats it. Preserve version-labeled historical measurements. For a naming correction, use a lowercase `gui3-` package-folder name and rename the folder in place. Preserve its Drive ID, children and access settings.

For an authorized promotion, locate the recorded release decision and match it to the exact Dev candidate, checksum and applicable gate evidence. While a formal decision is pending, record the missing evidence and owner. Apply the working-build selection rules independently. When a decision grants formal approval, confirm the exact artifacts and update the maturity pin, applicable specifications and index links. Preserve the distribution row for the selected working build when its version differs. Preserve other nodes' gate states and any existing open findings.

When several indexes link to an Atlas, inventory each link by role: released package, standalone candidate, shared chooser or design reference. Compare the HTML and source pair by revision and hash. Label older pairs as historical and retain their URLs. Link a new shared pair as current only after its independent acceptance and publication readback. A reference catalog entry should point to an observed source or capture and identify how much of the interaction was observed.

Read back the changed records. Confirm that the index opens the intended Drive IDs, that the final archive matches the verified bytes, and that online and offline Atlas links identify their actual demo versions. Report the approved pin, the supporting decision or discrepancy, and any remaining host or accessibility checks.
