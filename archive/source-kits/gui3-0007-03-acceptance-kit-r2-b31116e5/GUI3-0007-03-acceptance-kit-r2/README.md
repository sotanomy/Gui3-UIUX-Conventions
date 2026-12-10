# GUI3 0007 · Executor 03 · Independent acceptance kit (r1)

This kit tests the release checker from slot 02. It needs the selection frozen by slot 01 and a fresh copy of the four r4 release files. Every case starts from a disposable copy and carries exactly one change. The kit never writes to its inputs.

| Path | Purpose |
|---|---|
| `tools/fixturelib.py` | ZIP rewrite, re-blessing of `release-manifest.json` and `SHA256SUMS.txt`, test-only outer receipts, Drive-snapshot edits |
| `tools/make_cases.py` | Builds P0 and N1–N9b, one change per case (`--profile r4` or `--profile mini`) |
| `tools/selfcheck.py` | Proves each case differs from P0 by its intended change only, and reports inner and outer consistency |
| `tools/run_matrix.py` | Runs any checker command template per case and grades the exit code and diagnostic |
| `tools/baseline_r4.py` | Independent facts for downloaded r4 files: receipt, register values, repo-ZIP tree and paths |
| `tools/make_mini_release.py` | Builds a small r4-shaped release (real tarballs, stub demos, Git repo, bundle, receipt) |
| `fixtures/mini/`, `fixtures/mini-cases/` | The built mini fixture, its 13 cases and `selfcheck.json` |
| `evidence/` | Baseline, root checks, strict replay, Drive observation, harness self-test |

All scripts use only the Python standard library and Git. Run them with `python3 -I` (Windows: `py -3 -I`). Keep downloads, extracted archives and scripts in separate directories.

## Cases

| Id | Single change | Layer that must report it | Diagnostic must name |
|---|---|---|---|
| P0-pristine | none | all checks pass | report: 13 identities with the bridge counted once, 13 demos, alpha.4 standalone plus alpha.3 compatibility, optional static export external |
| N1-raw-bridge-qa-blessed | raw bridge QA capture added. Manifest, SHA256SUMS and receipt are rebuilt | membership against 01's selection | the member path |
| N2-ordinary-unapproved-blessed | innocuous `notes.md` added and re-blessed | membership (no Dev filename pattern) | the member path |
| N3-missing-table-demo | Table dedicated demo removed and re-blessed | required demo | `@gui3/table` and the demo path |
| N4-held-patterns-tarball | held `@gui3/patterns` 0.1.0-alpha.1 tarball added and re-blessed | held identity | `@gui3/patterns` or the path |
| N5a-bridge-misplaced-parent | bridge folder re-parented to the Latest root in the copied snapshot | Drive ownership | bridge ID and its parent |
| N5b-bridge-duplicated | second bridge folder at the Latest root, with copied children | Drive ownership | the duplicate ID or the word "duplicate" |
| N6-changed-tarball-blessed | one byte changed inside the Charts tarball (same name and version). All candidate digests updated | tarball identity | `@gui3/charts` and the selected SHA-256 |
| N7-source-zip-other-tree | repo ZIP replaced by r3.1 bytes (tree `2ce48023…`) with a matching test receipt | source tree | repo ZIP name or "tree", plus the expected and observed tree |
| N8a-stale-release-file-local | old r3.1 `.sha256` placed beside the four files | four-file delivery | the old filename |
| N8b-stale-release-file-snapshot | old file listed under releases in the snapshot | four-file delivery (snapshot) | the old filename or its node ID |
| N9a-swapped-outer-digests | repo ZIP and bundle digests swapped in the receipt | outer receipt | the file names |
| N9b-wrong-runtime-digest | runtime ZIP digest changed in the receipt | outer receipt | the runtime ZIP name |

Grading in `run_matrix.py` works as follows:
- **Must pass:** a case expected to pass needs exit 0.
- **Must fail:** a case expected to fail needs a nonzero exit, and every token group listed for it must appear in stdout, stderr or the report.
- **Wrong layer:** an output that contains only generic checksum wording is graded `FAIL(wrong-layer)`.

## Commands (POSIX)

