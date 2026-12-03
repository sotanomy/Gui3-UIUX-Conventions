# Deliver a GUI3 edition through GitHub Releases

A GUI3 Release has four attachments: the working runtime ZIP, the editable repository ZIP, the cloneable Git bundle and their external SHA-256 receipt. Use the named attachments for offline delivery. GitHub’s automatic source archives contain the tagged source tree.

## Stage and verify a selected edition

1. In [Control](../control/), identify the independently frozen selection and its dated Drive inventory. Register their paths under the release ID in [config/github-releases.json](../config/github-releases.json). The selection supplies the tag, commit, filenames, sizes and digests. The [Git release guide](local-git.md) describes building the source ZIP and bundle.
2. Create a **draft** in [GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/new) for the selection’s tag. An existing tag must resolve to the selected commit. For a pending tag, use the full selected commit SHA as the draft target. Attach the four files.
3. Run [Verify GitHub release](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/release.yml) on `main`. Select the edition and the `verify` operation. It downloads the release, checks each file against Control, and runs the offline verifier, including a clean bundle clone and strict consumer replay. The run’s `release-verification` artifact contains the JSON report.
4. Review the report and publish the draft. Link the release and verification run from the edition’s decision or handoff. The same `verify` operation also checks a published edition.

For the imported r5 edition, start with a draft targeting `6db2fa4720dd21761ae8a3631e52c732efa4282a` and tag `release/repo-2026-12-01-r5`. Select `stage-archive` to retrieve the original three binaries from the registered archive commit and the original receipt from Latest Standard. After verification, the workflow attaches the missing files and checks all four by downloading them again. This operation can be rerun after an interrupted upload.

## Dev builds

The [build workflow](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/check.yml) checks the catalog and runs package tests. Its Tokens job builds the package, exercises the packed consumer, and uploads the tarball and `SHA256SUMS` as a commit-specific Actions artifact. Use the artifact for candidate review. Durable consumer downloads belong in the selected GitHub Release.
