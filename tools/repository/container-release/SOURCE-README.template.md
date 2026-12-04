# {{title}} · editable source kit

This kit rebuilds `{{package_name}}@{{package_version}}` and both offline workbenches without a network connection. Every file except the vendored `.tgz` archives and the three generated records (`README.md`, `RELEASE.json` and `SHA256SUMS.txt`) comes unchanged from Git revision `{{revision}}`, the commit published as `{{tag}}`.

| Location | Contents |
| --- | --- |
| `{{package_dir}}/` | The package source, registry, tests and package notes |
{{consumer_rows}}
| `vendor/` | `{{package_archive}}` and the peer tarballs locked by the consumers |
| `RELEASE.json`, `SHA256SUMS.txt` | Revision, versions and the SHA-256 of every other file in this kit |
| `NOTICE.md` | Repository notice. Each vendored tarball carries its own license. |

UI Container Atlas has its own editable source download, `ui-container-atlas-v{{atlas_version}}-source.zip`.

## Rebuild offline

Use Node.js 22.13 or later with its bundled npm. Run the commands from this folder. Each install reads only the `vendor/` tarballs recorded in the lockfiles.

```sh
{{rebuild_commands}}
```

The package build writes `{{package_dir}}/dist/`. `npm pack` then produces the same package files as `{{package_archive}}`. The two workbench builds write their single-file pages to each consumer's `dist/` folder. They match the pages in the runtime download when built from this kit.

{{optional_inputs}}

## Check this kit

On Linux or macOS run `sha256sum -c SHA256SUMS.txt`. In PowerShell compare `Get-FileHash -Algorithm SHA256` with each line. The release's external `.sha256` receipt verifies this ZIP itself.
