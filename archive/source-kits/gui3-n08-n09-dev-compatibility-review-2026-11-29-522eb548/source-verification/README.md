# Replay the N09 Forms source build

This supplement checks the original `@gui3/forms@0.1.0-alpha.1` without modifying the Dev release. Obtain the [original N09 kit](https://drive.google.com/file/d/1ZMrybRUVb1S3qVPsbZMjIYsqcfrIPPIk/view) and extract this supplement to a fresh directory. It uses Python 3.8+, Node 22.13+ and npm. The recorded run used Node 24.22.3, npm 11.19.1 and TypeScript 5.9.3. No native host is required for this source check.

```sh
python prepare.py "path/to/GUI3-N09-Forms-0.1.0-alpha.1.zip"
npm ci --strict-peer-deps
python verify.py
```

The first command verifies the frozen ZIP by SHA-256 and all 70 entries in its released SHA256SUMS.txt. It materializes the eight local tarballs and extracts the Forms source into `.work/source`, omitting the precompiled distribution. The lockfile installs the eight tarballs plus the public dependencies. The downloaded GUI3 foundations and QA package have exactly the same bytes as the corresponding seven inputs to the N08 developer kit.

The source check runs the package’s own build, manifest validation, six tests and N04 lint. The strict contract check tests bidirectional assignability of shipped and rebuilt public value signatures, all 24 named public types, and number specializations of the generic array-field types. The runtime check compares all 16 barrel exports, nine typed subpaths, six numeric drafts, four hexadecimal inputs, two React renders and subject ID zero. The combined browser integration elsewhere in this kit covers the actual Tree-to-Forms handoff and error-summary navigation.

## Recorded outcome

| Item | SHA-256 |
| --- | --- |
| Published Dev tarball | `9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8` |
| First clean npm pack | `e0aaf15a743a5c69892a71ad03498291d3a899146fe3708ba1068aada202cf6b` |
| Second clean npm pack | `e0aaf15a743a5c69892a71ad03498291d3a899146fe3708ba1068aada202cf6b` |

All 30 archive member names match. Nine generated JavaScript files and eight declarations have different bytes. The type compatibility check, runtime fixtures, all six source tests and N04 lint on 14 source files passed. Match the published hash when installing the Dev package. Treat the two reconstruction tarballs as local diagnostic outputs. Comparing their bytes with the original remains an open release-provenance issue. `result.json` records the exact differing members; each run writes a new result to `.work/result.json`.
