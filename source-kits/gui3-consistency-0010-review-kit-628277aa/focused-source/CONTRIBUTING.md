# Contributing

## Choose the package

Run `npm run packages` and open the manifest under `packages/gui3-*/`. For the owning specification, look under `plans-specs/`. A separately versioned reference Atlas can define an interaction without being the implementation deployed by the package. Check the selected version in [the catalog](config/package-catalog.json).

Keep changes to the relevant source, its test and its demo. For UI work, exercise the keyboard path and focus return in the host that the package supports. Record the affected view and package version when updating release evidence.

## Verify a change

Start with the [engineering constitution](.agent/CONSTITUTION.md) and follow the [routing index](.agent/INDEX.md) for the affected paths. In a development checkout, run `npm run verify:all`. To include a committed change in the package checks, pass a comparison point with `npm run verify:all -- --base <base-commit>`. An extracted source archive has no Git comparison point; give the actual changed paths with `npm run verify:all -- --files <changed-path> ...`. With pnpm already installed, `pnpm verify:all` runs the same aggregate. Regenerate source-owned catalogs with `npm run consistency:generate` after an owner changes, then rerun the aggregate.

Run `npm run check` and `npm test` from the root for the offline repository checks. Use the [package development guide](docs/package-development.md) for a real package build and consumer replay. An r3 package can require its own dependency kit or the compatibility build of Containers. Keep its lockfile and local dependency paths intact.

Run `git status --short` to review what the change produced. Check in code, manifests, fixtures, tests and build instructions together. Restore derived release files only when you need them for a comparison or replay. See the [release asset guide](docs/repository-layout.md).

## Release the repository

Start from the commit to be distributed. Review the package catalog, commit the checks and reproducible fixtures for the changes, link the evidence in Dev, and create the next release tag on main. Preserve the previous repository commit in the release history so existing checkouts can fetch and compare tags.

Use the [Git release guide](docs/local-git.md) to export a tracked-tree ZIP and a cloneable Git bundle. The published commit, tree, tag, archive filenames and SHA-256 values identify the release. Test the distributed files from a clean extraction and a fresh bundle clone. Run the offline root checks in both, then verify the package or workflow changed in this release.

Keep the runtime release separate from the repository edition. Each artifact has its own checksum. File the download links, exact Git commit and verification results alongside the runtime in the release index and Control register.

Before filing a candidate in Latest Standard, run the read-only offline release check (`npm run verify:release` or `tools/repository/verify-release.py`) against the runtime ZIP, repository ZIP, Git bundle, external `.sha256` receipt, independent selection JSON, and dated Drive inventory snapshot. The historical helper `tools/gui3-release/r3/verification/check-package-atlases.py` remains for archived `r3` bundles that carried `verification/offline-entry-checks.json` inside the ZIP. See [Local Git](docs/local-git.md#verify-a-release-candidate-offline) and [verifier fixtures](tools/repository/fixtures/verify-release/README.md).
