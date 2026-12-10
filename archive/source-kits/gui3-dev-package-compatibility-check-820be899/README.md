# GUI3 Dev package compatibility check

This lock captures the Dev downloads reviewed on 29 November 2026. It checks five immutable kit ZIPs and every embedded npm tarball, including vendors, lab fixtures and references. It reads each tarball’s own `package/package.json` to identify its npm name and version. Across 58 occurrences, each of the 12 identities resolves to exactly one SHA-256.

## Run

Download the five original ZIPs below into one directory, keeping their filenames. Extract this checker alongside that directory. Run with Python 3.8+ on Windows, macOS or Linux. It uses the standard library and reads the existing ZIPs directly.

```sh
python check.py "path/to/kits" --json result.json
python test_checker.py "path/to/kits"
```

A successful verification exits with 0. A mismatched kit, missing or renamed package, unknown npm identity, changed content or conflicting duplicate exits with 1. A run that cannot load its lock or write its result exits with 2. The included `verified-report.json` lists the 58 paths, package identities and measured digests. Tests modify temporary copies and verify that a changed duplicate, renamed tarball and missing kit all fail.

| Input | Dev download | Embedded npm archives |
| --- | --- | ---: |
| N06 Primitives alpha.2 | [GUI3-N06-Primitives-0.1.0-alpha.2.zip](https://drive.google.com/file/d/1i_4iu5JO0VovtSIU83Ltwlzx0cA0Kbk7/view) | 19 |
| N07 Containers alpha.3 | [GUI3-N07-Containers-0.1.0-alpha.3.zip](https://drive.google.com/file/d/1MkFxdw6-jLi8aBkDBB8vpHDi5Jy1qpy8/view) | 16 |
| N08 Tree alpha.1 | [GUI3-N08-Tree-0.1.0-alpha.1.zip](https://drive.google.com/file/d/1ut0P0SBTnzGjHmS9nD14AHJSOUMHeAxd/view) | 8 |
| N09 Forms alpha.1 | [GUI3-N09-Forms-0.1.0-alpha.1.zip](https://drive.google.com/file/d/1ZMrybRUVb1S3qVPsbZMjIYsqcfrIPPIk/view) | 8 |
| N13 QA alpha.1 | [GUI3-N13-QA-0.1.0-alpha.1.zip](https://drive.google.com/file/d/1Sjusui4-p4Qg_Z5cOjYlx7XCo9Ba2-sl/view) | 7 |

## Interpreting the result

**Current development** uses Standards 0.4.1, Tokens 0.4.0, Lint and UX Core 0.1.0, Primitives alpha.2 and Containers alpha.3. Tree, Forms and QA are at alpha.1. All candidate versions have the prefix `0.1.0-`. The four foundation tarballs were compared independently in Dev and Latest Standard. Their corresponding URLs and hashes are in `compatibility-lock.json`.

**Historical inputs** are retained for replay. Both N06 and N13 kits include Containers alpha.2. N07 includes Primitives alpha.1 for a compatibility fixture. N06 also includes the separate configured-table 2.7.3 reference. Different versions have independent identities and hashes. The [later N07 alpha.3 compatibility review](https://drive.google.com/file/d/1QXnqreSYmMBASBRZ1uEazjJ9hppX8t7o/view) documents the expanded-preview keyboard patch, N13 fixture/source fixes and the open visual threshold. The current N08/N09 workflow needs its own behavioral evidence.

**Source repacks** are a separate test. N09’s published tarball hashes to `9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8`. Two clean source repacks agreed with each other at `e0aaf15a743a5c69892a71ad03498291d3a899146fe3708ba1068aada202cf6b`. The 30 paths agree, while nine JS and eight declaration files differ. The published tarball is the N09 alpha.1 input in this lock. The checker verifies published bytes; runtime, accessibility, native Code-OSS and performance sign-off use the corresponding QA reports.

For the next candidate, review its new package identity and source evidence, acquire the new kit and foundation pins from their release owners, then issue a new dated lock. Preserve this lock to reproduce the recorded release set.
