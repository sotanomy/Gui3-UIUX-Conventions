# Publication and fresh-download readback recipe · `release/containers-v0.1.0`

Use this runbook immediately after all four Iteration 0028 Issues ([#139](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/139)–[#142](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/142)) are closed and accepted on `main` and `gh-multiagent ep` emits `"action": "publish-release"` for plan `container-release-0028`.

[Control decision](README.md) · [Consumer release notes](RELEASE-NOTES.md) · [Tool README](../../../tools/repository/container-release/README.md) · [GitHub Releases guide](../../../docs/github-releases.md#assemble-a-component-release)

## 1. Bind to the final passing `main` SHA

Select the `main` commit (`$tested_sha`) containing all four accepted PR merges and confirm that all four **Repository checks** (`check.yml`) have completed `SUCCESS` on `$tested_sha` before publishing:

```sh
git fetch origin main
tested_sha=$(git rev-parse --verify origin/main^{commit})
git merge-base --is-ancestor "$tested_sha" origin/main
gh pr checks --repo duongtu-codex/Gui3-UIUX-Conventions 142 || true
gh api "repos/duongtu-codex/Gui3-UIUX-Conventions/commits/$tested_sha/check-runs" \
  --jq '.check_runs[] | "\(.name): \(.status)/\(.conclusion)"'
```

## 2. Rebuild and assemble all eight contract files at `$tested_sha`

In a complete (non-shallow) checkout detached at `$tested_sha`, build `@gui3/containers@0.1.0`, both single-file N07 workbenches and the three `ui-container-atlas@0.9.0` downloads (or reuse verified staged producer outputs whose sources are unchanged since `$tested_sha`), then assemble and verify with `--rebuild`:

```sh
python3 tools/repository/container-release/container-release.py assemble \
  --repo . --revision "$tested_sha" \
  --package "$n07_dir/vendor/gui3-containers-0.1.0.tgz" \
  --page capture-workbench="$n07_dir/demo/dist/n07-container-atlas.html" \
  --page activity-bar="$n07_dir/nested-activity-atlas/dist/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0.html" \
  --atlas-dir "$atlas_dir/dist/downloads" \
  --peers "$n07_peers/vendor" --peers "$n07_peers/lint-toolchain/vendor" \
  --out "$release_dir"

(cd "$release_dir/assets" && sha256sum -c GUI3-Containers-0.1.0.sha256)

python3 tools/repository/container-release/container-release.py verify \
  --assets "$release_dir/assets" --revision "$tested_sha" \
  --receipt "$release_dir/receipt.json" --rebuild --json-out "$release_dir/verify-staged.json"
```

Confirm that the four revision-invariant digests match the Control decision:
- `gui3-containers-0.1.0.tgz`: `f74750e32e20fdf72ff412fd1aeec472379694e0b51be5b9ea859b24a3e53243` (`24,913` bytes)
- `ui-container-atlas-v0.9.0.html`: `32da22e441e96a347ccf5b44495be2015bdecea070e8514df0e08b69fb570541` (`2,127,214` bytes)
- `ui-container-atlas-v0.9.0-html.zip`: `9dba959f3fe507b8c6c7e9fa33e1c1ba8c0149a1335b9d4b929a14e9beed2338` (`26,039,709` bytes)
- `ui-container-atlas-v0.9.0-source.zip`: `4ba4fc68f8d03d7c544cbd2f0be12184f76f88f5265dd02b0447ebc11e9822e7` (`1,006,943` bytes)

## 3. Publish `release/containers-v0.1.0` through the multiagent plugin

Invoke `gh-multiagent publish-release` with `--ref "$tested_sha"` and all eight files from `$release_dir/assets`:

```sh
asset_dir="$release_dir/assets"
python3 "$GH_MULTIAGENT" publish-release container-release-0028 \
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

If an upload is interrupted, rerun the exact same command with the same `$tested_sha` and `$asset_dir`.

## 4. Set the release title and notes while preserving the asset-digest marker

Read the existing GitHub Release body, preserve its `<!-- github-multiagent release-assets ... -->` HTML comment line verbatim so idempotent retries continue to validate, and publish [`RELEASE-NOTES.md`](RELEASE-NOTES.md) with title `GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0`:

```sh
tag=release/containers-v0.1.0
marker=$(gh release view "$tag" --repo duongtu-codex/Gui3-UIUX-Conventions --json body --jq .body | grep -E '^<!-- github-multiagent release-assets .* -->$')
test -n "$marker"
{
  cat control/releases/containers-0.1.0/RELEASE-NOTES.md
  printf '\n%s\n' "$marker"
} > "$release_dir/release-body.md"
gh release edit "$tag" --repo duongtu-codex/Gui3-UIUX-Conventions \
  --title "GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0" \
  --notes-file "$release_dir/release-body.md" \
  --draft=false --prerelease=false
```

## 5. Fresh-download verification and consumer readback

Download all eight attachments as a repository reader into a brand-new empty directory, verify GitHub Release metadata (`draft: false`, `prerelease: false`, `8` `uploaded` assets, sizes and digests), tag resolution (`$tag_sha == $tested_sha`), bundle clone and offline source-kit rebuild, then install the downloaded tarball and open both downloaded workbenches offline:

```sh
mkdir -p "$release_dir/fresh"
gh release download "$tag" --repo duongtu-codex/Gui3-UIUX-Conventions --dir "$release_dir/fresh"
(cd "$release_dir/fresh" && sha256sum -c GUI3-Containers-0.1.0.sha256)
gh api "repos/duongtu-codex/Gui3-UIUX-Conventions/releases/tags/$tag" > "$release_dir/github-release.json"
tag_sha=$(gh api "repos/duongtu-codex/Gui3-UIUX-Conventions/commits/$tag" --jq .sha)
test "$tag_sha" = "$tested_sha"

python3 tools/repository/container-release/container-release.py verify \
  --assets "$release_dir/fresh" --revision "$tested_sha" \
  --receipt "$release_dir/receipt.json" \
  --github-release "$release_dir/github-release.json" \
  --tag-commit "$tag_sha" --rebuild \
  --json-out "$release_dir/verify-fresh.json"
```

Finally, post the published Release URL, resolved `$tested_sha`, all eight downloaded SHA-256 digests and the clean consumer + offline Chromium/Firefox readback receipt on [#142](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/142) and [Milestone 10](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/10), and rerun `gh-multiagent ep` to confirm board completion.