```sh
K=/path/to/kit; R4=/path/to/r4-downloads      # 4 files, never modified
SEL=/path/to/01/selection-r4.json; INV=/path/to/01/drive-inventory.json
python3 -I $K/tools/baseline_r4.py "$R4"
python3 -I $K/tools/make_cases.py --profile r4 --base "$R4" --inventory "$INV" --sources $K/sources-r4 --out ./cases-r4
python3 -I $K/tools/selfcheck.py ./cases-r4
python3 -I $K/tools/run_matrix.py --cases ./cases-r4 --selection "$SEL" --offline \
  --checker-rev "<02 commit> <bundle sha256>" --out ./matrix-r4 \
  --checker-cmd "python3 -I /path/to/checker/<entry> --release {release} --selection {selection} --drive-inventory {inventory} --report {report}"
```

## Commands (Windows PowerShell)

```powershell
$K="C:\gui3\kit"; $R4="C:\gui3\r4"; $SEL="C:\gui3\01\selection-r4.json"; $INV="C:\gui3\01\drive-inventory.json"
py -3 -I "$K\tools\baseline_r4.py" $R4
py -3 -I "$K\tools\make_cases.py" --profile r4 --base $R4 --inventory $INV --sources "$K\sources-r4" --out .\cases-r4
py -3 -I "$K\tools\selfcheck.py" .\cases-r4
py -3 -I "$K\tools\run_matrix.py" --cases .\cases-r4 --selection $SEL --checker-rev "<02 commit> <sha256>" --out .\matrix-r4 `
  --checker-cmd "py -3 -I C:\gui3\checker\<entry> --release {release} --selection {selection} --drive-inventory {inventory} --report {report}"
```

`--offline` wraps each run in `unshare -rn` and works on Linux only. On Windows, disconnect the network or block the process before running. Only the POSIX path (Linux, Python 3.13.18, Git 2.43.0, Node 22.23.5, npm 10.9.9) was actually exercised. The PowerShell lines are untested.

`sources-r4/` holds the mutation inputs, all taken from Drive with their IDs recorded in `sources-r4/SOURCES.json`:
- the raw QA capture (`1R82va66lN6I3WbPXZYBnmeumPatPsr15`)
- the Patterns tarball (`1vzy4ggORV-Hsuhx6zaRQ9y9mvR7TkQGb`)
- the r3.1 repo ZIP (`1xo3JioRGRAM5a_qBHkCiCqTEPiR7DdjQ`)
- the r3.1 receipt (`1J3fcVxaMbgq1Qmk8wBu1fB5WpVxDguWJ`)

## Schema adaptation

`make_cases.py` finds things by structure rather than by assuming 01's exact schema:
- **Manifest file list:** the list of objects that carry a path and a `sha256`.
- **Package records:** `workingPackages[].dedicatedDemoAtlas.member` and `npmArchive`, as used by the r3 checker.
- **Snapshot nodes:** located by `id`, with `parentId`, `parent` or `parents` as the parent key.

If 01's files use another shape, the script stops with an explicit "adapt …" message. It never guesses.

## r2 additions (2026-11-30)

- **New profiles:**
  - `mini01` runs on 01's frozen `fixture-mini-r4.zip`, which has no Table. N3 therefore removes the bridge's dedicated demo as a scoped substitute.
  - `mini02` runs on 02's generated miniature fixture. It is diagnostic only.
- **Partial r4 mode:** `make_cases.py` builds the seven cases that don't need the runtime ZIP when the runtime ZIP is absent from `--base`.
- **List-of-strings manifests:** re-blessing now handles manifests that list entries as plain strings.
- **Candidate-consistent snapshot:** re-blessed cases also set the copied snapshot's release-file digest and bytes to match the candidate file. The independent selection is never edited.
- **Git config for offline runs:** export `GIT_CONFIG_GLOBAL=tools/gitconfig-isolated GIT_CONFIG_NOSYSTEM=1`. This lets fixture repos commit without signing.
- **Large files:** the `fixtures/r4-*` sets omit the 7.8 MB repo ZIP copies. Rebuild them with:

```sh
python3 -I tools/make_cases.py --profile r4 --base <r4 dir> --inventory <01 drive-inventory.json> --sources sources-r4 --out cases-r4
```

The r3.1 repo ZIP is `1xo3JioRGRAM5a_qBHkCiCqTEPiR7DdjQ` (`f67cace9…`).

- **Checker command used:**

```sh
python3 <checker-tree>/tools/repository/verify-release.py --release-dir {release} --selection {selection} --drive-inventory {inventory} --json-out {report}
```
