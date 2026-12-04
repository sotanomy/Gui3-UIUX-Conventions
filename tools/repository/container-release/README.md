# Containers component release

`container-release.py` assembles and verifies the eight GitHub Release files for **GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0**. Every file comes from explicit inputs and one full Git revision. The [release contract](containers-0.1.0.json) fixes the filenames, archive layouts and version checks. [Release specification](../../../plans/container-consistency/release-0.1.0.md) · [GitHub release guide](../../../docs/github-releases.md#assemble-a-component-release)

It needs Python 3.10 or later and Git 2.31 or later. The optional `verify --rebuild` and the tests also need Node.js 22.13 or later with npm.

## Inputs

| Option | Producer | Requirement |
| --- | --- | --- |
| `--repo`, `--revision` | Git | A complete clone holding the tested default-branch commit. Pass the full SHA. If `release/containers-v0.1.0` already exists, it must resolve to that commit. |
| `--package` | `npm pack ./packages/gui3-containers` after its build | `package/package.json` is `@gui3/containers@0.1.0`. The registry records the same version. |
| `--page capture-workbench=PATH` | `npm --prefix development/gui3-containers/demo run build` | The built single-file capture workbench. |
| `--page activity-bar=PATH` | `npm --prefix development/gui3-containers/nested-activity-atlas run build` | The built Activity Bar page. It must embed the SHA-256 of the `--package` tarball. |
| `--atlas-dir` | `npm run build` in the Atlas package | Its `dist/downloads/` folder. Only the three `ui-container-atlas-v0.9.0` files are read. The Atlas source ZIP must equal the Atlas source at the revision. |
| `--peers` | `GUI3-N07-Containers-0.1.0-alpha.5-Source.zip` (SHA-256 `435fd807…d046a`), which is `packages/gui3-containers/` in the r5 working release ZIP | Its `vendor/` and `lint-toolchain/vendor/` folders. Repeat the option for each folder. Every tarball that a required consumer lockfile names must be present with the locked integrity. Tarballs that no lockfile names, such as its `gui3-containers-0.1.0-alpha.5.tgz`, are ignored. The `qa/` tarballs from the N07 Dev Kit are optional. |
| `--out` | — | Receives `assets/` and `receipt.json`. |

Each page names only `@gui3/containers@0.1.0` and carries its `#third-party-notices` block. No page or Atlas file may load a script, stylesheet, image or frame from the network.

## Assemble

Build the inputs from a clean checkout of the tested revision, then run from the repository root:

```sh
python3 tools/repository/container-release/container-release.py assemble \
  --repo . --revision "$tested_sha" \
  --package "$build/gui3-containers-0.1.0.tgz" \
  --page capture-workbench="$build/n07-container-atlas.html" \
  --page activity-bar="$build/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0.html" \
  --atlas-dir packages/gui3-containers/gui3-ui-container-atlas/dist/downloads \
  --peers "$n07_source/vendor" --peers "$n07_source/lint-toolchain/vendor" \
  --out "$release_dir"
```

The command checks every input before it writes anything. It stages the files in `$release_dir/.staging-<sha>/`, verifies the staged set as `verify` does, then moves it to `$release_dir/assets/` and writes `$release_dir/receipt.json`. A rejected input is reported as `REJECTED` with the reason, and the command exits 1. A missing file or an unusable command line exits 2.

An interrupted run leaves its staged files. Rerun the same command: each staged file that still matches its input is reused, including the Git bundle, so the receipt keeps the same bytes. When `assets/` already holds identical files the command reports them as unchanged. It refuses to replace a different set.

## Output contract

| File | Contents |
| --- | --- |
| `gui3-containers-0.1.0.tgz` | The `--package` bytes. |
| `GUI3-Containers-0.1.0-runtime.zip` | `START-HERE.html` with local links to both workbench pages under `workbench/`, the Atlas copy under `atlas/` and the package under `vendor/`. Also `NOTICE.md`, the Atlas notices, `RELEASE.json` and `SHA256SUMS.txt`. |
| `GUI3-Containers-0.1.0-source.zip` | `packages/gui3-containers` at the revision under `source/gui3-containers/`, without the Atlas. It also holds the `development/gui3-containers` consumers and their lockfiles, the package and the locked peer tarballs under `vendor/` and `lint-toolchain/vendor/`, `NOTICE.md`, a generated `README.md` with the offline rebuild commands, `RELEASE.json` and `SHA256SUMS.txt`. |
| `GUI3-Containers-0.1.0.bundle` | Complete history advertising only `HEAD` and `refs/heads/main` at the revision. A plain clone checks out that commit. |
| `ui-container-atlas-v0.9.0.html`, `-html.zip`, `-source.zip` | The three Atlas downloads, unchanged. |
| `GUI3-Containers-0.1.0.sha256` | `sha256sum` lines for the seven payloads above. |

`receipt.json` lives outside `assets/`. It records the revision, tree, bundle refs, the size and SHA-256 of all eight files, the input page and peer digests, and the optional tarballs left out of the kit. Archives use fixed timestamps and sorted members. No repository file needs to contain an archive digest.

## Verify

```sh
python3 tools/repository/container-release/container-release.py verify \
  --assets "$release_dir/assets" --revision "$tested_sha" --receipt "$release_dir/receipt.json" --rebuild
```

Each line reports one check, followed by `VERIFIED` or `NOT VERIFIED`. The command clones the bundle into a temporary directory and checks every source-kit file, runtime notice and Atlas source file against that clone. Without a repository checkout this verifies the downloads against the advertised revision alone. `--rebuild` extracts the source kit and runs the commands from its README with `npm --offline`. The rebuilt package files must equal the tarball, and both rebuilt pages must equal the runtime pages byte for byte. After publication, add `--github-release` and `--tag-commit` as described in the [release guide](../../../docs/github-releases.md#check-fresh-github-downloads). `--json-out FILE` saves the results.

| Check | Fails when |
| --- | --- |
| `asset-set` | A file is missing, renamed or extra. |
| `checksums` | The `.sha256` file lists other names, a digest differs or two payloads share a digest. |
| `package` | The tarball's identity, registry version or required members differ. |
| `bundle`, `revision` | The bundle needs prerequisites, advertises other refs or clones another commit. |
| `receipt` | The revision, tree, size or SHA-256 differs from `receipt.json`. |
| `runtime` | Members, records, page versions, the package or Atlas copy, notices or a `START-HERE.html` link differ, or a page loads from the network. |
| `source-kit` | A source file differs from the revision, a consumer installs another package version, a required peer is missing, a tarball fails its lockfile integrity or a tarball is unreferenced. |
| `atlas-html`, `atlas-html-zip`, `atlas-source` | A distribution marker or Atlas version differs, a file links another Atlas version, or a source file differs from the revision. |
| `rebuild`, `github-release`, `tag` | Optional checks described above. |

## Tests

```sh
python3 -m unittest discover -s tools/repository/container-release -p 'test_*.py'
```

[Repository checks](../../../.github/workflows/check.yml) run this suite on every pull request and push to `main`: in the **Release verifier and index tests** job with Node.js 22's bundled npm, and in **Containers release tooling** with npm 11.19.1 and 12.2.3 on Node.js 24. `fixtures.py` builds a small Git repository with real `npm pack` tarballs, npm lockfiles and consumer builds, without network access. It reads the `npm pack --json` output of npm 10 and npm 12. The tests cover assembly before the tag exists, the existing-tag rules, resumption from staged bytes, the offline rebuild, and rejection of missing, extra, renamed, corrupt and wrong-version files, a bundle at another commit, stale consumer locks, integrity mismatches, network resources and shallow clones.
