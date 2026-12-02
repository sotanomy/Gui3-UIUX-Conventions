# Acceptance matrix — 2026-11-30T13:33:21+00:00

Checker: `STAND-IN-C` · selection sha256 `806c056aae183aa52331ef5ce506948b03e8946bcaed110bbc74332964b0e116` · offline=True

| Case | Expect | Exit | Verdict | Diagnostic |
|---|---|---|---|---|
| N1-raw-bridge-qa-blessed | fail | 2 | PASS | packages/gui3-echarts-offline-bridge/before-5.6.0-f1-index4.svg |
| N2-ordinary-unapproved-blessed | fail | 2 | PASS | packages/gui3-table/notes.md |
| N3-missing-table-demo | fail | 2 | PASS | @gui3/table packages/gui3-table/GUI3-Table-Atlas-0.1.0-alpha.2.html |
| N4-held-patterns-tarball | fail | 2 | PASS | @gui3/patterns |
| N5a-bridge-misplaced-parent | fail | 2 | PASS | MINI-bridge-folder MINI-charts-folder |
| N5b-bridge-duplicated | fail | 2 | PASS | FIXTURE03-duplicate-bridge-folder |
| N6-changed-tarball-blessed | fail | 2 | PASS | @gui3/charts c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c |
| N7-source-zip-other-tree | fail | 2 | PASS | GUI3-Mini-Fixture-Repository-2026-11-30-m1.zip |
| N8a-stale-release-file-local | fail | 2 | PASS | GUI3-Mini-Fixture-2026-11-30-m0.sha256 |
| N8b-stale-release-file-snapshot | fail | 2 | PASS | GUI3-Mini-Fixture-2026-11-30-m0.sha256 |
| N9a-swapped-outer-digests | fail | 2 | PASS | GUI3-Mini-Fixture-Repository-2026-11-30-m1.zip |
| N9b-wrong-runtime-digest | fail | 2 | PASS | GUI3-Mini-Fixture-Working-Release-2026-11-30-m1.zip |
| P0-pristine | pass | 0 | PASS |  |
