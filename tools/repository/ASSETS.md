# Restore assets from the r3 source release

The checkout contains the editable implementation, build scripts, dependency locks, tests, third-party notices and hand-authored static reference pages. The r3 release asset manifest records 243 binary inputs and generated files by their original repository paths. The root ignore rules cover these paths. Later assets can be classified independently.

## Restore or verify

**From a Git bundle clone**, run the restoration tool from the checkout root. The default source is the local reconstruction commit `c594bbfb1d8fcb2cc86dcaa16cd388ecdcee8628`, tagged `release/source-2026-11-30-r3`. The tool reads that commit directly without changing branches, modifying the index or contacting a remote. For example, restore and verify the 13 Charts package inputs on Windows.

```powershell
py -3 tools/repository/restore-release-assets.py --from-git --prefix packages/gui3-charts
py -3 tools/repository/restore-release-assets.py --check --prefix packages/gui3-charts
```

Use `python3` on Linux or macOS. Omit `--prefix` to restore all 243 entries. Repeat it to select multiple directories.

**From a ZIP-only checkout**, pass the frozen r3 source companion. Its SHA-256 is `8d7a735fe1511f67da3ace6f4315f5374929495bd58da83e62b4ad680fac520d`. [GUI3-UIUX-Conventions-Source-2026-11-30-r3.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Source-2026-11-30-r3.zip)

```powershell
$archive = "C:\Downloads\GUI3-UIUX-Conventions-Source-2026-11-30-r3.zip"
py -3 tools/repository/restore-release-assets.py --archive $archive --prefix packages/gui3-charts
```

Both sources use the same size and SHA-256 checks before writing any files. The tool skips matching assets and stops when a local file differs. Running `--check` verifies on-disk files without a ZIP or Git history. A missing or modified file produces a nonzero exit code. For a historical fixture that also restores inputs from the binary release, follow its package-specific instructions.

## How each asset was classified

| R3 asset group | Files | Authoring or replay path |
| --- | ---: | --- |
| npm archives | 63 | The owning package manifest, dependency lock and historical kit record identify the required input. Some are exact downloads used by the hosted Atlas. |
| Compiled decision Site distribution | 52 | The retained Site projects, build scripts and source catalogs produce the hosted pages and scripts. |
| Embedded release snapshots | 17 | The accepted decision Atlas uses exact offline route payloads, previous chooser HTML and staged Site inputs. Restore them for historical replay. |
| Review-state HTML | 91 | Table Atlas retains its recipe catalog, state snapshots and review page generator. The embedded framework retains the casebook records and builder. |
| Other generated previews and exports | 15 | The authored projects for the framework, Standards example, Table foundation starter, UX Core and Icons remain editable. |
| Generated token package files | 4 | Run `npm run build` in `packages/gui3-tokens` to regenerate its three public distribution files and registry. Historical replay can restore the filed bytes. |
| Rendered Standards PDF | 1 | The Standards guide source, capture assets and print script remain under `packages/gui3-standards/guide`. |

The original release contains 2,302 repository files. The migration classified 2,059 as source or development records and 243 as restorable assets. The latter account for 66,306,298 uncompressed bytes. Restoring them reproduces their original hashes. The baseline Git tag preserves all 2,302 original files, including three legacy import/export files retired from the active tree. The repository edition also updates its development tools and release guidance.

Source ownership determines what remains editable. For example, the N13 single-file QA Atlas and visual test fixture remain in `development/gui3-qa`, and the Workbench Reviewer's HTML, CSS, JavaScript, local data and routing pages remain in `references/workbench-reviewer`. The two compiled Icon Atlas previews embedded by the reviewer can be restored independently. Historical component and host trees keep their own editable sources and tests.
