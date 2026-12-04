# Deliver a GUI3 edition through GitHub Releases

A GUI3 Release has four attachments: the working runtime ZIP, the editable repository ZIP, the cloneable Git bundle and their external SHA-256 receipt. Use the named attachments for offline delivery. GitHub’s automatic source archives contain the tagged source tree.

Each published edition has a decision in [Control](../control/README.md) that links its release, frozen selection, dated inventory and verification run. Start there to trace a download back to the decision that selected it.

## Stage and verify a selected edition

1. In [Control](../control/), identify the independently frozen selection and its dated Drive inventory. Register their paths under the release ID in [config/github-releases.json](../config/github-releases.json). The selection supplies the tag, commit, filenames, sizes and digests. The [Git release guide](local-git.md) describes building the source ZIP and bundle.
2. Create a **draft** in [GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/new) for the selection’s tag. An existing tag must resolve to the selected commit. For a pending tag, use the full selected commit SHA as the draft target. Attach the four files.
3. Run [Verify GitHub release](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/release.yml) on `main`. Select the edition and the `verify` operation. It downloads the release, checks each file against Control, and runs the offline verifier, including a clean bundle clone and strict consumer replay. When GitHub reports an asset digest, the verifier also requires it to match Control. The run summary links the Control files at the workflow revision, the tag commit, each verified download and the `release-verification` report artifact with its overall status.
4. Review the report and publish the draft. Link the release and verification run from the edition’s decision or handoff. The same `verify` operation also checks a published edition.

For the imported r5 edition, start with a draft targeting `6db2fa4720dd21761ae8a3631e52c732efa4282a` and tag `release/repo-2026-12-01-r5`. Select `stage-archive` to retrieve the original three binaries from the registered archive commit and the original receipt from Latest Standard. After verification, the workflow attaches the missing files and checks all four by downloading them again. This operation can be rerun after an interrupted upload.

Only the `verify` job reads the release, and it runs only from `main`. The `attach` job is the only step with `contents: write`, and it runs only after a successful `stage-archive` verification.

## Assemble a component release

A component release publishes one package with its workbenches and Atlas under its own tag, separate from the repository editions above. The edition route and its four attachments are unchanged. **GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0** uses tag `release/containers-v0.1.0` and eight attachments, which [`container-release.py`](../tools/repository/container-release/README.md) assembles and verifies from one tested commit. Its [release contract](../tools/repository/container-release/containers-0.1.0.json) fixes the filenames and archive layouts. [Release specification](../plans/container-consistency/release-0.1.0.md)

1. **Bind to a tested main SHA.** Choose a `main` commit whose **Repository checks** passed and that contains the accepted package, consumer and Atlas changes. Confirm that it is on `main`, then check it out in a complete clone. The assembler rejects a shallow clone and an abbreviated SHA.

   ```sh
   tested_sha=$(git rev-parse --verify "<commit>^{commit}")
   git fetch origin main && git merge-base --is-ancestor "$tested_sha" FETCH_HEAD
   git switch --detach "$tested_sha" && git status --porcelain
   ```

