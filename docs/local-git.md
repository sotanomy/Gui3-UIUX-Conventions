# Use the GUI3 repository release locally

The **bundle** gives you a local Git history you can clone, diff and merge. The **ZIP** contains the files from the same Git commit, with `README.md`, `packages/`, `tools/` and `docs/` at the repository root. The published r4 checksum receipt identifies both source downloads and the companion consumer runtime ZIP. This section uses PowerShell. The Python tools require Python 3.9+ and Git 2.31+.

The published history starts with the repository-relative files extracted from the 30 November 2026 r3 source package, tagged `release/source-2026-11-30-r3`. Tag `release/repo-2026-11-30-r3.1` identifies the developer checkout built on that baseline. This reconstructs the published source history. Your private branch history stays in your own repository. Revision r3.1 introduced the native repository format. Tag `release/repo-2026-11-30-r4` adds the current r4 consumer selection, live v6 workflow sources, and a matching source delivery. Existing r3.1 checkouts have a common ancestor and can fast-forward to r4.

## Start a new checkout

Point `$bundle` to your downloaded `.bundle`. Compare its SHA-256 with the accompanying checksum file before importing.

```powershell
$bundle = 'C:\Downloads\GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle'
Get-FileHash -Algorithm SHA256 $bundle
git clone $bundle gui3-uiux-conventions
cd gui3-uiux-conventions
git branch --show-current
git log --oneline --decorate -2
```

A plain clone checks out `main`. Its initial `origin` points to the downloaded bundle. Future release imports can name their bundle path directly.

## Update an existing checkout

Extract the repository ZIP **outside** your checkout and open PowerShell in the extracted directory. The helper uses Git to create a separate review branch and worktree from the current committed HEAD. That leaves your original branch, index and in-progress edits available while you review. Set your Git author identity in the existing repository if it needs a merge commit.

```powershell
$repo = 'C:\src\gui3-uiux-conventions'
$bundle = 'C:\Downloads\GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle'
$tag = 'release/repo-2026-11-30-r4'
$review = 'C:\src\gui3-review-r4'
$branch = 'review/gui3-r4'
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
git -C $repo diff --stat release/repo-2026-11-30-r3.1 $tag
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
py -3 tools/repository/export-release.py --repo . --baseline-tag release/repo-2026-11-30-r3.1 --include-tag release/source-2026-11-30-r3 --tag release/repo-2026-11-30-r4 --out C:\releases --name GUI3-UIUX-Conventions-Repository-2026-11-30-r4
```

The exporter runs `git archive` on the tagged commit, checks every ZIP member against its Git blob, verifies the bundle in an empty repository and performs a plain local clone of `main`. It publishes `HEAD`, `main` and the selected release tags. The bundle contains history reachable from the release commit, including committed authorship. Local remote-tracking names, hooks and repository configuration stay on the publishing machine. The ZIP and bundle preserve source at that tag. Restore historical offline fixtures as described in the repository README when a build or replay needs them.

## Verify a release candidate offline

Before proposing or filing a release in `Latest Standard/releases`, validate the runtime ZIP, repository source ZIP, Git bundle, external `.sha256` receipt, independent selection file, and read-only Drive inventory snapshot. Extraction and bundle cloning happen inside a temporary scratch directory and leave all input downloads untouched.

PowerShell:

```powershell
py -3 tools\repository\verify-release.py --release-dir C:\Downloads\gui3-r4 --selection C:\Downloads\gui3-r4\selection-r4.json --drive-inventory C:\Downloads\gui3-r4\drive-inventory.json --json-out $env:TEMP\gui3-r4-report.json
```

POSIX shell:

```sh
python3 tools/repository/verify-release.py --release-dir /path/to/gui3-r4 --selection /path/to/gui3-r4/selection-r4.json --drive-inventory /path/to/gui3-r4/drive-inventory.json --json-out /tmp/gui3-r4-report.json
```

`npm run verify:release -- ...` runs the same command across Windows and POSIX, and `npm run verify:release:test` exercises the offline miniature fixture and negative failure-layer suite without release downloads.
