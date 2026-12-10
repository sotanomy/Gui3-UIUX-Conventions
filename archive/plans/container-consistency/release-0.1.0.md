# GUI3 Containers 0.1.0 · GitHub Release specification

Publish `release/containers-v0.1.0` in `duongtu-codex/Gui3-UIUX-Conventions`. A consumer can install the package, open either offline workbench, inspect the source and verify exactly which bytes they downloaded. The title and release notes identify **GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0** and link the appropriate download for each use. [Iteration 0028](../../control/iterations/0028/plan.md) · [Release manifest](release-0.1.0.json)

## Version and scope

`gui3-uiux-containers` is the requested product. Its runtime package is `@gui3/containers`, located in `packages/gui3-containers`. Version `0.1.0` is the first ordinary version following `0.1.0-alpha.5`. The separately versioned `ui-container-atlas` moves from `0.8.1` to `0.9.0` for the new Capture Properties template. The existing `release/` tag namespace accommodates a component release alongside the repository editions. [Runtime manifest](../../packages/gui3-containers/package.json) · [Atlas manifest](../../packages/gui3-containers/gui3-ui-container-atlas/package.json) · [Previous edition](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/repo-2026-12-01-r5)

Iteration 0027 already delivered the interaction design, expandable capture results, inspector draft and focus behavior, and the Atlas authoring example. Chromium and Firefox replayed these using the old version identifiers. The rebuilt alpha.5 package had SHA-256 `81f6a353989656863e6eaf154f726ec4982302cd7a4279ff059b9be549867f0f`. The r5 selection records `634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926`. Build, identify and verify fresh archives for this release. [Independent replay](../../dev/gui3-containers/expandable-sections-replay.md) · [Integrated source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/3f762b8c8c793891799d3e6cfac72ab32ef689d7)

The release supports the tested standalone React workbench. The four shared hosts using Charts, Tree, Table or Forms have their own alpha.3 peer constraints. The frozen r5 edition, its package digests and its four-asset verifier describe that historical selection. Record the new component version and its standalone scope independently. A formal M5 or mature-pin claim requires its own native host, integrated fixture, accessibility and performance evidence. [Package catalog](../../config/package-catalog.json) · [N07 gate](../../plans-specs/gui3-containers/N07-containers-implementation-plan.md) · [Edition verifier](../../docs/github-releases.md)

## Required release assets

| GitHub attachment | Consumer use and readback |
| --- | --- |
| `gui3-containers-0.1.0.tgz` | Install with the recorded peers in a clean offline consumer. Check npm identity, registry, types, CSS and public imports. |
| `GUI3-Containers-0.1.0-runtime.zip` | Extract and open `START-HERE.html` from disk. Follow its local links to the capture explorer/inspector, the Activity Bar and the design Atlas. |
| `GUI3-Containers-0.1.0-source.zip` | Rebuild the runtime package and demo from editable source, lockfiles, documented peer archives and included licenses. Include the new tarball and matching peer tarballs so the clean install works offline. |
| `GUI3-Containers-0.1.0.bundle` | Verify the Git bundle and clone its advertised branch into an empty directory. The checkout must resolve to the full publication SHA. |
| `ui-container-atlas-v0.9.0.html` | Open the single file offline, find Capture Properties and operate both disclosures using pointer and keyboard. |
| `ui-container-atlas-v0.9.0-html.zip` | Extract the HTML collection, navigate from its index to the Capture Properties state pages and switch theme using local links. |
| `ui-container-atlas-v0.9.0-source.zip` | Extract the editable React source and lockfile, build the Atlas and exercise the template authoring route in a disposable copy. |
| `GUI3-Containers-0.1.0.sha256` | Verify exactly the seven named payloads above with `sha256sum -c` from a fresh download directory. |

The versioned source, kit and generated Atlas archives include their notices. Build from one checked Git revision. Put the final Git SHA, asset sizes and hashes in an external receipt so that a repository commit never needs to contain its own archive digest. Keep a staged set of assets available for a retry. [N07 kit inputs](../../development/gui3-containers/README.md) · [Atlas release builder](../../packages/gui3-containers/gui3-ui-container-atlas/scripts/package-release.mjs)

## From build to publication

1. **Runtime.** Align the package and registry version, the active consumer manifests and locks, the version assertions in packed QA, and the root package tooling. Existing selected versions and hashes describe r5. The root checker must still catch a mismatched new source version and verify the shared alpha.3 compatibility copy.
2. **Atlas.** Align `VERSION`, both package and lockfile versions, the download helpers and instructions. Exercise the normal build, its three named outputs, static state links and new-template flow. Versioned download links used by this distribution must resolve to this GitHub Release or to a sibling file in the kit.
3. **Distribution.** In parallel with both version changes, implement the component assembly and readback commands against the declared filenames. Test missing, renamed, corrupt and wrong-revision inputs. A temporary Git clone gives the bundle a usable ref at the tested SHA before the remote tag exists.
4. **Integrated evidence.** After the three work PRs are accepted, build the real artifacts in clean directories. Verify the packed workbench and Atlas in Chromium and Firefox with external networking disabled. Reuse the previous disclosure, tab, sash, overlay and Activity Bar checks. Record exact commands, browser versions, the 320 px case, keyboard focus, the supported host scope and the tested hashes. File the Control decision, release notes and durable download instructions before the release worker publishes. [Existing browser replay](../../development/gui3-containers/qa/verify-disclosure.mjs)

## Publication receipt

The merged manifest grants `merge: after-review` and names the release tag. After the four issues are closed and the four reviewed PR heads are recorded as accepted, the release worker continues the same `/ep` sweep with `release` and `github-write` capabilities. Select a passing default-branch SHA containing all four accepted changes. Build and recheck all eight files for that revision, verify their exact names and the receipt, then invoke the plugin with the full SHA and every asset. Set `$asset_dir` to the verified staging directory and `$tested_sha` to that full commit. [Plugin publication command](https://github.com/duongtu-codex/github-multiagent-plugin/blob/2aaa86c681cf067678ccf5cb2b06edf9673f15d1/docs/scenarios.md#deliver-a-milestone-across-boards)

```sh
gh-multiagent publish-release container-release-0028 \
  --repo duongtu-codex/Gui3-UIUX-Conventions --ref "$tested_sha" \
  --asset "$asset_dir/gui3-containers-0.1.0.tgz" \
  --asset "$asset_dir/GUI3-Containers-0.1.0-runtime.zip" \
  --asset "$asset_dir/GUI3-Containers-0.1.0-source.zip" \
  --asset "$asset_dir/GUI3-Containers-0.1.0.bundle" \
  --asset "$asset_dir/ui-container-atlas-v0.9.0.html" \
  --asset "$asset_dir/ui-container-atlas-v0.9.0-html.zip" \
  --asset "$asset_dir/ui-container-atlas-v0.9.0-source.zip" \
  --asset "$asset_dir/GUI3-Containers-0.1.0.sha256"
```

Add the prepared consumer notes and download guidance to the GitHub Release body, preserving the publisher’s asset-digest marker for retries. Verify on GitHub that the release is published, `draft` and `prerelease` are both `false`, the tag resolves to the tested SHA, and all eight attachments have the expected sizes and digests. Download them again as a repository reader. Check the receipt, clone the bundle, install the downloaded package and open the two downloaded workbenches. Post the URL, revision and readback results on the release Issue and milestone. Reuse the original tag, revision and matching asset bytes to resume an interrupted upload. [Repository releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases)
