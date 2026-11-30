# Publish the editable source companion

Run the exporter with Python 3.9 or newer and Git. Commit the release sources, including the importer and build inputs, and use the same release ref and package versions used to prepare the binary release. From the repository root, run this example with your ref, filenames and paths.

```powershell
py -3 tools/gui3-release/export-source.py --repo . --ref v1.0.0 --release-zip "../releases/GUI3-Working-Release.zip" --output "../releases/GUI3-Working-Release-source.zip"
```

On Linux and macOS, use `python3`. The output directory must exist. Use a new output filename for each published revision. The exporter reads files from the specified commit and records its full Git object ID in the source manifest. It checks the working and compatibility tarballs against the release manifest and verifies their package identities against the committed source manifests.

The standard repository paths are `packages/gui3-<name>/` and `compatibility/gui3-<name>-<version>/`. Shared Atlas sources, release and demo tools, plans, skills and prompts are included when present. Add `--extra-root <relative/path>` for a new build or source directory. Repeat it for additional paths. Held builds keep their status and evidence references in the source manifest.

Review any package-local archive references listed in `uncommittedLocalArchiveReferences`. When an offline build restores those archives from the paired release, include the restoration instructions and tool in the same commit. For a self-contained source checkout, commit the matching locked inputs. Preview the archive in a separate Git worktree, compare the printed SHA-256 with the uploaded ZIP, and file the source and binary links together.