2. **Build the inputs at that commit.** Build and pack `packages/gui3-containers`, build the `demo` and `nested-activity-atlas` consumers, and build the Atlas downloads. Take the peer tarballs that the consumer lockfiles require from the `vendor/` and `lint-toolchain/vendor/` folders of `GUI3-N07-Containers-0.1.0-alpha.5-Source.zip`. That kit is `packages/gui3-containers/` in the r5 working release ZIP. The [tool README](../tools/repository/container-release/README.md#inputs) names the producer of each input.
3. **Assemble before the tag exists.** Run `assemble` with `--revision "$tested_sha"`. The Git bundle gets `refs/heads/main` from a temporary repository, so no remote tag is needed. If `release/containers-v0.1.0` already exists, it must resolve to `$tested_sha`. The command writes `$release_dir/assets/` and `$release_dir/receipt.json`, or it reports each rejected input and writes nothing. Rerun the same command after an interruption.
4. **Verify the staged files.** Run `verify` with `--receipt "$release_dir/receipt.json" --rebuild`. Keep the output with the release evidence.
5. **Hand off for publication.** After the milestone’s work is accepted, the release worker publishes the eight files from `$release_dir/assets` with the plugin command in the [release specification](../plans/container-consistency/release-0.1.0.md#publication-receipt), using `--ref "$tested_sha"`. The plugin creates the tag at that commit. To resume an interrupted upload, rerun it with the same commit and files.

## Check fresh GitHub downloads

After publication, check the files as a reader receives them. Download into an empty directory and save GitHub’s release record and the commit that the tag resolves to:

```sh
tag=release/containers-v0.1.0
gh release download "$tag" --repo duongtu-codex/Gui3-UIUX-Conventions --dir fresh
gh api "repos/duongtu-codex/Gui3-UIUX-Conventions/releases/tags/$tag" > release.json
tag_sha=$(gh api "repos/duongtu-codex/Gui3-UIUX-Conventions/commits/$tag" --jq .sha)
python3 tools/repository/container-release/container-release.py verify \
  --assets fresh --revision "$tested_sha" --receipt "$release_dir/receipt.json" \
  --github-release release.json --tag-commit "$tag_sha" --rebuild
```

`github-release` requires a published release with `draft` and `prerelease` both `false`, exactly the eight attachments in the `uploaded` state, and the local size and SHA-256 for each attachment that GitHub reports a digest for. `tag` requires the tag to resolve to `$tested_sha`. The other checks treat the downloads like staged files. They clone the downloaded bundle at the advertised revision and compare the source kit, notices and Atlas source with that clone. Without the original `receipt.json`, omit `--receipt` and compare the digests with the `.sha256` attachment and the published release notes.

## Generated release notes

[`.github/release.yml`](../.github/release.yml) groups GitHub’s generated notes by PR label. In the release form, choose the previous edition’s tag and select **Generate release notes**. Put the generated list below the edition’s own text, which names its Control decision, selection and verification run. The list describes the merged PRs, and the Control decision records what was selected.

GitHub reads the configuration from the release target. To preview the notes without creating a tag or release, call the generate-notes endpoint:

```sh
gh api -X POST repos/duongtu-codex/Gui3-UIUX-Conventions/releases/generate-notes \
  -f tag_name=release/next-preview -f target_commitish=main \
  -f previous_tag_name=release/repo-2026-12-01-r5 --jq .body
```

On 3 December 2026 the preview from r5 to the slot 03 branch listed PRs #1–#12 under **Other changes**, because none had a label. Dependabot labels its own PRs `dependencies` and `github_actions`. The other categories group PRs once they carry the labels named in the configuration.

## Per-commit Tokens builds

Every run of the [build workflow](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/check.yml) builds, checks and packs Tokens. It uploads `gui3-tokens-<built commit>` with the tarball, `SHA256SUMS` and `build-info.json`. The run summary repeats the record outside the artifact: built commit, parents, tree, `packages/gui3-tokens` subtree, package, tarball SHA-256, artifact ID and GitHub’s ZIP digest.

- **Push to `main`.** The built commit is the merged commit.
- **Pull request.** GitHub tests a merge of the PR head into its base, so the built commit is that test merge, not the head. The job stops unless the test merge’s second parent is the PR head. It records the base it merged and warns if the event reported a different base. When the branch is current with its base, the test-merge tree equals the head tree.

### Verify a build artifact

Give the verifier the run ID, or its URL, and the revision you expect it to have built. For a push, that is the commit on `main`. For a pull request, use the PR head or GitHub’s test-merge commit. It needs the GitHub CLI authenticated with read access to this repository, Python 3.12 or later, and Git 2.40 or later to recompute a test merge.

```sh
python3 tools/repository/verify-tokens-artifact.py <run-id> <expected commit>
```

The verifier uses read-only GitHub access and fetches commits into a temporary bare repository. If the job-log download fails, `gh run view --job <id> --log` reads the same job from GitHub’s run log archive. Each output line reports one check. The last line starts `VERIFIED` and names the main commit or PR test merge, or starts `NOT VERIFIED`. The exit status is `0` when every check passes, `1` when any check fails or an input is unavailable, and `2` for an invalid command line.

- **Build record.** The run is a completed `check.yml` run with a successful build job. Its job log, which is outside the artifact, prints exactly one `gui3-tokens-build/v1` record for this run and attempt. The upload step logged the artifact ID, size and digest that the REST API reports.
- **ZIP and tarball.** The ZIP hashes to GitHub’s artifact digest, and `build-info.json` equals the logged record. The tarball must match the SHA-256 in the job log, which detects a replaced tarball even when `SHA256SUMS` was rewritten to match. `SHA256SUMS` is reported separately, to distinguish accidental damage from replacement.
- **Git.** The built commit’s tree, parents and `packages/gui3-tokens` subtree equal the record. A push build must be in the history of its branch. A PR build must be a two-parent test merge whose second parent is the head that GitHub ran and whose first parent is on the PR’s base branch. Its tree must equal `git merge-tree` of those parents. The PR must still list that head.
- **Expected revision.** The revision you name must be the built commit, or the head of a PR build. If it is not, the verifier reports whether the run is older or newer and lists the runs of `check.yml` for that revision.

Each failure says what to do next. An expired artifact, a deleted log or a run from before the build record was added is reported as unavailable, with a rerun or newer-run suggestion.

- `--rebuild` runs `scripts/build.mjs` from the built commit after the preceding checks pass. Use it on a revision whose code you trust. It packs the resulting subtree in a temporary directory, then compares the bytes with the recorded digest. The recorded Node and npm versions give the closest reproduction.
- `--zip <file>` checks the original ZIP from the run’s artifact download against GitHub’s recorded digest. Use it if your CLI cannot follow the download redirect or if you saved the ZIP before expiry. The verifier still reads the job log and artifact metadata from GitHub. You can save a ZIP with `gh api repos/duongtu-codex/Gui3-UIUX-Conventions/actions/artifacts/<artifact-id>/zip > artifact.zip`.
- `--json <file>` writes the checks and the identified revision, artifact and tarball as JSON.

For example, `python3 tools/repository/verify-tokens-artifact.py 47053671812 2a292cba0da5f055967e01ee4af833a172a89c62` verifies the build for PR #22. It reports GitHub test merge `b229de2e…` of that head into base `b11a9c25…`, artifact ZIP `sha256:f3ccfefc…21c3`, and tarball `328e1393…4012d`.

Without the verifier, check by hand. Take the digest from the run summary or job log, not from the artifact:

```sh
gh run download <run-id> --repo duongtu-codex/Gui3-UIUX-Conventions --name gui3-tokens-<built commit> --dir tokens
cd tokens && sha256sum -c SHA256SUMS
echo '<tarball sha256 from the summary>  gui3-tokens-<version>.tgz' | sha256sum -c -
```

`SHA256SUMS` travels with the tarball, so it only detects accidental damage. The digest in the summary also detects a replaced tarball whose `SHA256SUMS` was rewritten to match. `gh run download` extracts the ZIP, so this route cannot compare the REST artifact `digest` with the ZIP. The pack is reproducible. A checkout whose `git rev-parse HEAD:packages/gui3-tokens` matches the recorded subtree produces the same bytes with `npm --prefix packages/gui3-tokens run build` and `npm pack ./packages/gui3-tokens --offline --ignore-scripts`, using the recorded Node and npm versions.

Use the artifact for candidate review. Durable consumer downloads belong in the selected GitHub Release.

## GitHub Actions updates

[`.github/dependabot.yml`](../.github/dependabot.yml) checks the Actions used by all four workflows every Monday and proposes them as one grouped PR with the commit prefix `ci`. That PR runs the same four **Repository checks** as any other PR. Dependabot runs receive no Actions secrets, and those checks need none. The Zilliz sync, hosted search and release verification run only on `main` and are not exercised by the PR.

Before merging an update, confirm in the PR run that:

- all four checks pass and the build summary still shows the artifact ID and ZIP digest from `actions/upload-artifact`
- `verify-tokens-artifact.py` passes for the PR run with its head as the expected commit. It reads the upload step’s digest and artifact ID lines from the job log, so a new `upload-artifact` major that changes them fails the **Upload record in the job log** check
- caches remain off. The tooling job sets `enable-cache: false` for `astral-sh/setup-uv` because no lockfile pins its packages. A new `actions/setup-node` major must not start a dependency cache, because the root has no lockfile
- the Node 20 deprecation warnings that the December 2026 runs show for `checkout`, `setup-node`, `upload-artifact` and `setup-uv` are gone or reduced

After merging, run `verify` for the current edition from `main` to check the updated `release.yml` actions.

## Private repository capabilities

Observed on 3 December 2026 for this user-owned private repository. The Actions answers came from a one-time probe job in [PR #17](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/17) ([job log](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/runs/47047016892/job/144049188938)).

| Capability | Observed answer | Use here |
| --- | --- | --- |
| Dependency review | `actions/dependency-review-action`: “Dependency review is not supported on this repository. Please ensure that Dependency graph is enabled along with GitHub Advanced Security.” The dependency-graph SBOM endpoint returned 404. | Not available. CI installs no npm packages, because the root and Tokens declare none. The index tests add unpinned `pymilvus` and `google-genai` through uv. Package lockfiles under `packages/` change with their package’s release decision. Dependabot covers only GitHub Actions. |
| Code scanning | REST alerts and default setup: HTTP 403 “Code scanning is not enabled for this repository.” | Not available without GitHub Advanced Security for a private repository. |
| Secret scanning | The Actions token received “Resource not accessible by integration.” This is a token permission limit, so the plan answer is not observed. | An administrator can check the [security settings](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/settings/security_analysis). Credentials stay in Actions secrets and out of tracked files. |
| Artifact attestations | `actions/attest-build-provenance`: “Feature not available for user-owned private repositories. To enable this feature, please make this repository public.” | Not available. The run summary and reproducible pack supply the build-to-revision link. |
| Environments | The environments API is readable from Actions. The plan’s baseline listed zero environments. | None needed now. See the next section. |
| GitHub Packages | Not probed. Publishing is not proposed. | See the next section. |

## Release environments, attestations and GitHub Packages

The consumer path is the verified Release download: the runtime ZIP with its offline demos, or the repository ZIP and bundle for source. No current consumer installs a GUI3 package from an npm registry. Repository consumers build from `packages/`, and Tokens candidates are reviewed from the per-commit artifact.

- **GitHub Packages.** Not adopted. Its npm registry requires a package scope that matches the owner, so `@gui3/tokens` would have to be renamed `@duongtu-codex/tokens`, which changes the exported name. Installation from a private registry would also need a token with `read:packages` on every consumer. Reconsider for a named consumer outside this repository that installs from a lockfile and cannot use the Release download.
- **Release environments.** Not adopted. The only privileged step attaches Control-verified bytes to a draft, and a maintainer reviews the report before publishing. An environment with required reviewers becomes worthwhile when a step publishes outside GitHub or uses a deployment secret, or when someone other than the person who started the run must approve.
- **Attestations.** These would sign the Tokens tarball and Release assets against the workflow and commit that produced them, for verification with `gh attestation verify`. They need a public repository, or a plan that offers them for private repositories. Until then, the frozen Control selection, the original receipt and the verification report remain the evidence.
