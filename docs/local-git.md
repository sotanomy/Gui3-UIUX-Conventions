# Use the GUI3 repository release locally

Use the **r5 Git bundle** for a clonable history and the **r5 repository ZIP** for the same editable source tree. The 1 December r5 release includes Containers alpha.5, its seven-scenario Atlas source and the existing release checker. The tagged commit descends from repository r4.1. [Download both source files and the r5 runtime](../latest-standard/releases).

The published history starts with the repository-relative files extracted from the 30 November 2026 r3 source package, tagged `release/source-2026-11-30-r3`. Tag `release/repo-2026-11-30-r3.1` identifies the developer checkout built on that baseline. This reconstructs the published source history. Your private branch history stays in your own repository. Revision r3.1 introduced the native repository format. Tag `release/repo-2026-11-30-r4` adds the 30 November r4 consumer selection, live v6 workflow sources, and a matching source delivery. Repository edition `release/repo-2026-12-01-r4.1` adds the release checker accepted in Iteration 0007. The r5 tag descends from r4.1 and updates standalone Containers to alpha.5.

## Check the current downloads

Download the runtime ZIP, source ZIP, Git bundle and checksum file from [Latest Standard/releases](../latest-standard/releases) into the same directory. Open PowerShell in that directory to check the three file digests before importing the source.

```powershell
$receipt = 'GUI3-Latest-Standard-2026-12-01-r5.sha256'
Get-Content -LiteralPath $receipt | ForEach-Object {
    $digest, $filename = $_ -split '\s+', 2
    $actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $filename -ErrorAction Stop).Hash
    if ($actual -ine $digest) { throw "SHA-256 mismatch for $filename" }
    Write-Output "OK  $filename"
}
```

On Linux, run `sha256sum -c GUI3-Latest-Standard-2026-12-01-r5.sha256`. The expected result is three successful checks. After cloning the bundle, you can also compare every member of the published source ZIP with its Git blob by running the following command from the checkout. Set `$zip` to the downloaded source ZIP. The command prints the number of tracked files verified and raises an error on a difference.

```powershell
$zip = 'C:\Downloads\GUI3-UIUX-Conventions-Repository-2026-12-01-r5.zip'
py -3 -c "import runpy,sys; verify=runpy.run_path('tools/repository/export-release.py')['verify_zip']; print(verify('.', 'release/repo-2026-12-01-r5', sys.argv[1]))" $zip
```

## Start a new checkout

Point `$bundle` to your downloaded `.bundle`. Compare its SHA-256 with the accompanying checksum file before importing.

```powershell
$bundle = 'C:\Downloads\GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle'
Get-FileHash -Algorithm SHA256 $bundle
git clone $bundle gui3-uiux-conventions
cd gui3-uiux-conventions
git branch --show-current
git log --oneline --decorate -2
npm run doctor
npm test
```

A plain clone checks out `main`. Its initial `origin` points to the downloaded bundle. `npm run doctor` confirms Node.js 22.13+, npm 10+, Git 2.31+ and Python 3.9+ before you run offline checks or release tools. Future release imports can name their bundle path directly.

## Update an existing checkout

Extract the repository ZIP **outside** your checkout and open PowerShell in the extracted directory. The helper uses Git to create a separate review branch and worktree from the current committed HEAD. That leaves your original branch, index and in-progress edits available while you review. Set your Git author identity in the existing repository if it needs a merge commit.

```powershell
$repo = 'C:\src\gui3-uiux-conventions'
$bundle = 'C:\Downloads\GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle'
$tag = 'release/repo-2026-12-01-r5'
$review = 'C:\src\gui3-review-r5'
$branch = 'review/gui3-r5'
git -C $repo status --short
```

Select **one** import command.

| What is already in your local branch? | Command |
| --- | --- |
| A previous GUI3 bundle in Git history, or an existing repo receiving GUI3 for the first time | `py -3 tools/repository/review-release.py --repo $repo --bundle $bundle --tag $tag --review $review --branch $branch` |
| The old **r3 source ZIP** already imported at repo root and committed locally, with its own independent commit history | `py -3 tools/repository/review-release.py --repo $repo --bundle $bundle --tag $tag --baseline-tag release/source-2026-11-30-r3 --review $review --branch $branch` |

Use the second form only when your branch already represents that exact earlier import. Check its prior commit, the `packages/gui3-*/` layout and the release recorded in any old `.gui3-source-inventory.json`. The helper records the prior import as a merge parent without changing the local baseline tree. Git then computes changes from r3, including tracked removals, moves and binary updates. An ordinary first import instead combines the two histories and presents collisions as Git merge conflicts. Both forms preserve the release as an ancestor for the next update.

Review the original and proposed trees. `git diff` between the two branches shows the complete proposed change. The tag-to-tag diff shows the changes published in the release.

