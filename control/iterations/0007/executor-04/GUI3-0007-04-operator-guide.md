# GUI3 Iteration 0007 operator guide

The integrated source candidate is commit `16a746aec5b0225f3a33c6a2b7e3da401d70457e`, tree `facde3e0e221abe9e064ffc7116d95a394e3c104`. Its [self-contained candidate bundle](https://drive.google.com/file/d/1fCWE3JtcYzezd6qOlduuNhG_gWxsB7EL/view) is 22,169,359 bytes, SHA-256 `8a2e522fd78b3089cff67d808aacf095b0c22fba1997644243a7b90e38e6f082`. The published r4 tag remains `e380dee70a7cf0b79faef1154e102bcf8c19345c`.

Run the release checker from a review worktree. It reads six inputs. Keep only the four release downloads together in the release directory. Place the two independent Control records in a sibling directory and write the output report outside both. The checker works offline on previously downloaded files.

| Input | Files for the r4 rehearsal |
|---|---|
| Release directory | [Working runtime ZIP, repository source ZIP, Git bundle and SHA-256 receipt](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM) |
| Independent selection | `selection-r4-v2.json` from the approved inventory handoff |
| Dated Drive observation | `drive-inventory-v2.json` from the same approved handoff |

Obtain the matched v2 pair through your project's approved inventory channel. Confirm their recorded digests before running. The earlier pair with unversioned names records a superseded layout and produces a content discrepancy on r4.

For a PowerShell review, substitute the two local paths. The dedicated remote-tracking ref and detached worktree leave your current branch and working files available.

```powershell
$repo = 'C:\src\gui3-uiux-conventions'
$bundle = 'C:\Downloads\GUI3-0007-integrated-release-checker.bundle'
$review = Join-Path (Split-Path -Parent $repo) 'gui3-0007-review'
$incoming = 'refs/remotes/gui3-candidate/iteration-0007'
git -C $repo fetch --no-tags $bundle "refs/heads/iteration/0007-verified-release-checker:$incoming"
git -C $repo log --oneline "release/repo-2026-11-30-r4..$incoming"
git -C $repo diff --stat "release/repo-2026-11-30-r4..$incoming"
git -C $repo worktree add --detach $review $incoming
Set-Location $review
```

The log and diff commands use the r4 tag from the [published source bundle](https://drive.google.com/file/d/1a1V0EXuRfc5N2UKzGhaev2HqzV7h224_/view). For a new checkout, clone the integration bundle with `git clone --branch iteration/0007-verified-release-checker GUI3-0007-integrated-release-checker.bundle gui3-0007-review` and enter that directory.

PowerShell verification, with the downloaded files in the directories described above:

```powershell
$inputs = 'C:\Downloads\gui3-0007'
npm run verify:release -- --release-dir "$inputs\release-inputs" --selection "$inputs\controls\selection-r4-v2.json" --drive-inventory "$inputs\controls\drive-inventory-v2.json" --json-out "$inputs\r4-report.json"
```

POSIX verification:

```sh
inputs="$HOME/Downloads/gui3-0007"
npm run verify:release -- --release-dir "$inputs/release-inputs" --selection "$inputs/controls/selection-r4-v2.json" --drive-inventory "$inputs/controls/drive-inventory-v2.json" --json-out "$inputs/r4-report.json"
```

Exit zero means the supplied release and dated observation passed the checks. A nonzero exit produces diagnostics. Read the first affected path or Drive ID and its expected and observed values. Apply the correction at its source, then rerun on a fresh copy.

| Reported issue | Correction |
|---|---|
| Extra runtime file, missing demo or held package | Rebuild the proposed ZIP from the independently approved selection. Restore the required dedicated demo or omit an unselected file. Keep the real selection fixed while checking the candidate. |
| Changed tarball or mismatched receipt | Retrieve the selected immutable input. Verify its name, byte count, checksum and packed identity before rebuilding the receipt. |
| Wrong Git tree or tag | Recreate source artifacts from the tracked commit named in the decision. Check the bundle refs and ZIP root. |
| Duplicate or misplaced Drive item | Inspect the reported folder IDs and observation date, then ask the registered owner to correct the filing and supply a fresh listing. |
| Stale delivery file | Match the receipt filename and the four selected downloads. Separate older downloads outside the release directory. |
| Invalid input or unverified Drive observation | Check the schema and the capture date. Obtain the frozen selection and dated inventory from their owner and repeat the check. |

The local observation covers Drive at its capture time. Reopen the live release folder by ID before filing any new delivery. `npm run check`, `npm test` and `npm run verify:release:test` exercise the repository and its miniature fixtures. Acceptance of a new delivery also requires the exact artifacts and independent selection for that delivery.

Linux exercised both the public npm verifier and the repository test commands offline. The PowerShell commands are provided for Windows users and have not been run on a Windows machine.
