# Contributing

Use [Ideas](archive/ideas/) for proposals, [Dev](archive/dev/) for candidate builds and evidence, and [Control](archive/control/) to record a selection. Consumers find selected versions in [Latest Standard](archive/latest-standard/).

## Start or join an agent change

Find the numbered folder for your objective on `main`. A new iteration starts with a plan-only commit, followed by one prompt and a pending output file for each active slot. Merge this planning PR before execution and give the executors links to their files at that merge SHA. [Iteration directory](archive/control/iterations/) · [Planning skill and templates](tools/workflows/skills/gui3-plan-and-dispatch/SKILL.md)

In the work PR, include the completed `archive/control/iterations/NNNN/outputs/SS.md` (or `archive/control/iterations/NNNN/<follow-up>/outputs/SS.md`) with the implementation it describes. Record what the executor delivered, how it was checked and what remains. Link the assigned [`agent-task` Issue](.github/ISSUE_TEMPLATE/agent-task.yml) or [`proposal` Issue](.github/ISSUE_TEMPLATE/proposal.yml) with `Closes #N` (or `Refs #N` while work remains), verify the PR checks on the exact head commit, and merge with `--match-head-commit`. An independent slot may merge its own output earlier. The resulting files are readable on `main` and searchable after its automatic sync. [Repository agent instructions](AGENTS.md) · [GitHub work tracking and review](docs/github-work-tracking.md)

Run `python3 -m unittest discover -s tests -p test_iteration_records.py` to check the directory index and paired slot files before publishing. GitHub runs the same check in the repository test suite.

## Choose the package

Run `npm run packages` and open the manifest under `packages/gui3-*/`. For the owning specification, look under `docs/specs/`. A separately versioned reference Atlas can define an interaction without being the implementation deployed by the package. Check the selected version in [the catalog](config/package-catalog.json).

Keep changes to the relevant source, its test and its demo. For UI work, exercise the keyboard path and focus return in the host that the package supports. Record the affected view and package version when updating release evidence.

## Verify a change

Run `npm run check` and `npm test` from the root for the offline repository checks. Use the [package development guide](docs/package-development.md) for a real package build and consumer replay. An r3 package can require its own dependency kit or the compatibility build of Containers. Keep its lockfile and local dependency paths intact.

Run `git status --short` to review what the change produced. Check in code, manifests, fixtures, tests and build instructions together. Restore derived release files only when you need them for a comparison or replay. See the [release asset guide](docs/repository-layout.md).

## Release the repository

Use the [GitHub Releases guide](docs/github-releases.md) to stage the four selected downloads, verify their contents in Actions and publish the edition. The [build runs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/check.yml) carry the per-commit Tokens tarball used for review.

Start from the commit to be distributed. Review the package catalog, commit the checks and reproducible fixtures for the changes, link the evidence in Dev, and create the next release tag on main. Preserve the previous repository commit in the release history so existing checkouts can fetch and compare tags.

Use the [Git release guide](docs/local-git.md) to export a tracked-tree ZIP and a cloneable Git bundle. The published commit, tree, tag, archive filenames and SHA-256 values identify the release. Test the distributed files from a clean extraction and a fresh bundle clone. Run the offline root checks in both, then verify the package or workflow changed in this release.

Keep the runtime release separate from the repository edition. Each artifact has its own checksum. File the download links, exact Git commit and verification results alongside the runtime in the release index and Control register.

Before filing a candidate in Latest Standard, run the read-only offline release check (`npm run verify:release` or `tools/repository/verify-release.py`) against the runtime ZIP, repository ZIP, Git bundle, external `.sha256` receipt, independent selection JSON, and dated Drive inventory snapshot. The historical helper `tools/gui3-release/r3/verification/check-package-atlases.py` remains for archived `r3` bundles that carried `verification/offline-entry-checks.json` inside the ZIP. See [Local Git](docs/local-git.md#verify-a-release-candidate-offline) and [verifier fixtures](tools/repository/fixtures/verify-release/README.md).