```powershell
git -C $repo diff --stat HEAD $branch
git -C $repo diff --name-status -M HEAD $branch
git -C $repo diff --stat release/repo-2026-11-30-r4 $tag
git -C $review status --short
```

For conflicts, run `git -C $review status`, resolve each intended file there, stage it with `git -C $review add -- <path>`, then run `git -C $review merge --continue`. A binary conflict needs a choice of file contents. `git -C $review merge --abort` cancels the active merge in that worktree. Repeat the tree comparison and run the package checks after resolving conflicts.

If the old source importer created a tracked `.gui3-source-inventory.json`, the review workflow preserves it. The Git-native workflow uses tags. You can retire the obsolete receipt on the review branch with `git -C $review rm --cached --ignore-unmatch -- .gui3-source-inventory.json`, then review and commit that change. The local copy remains on disk in that worktree and the repository’s ignore rule covers it.

When the review is ready, finish or set aside your own edits in the original checkout. Check its status before adopting the review.

```powershell
git -C $repo status --short
git -C $repo merge --ff-only $branch
```

If the original branch gained commits during review, bring those commits into the review branch, resolve any conflicts and repeat the checks before fast-forwarding. Your existing remote configuration stays in place.

## Bring in the next release

Run the same helper with the new bundle path, new release tag and a fresh review path/branch. Once the first integration has been committed, Git finds the common ancestor automatically. For a clean clone where you want an immediate fast-forward, the two built-in commands below do the same fetch and fast-forward. Set `$bundle` and `$tag` to the actual next release first.

```powershell
git fetch --atomic --no-tags $bundle "refs/tags/${tag}:refs/tags/${tag}"
git merge --ff-only "refs/tags/$tag"
```

A refusal to fast-forward means the histories need review or local commits diverged. Use the review worktree workflow for that case. A local release tag with different contents also stops the fetch so you can inspect the discrepancy.

## Produce the ZIP and bundle from a release commit

Commit the approved source changes on the published release lineage and tag the commit under `release/`. Future releases should descend from the preceding published tag. Select `--baseline-tag` and `--tag` from this lineage. Supply earlier tags with `--include-tag` when they should also appear by name in a fresh clone. Review the release manifest, restored dependencies and packages before filing the distribution.

```powershell
py -3 tools/repository/export-release.py --repo . --baseline-tag release/repo-2026-12-01-r4.1 --include-tag release/repo-2026-11-30-r4 --include-tag release/repo-2026-11-30-r3.1 --include-tag release/source-2026-11-30-r3 --tag release/repo-2026-12-01-r5 --out C:\releases --name GUI3-UIUX-Conventions-Repository-2026-12-01-r5
```

The exporter runs `git archive` on the tagged commit, checks every ZIP member against its Git blob, verifies the bundle in an empty repository and performs a plain local clone of `main`. It publishes `HEAD`, `main` and the selected release tags. The bundle contains history reachable from the release commit, including committed authorship. Local remote-tracking names, hooks and repository configuration stay on the publishing machine. The ZIP and bundle preserve source at that tag. Restore historical offline fixtures as described in the repository README when a build or replay needs them.

## Verify a release candidate offline

The release checker evaluates the specific delivery identified by an independently approved selection and a dated Drive inventory. To test the checker itself from the released checkout, run `npm run verify:release:test`. This regression suite builds its own fixtures and runs offline via `tools/repository/run-python.mjs` (`py -3`, `python` or `python3`). `npm run doctor`, `npm run check` and `npm test` run on both Linux and Windows; the original Iteration 0007 release acceptance was exercised on Linux.

### Repeat the accepted Iteration 0007 check

The Iteration 0007 rehearsal checked the original 30 November r4 delivery, before the repository r4.1 source edition was published. Put the four original files listed below in an empty `release-inputs` directory, the two frozen Control JSONs in a sibling `controls` directory, and the generated report outside both. Run the checker from the r4.1 checkout. The [acceptance record](../control/iterations/0007/executor-03/GUI3-0007-03-final-acceptance.md) records the tested scope.

| Original r4 input | Source |
|---|---|
| Runtime ZIP | [r4 consumer software and demos](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-11-30-r4.zip) |
| Source ZIP | [30 November r4 source snapshot](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.zip) |
| Git bundle | [30 November r4 repository history](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle) |
| Three-file checksum receipt | [30 November r4 receipt](../dev/previous-dev-releases/gui3-previous-releases/GUI3-Latest-Standard-2026-11-30-r4.sha256) |
| Independent selection and dated observation | Obtain `selection-r4-v2.json` and `drive-inventory-v2.json` from the inventory owner through the approved Control channel. The release archives exclude these internal records. |

The v2 Control pair is scoped to the original source and receipt. It will report a mismatch if given the r4.1 repository files. For current downloads, use the r5 receipt above. A complete check of a different delivery requires its own independent selection and dated observation.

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
