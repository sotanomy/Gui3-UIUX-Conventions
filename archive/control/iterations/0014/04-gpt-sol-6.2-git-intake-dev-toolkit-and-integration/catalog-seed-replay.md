# GUI3 Iteration 0014 · catalog-only staging

Executor 04 · 2 December 2026 · Git 2.56.1, Node.js 24.22.3 on Linux.

[Download 0014-04-active-catalog.bundle](https://drive.google.com/uc?export=download&id=1WcCmeS6QBbD1cJ6Q8kLjwcAd9sxi5ap-) · [Drive file](https://drive.google.com/file/d/1WcCmeS6QBbD1cJ6Q8kLjwcAd9sxi5ap-/view?usp=drivesdk) · [Executor 04 output](https://drive.google.com/drive/folders/1bH02d0CaC8nR7-u0sSjJdFXCy-GJFHXZ)

| Item | Verified identity |
| --- | --- |
| Bundle size | 105,601 bytes |
| Bundle SHA-256 | `a8d0b7bc2e17678cfcdbf30a096e3f6201b602e37062206fc9dcf5572c8fed55` |
| Only advertised ref | `refs/heads/gui3-0014-catalog-v1.1.0` |
| Only prerequisite and sole parent | `6db2fa4720dd21761ae8a3631e52c732efa4282a` (`release/repo-2026-12-01-r5`) |
| r5 tree | `a388390d65d9bb4f3720c91554321b701d8497e8` |
| Catalog commit | `a39a7a6561cba074f4f510c468a856d6ecd0b3e0` |
| Catalog tree | `cd2a7bc5473b827d21be26988c7c2b947c599d46` |
| Changed paths | 71 additions, exact path set from 01’s manifest. No deletions, edits or out-of-scope changes. |
| Drive readback | Correct parent folder. Downloaded 105,601 bytes with the same SHA-256. Byte-for-byte `cmp` exit 0. |

This bundle contains only Executor 01’s frozen catalog. It is not the 0013 integrated candidate, a runner handoff, an independent review, or a release decision.

## Inputs checked from downloaded bytes

| Input | Bytes | SHA-256 |
| --- | ---: | --- |
| [Released r5 full Git bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view), reassembled from the [four published parts](https://drive.google.com/drive/folders/1zYV05qOSK7X5M8ZAjluDVmWpYITCIcnG) | 22,312,256 | `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32` |
| [01’s untouched v1.1.0 patch](https://drive.google.com/file/d/1MxANBVu9NOg2xBoK0MvmY34LGp68-GhD/view) | 665,291 | `80b8b2ee3d0c039018932fd35986d8ff76667c523b4a1b2df02a65e40c224bab` |
| [01’s v1.1.0 frozen manifest](https://drive.google.com/file/d/16FnsmIClMvoCacVcXskA70ADs8qvKEKc/view) | 51,662 | `b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958` |

All four ZIP extractions exited 0. The published reassembler checked each binary part’s order, size and SHA-256 and the final bundle. An independent `sha256sum -c` matched the three inputs above.

## Reconstruct, import and verify

The following commands use a fresh working directory containing the r5 ZIPs and the two 01 files. Positive commands exited 0. Keep the filenames and exact bytes when downloading.

```bash
mkdir -p replay/r5
for archive in GUI3-r5-full-bundle-part-*.zip; do
  unzip -q "$archive" -d replay/r5
done
(cd replay/r5 && node reassemble-r5.mjs)

r5="$PWD/replay/r5/gui3-r5.bundle"
patch="$PWD/0013-01-conventions-coverage-catalog-v1.1.0.patch"
manifest="$PWD/0013-01-frozen-manifest-v1.1.0.json"
bundle="$PWD/0014-04-active-catalog.bundle"
base=6db2fa4720dd21761ae8a3631e52c732efa4282a
branch=gui3-0014-catalog-v1.1.0
ref="refs/heads/$branch"

sha256sum -c <<EOF
e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32  $r5
80b8b2ee3d0c039018932fd35986d8ff76667c523b4a1b2df02a65e40c224bab  $patch
b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958  $manifest
EOF

git clone --branch release/repo-2026-12-01-r5 "$r5" reconstruction
git -C reconstruction rev-parse HEAD 'HEAD^{tree}'
git -C reconstruction switch -c "$branch"
GIT_COMMITTER_NAME='Gemini Carbon A (Executor 01)' \
GIT_COMMITTER_EMAIL='executor-01@gui3.local' \
  git -C reconstruction -c commit.gpgsign=false -c core.hooksPath=/dev/null \
  am --committer-date-is-author-date "$patch"
git -C reconstruction log -1 --format='%H %P %T %cn <%ce> %aI %cI %G?'
git -C reconstruction bundle create "$bundle" "$ref" "^$base"
git bundle list-heads "$bundle"
wc -c "$bundle"
sha256sum "$bundle"

git clone --branch release/repo-2026-12-01-r5 "$r5" clean-r5-import
git -C clean-r5-import rev-parse HEAD 'HEAD^{tree}'
git -C clean-r5-import status --porcelain=v1 --untracked-files=all
git -C clean-r5-import cat-file -t a39a7a6561cba074f4f510c468a856d6ecd0b3e0 # exit 128 before import
git -C clean-r5-import bundle verify "$bundle"
git -C clean-r5-import fetch --no-tags "$bundle" "$ref:$ref"
git -C clean-r5-import switch "$branch"
git -C clean-r5-import rev-parse HEAD HEAD^ 'HEAD^{tree}'
git -C clean-r5-import fsck --connectivity-only --no-reflogs
```

For an import-only replay, download this bundle instead of recreating it, then start at the second `git clone`. The imported and locally reconstructed objects matched the manifest’s commit, sole parent and tree. `git bundle list-heads` and the binary header agreed on the one ref, and the header had exactly one prerequisite.

The comparison used `git diff-tree -z --no-commit-id -r --no-renames --name-status HEAD^ HEAD` in both checkouts. Exit 0 on the exact-set assertions against `git.changedPaths`. All 71 were status `A` and were under `tools/gui3-conventions-coverage/catalog/` or `tools/gui3-conventions-coverage/fixtures/contracts/`. Both worktrees were clean. The committed `catalog/index.json` matched 19,123 bytes and SHA-256 `8617c8ceffca7fa2c0c52461d57ba80937cdede738e523d35dfcac2a0ce22751`.

From the clean import, `node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs --verify-negative-controls --json` exited 0 with `VALID` and `negativeControlsVerified: true`.

Git reports the author and committer timestamp as `2025-12-02T05:20:00Z` from the published patch and the commit is unsigned (`%G? = N`). The manifest’s descriptive `git.authorTimestamp` lists 2026. No timestamp was overridden. The raw patch reproduced the pinned Git object exactly. [01’s reconstruction receipt](https://docs.google.com/document/d/1utL61GNGWyiDtl49YsG4IPf3DHqsc9sRK_zfZzgdR0k/edit)

## Empty repository control

```bash
git init --quiet empty-negative                               # exit 0
git -C empty-negative bundle verify "$bundle"                # exit 1
git -C empty-negative fetch --no-tags "$bundle" "$ref:$ref"   # exit 1
git -C empty-negative for-each-ref --format='%(refname)'       # exit 0, no refs
```

Both negative commands reported `Repository lacks these prerequisite commits` and the exact r5 commit `6db2fa4720dd21761ae8a3631e52c732efa4282a`. The fetch created no ref.
