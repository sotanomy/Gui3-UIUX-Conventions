# Acceptance matrix — 2026-11-30T13:33:21+00:00

Checker: `STAND-IN-B` · selection sha256 `806c056aae183aa52331ef5ce506948b03e8946bcaed110bbc74332964b0e116` · offline=True

| Case | Expect | Exit | Verdict | Diagnostic |
|---|---|---|---|---|
| N1-raw-bridge-qa-blessed | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N2-ordinary-unapproved-blessed | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N3-missing-table-demo | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N4-held-patterns-tarball | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N5a-bridge-misplaced-parent | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N5b-bridge-duplicated | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N6-changed-tarball-blessed | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N7-source-zip-other-tree | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N8a-stale-release-file-local | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N8b-stale-release-file-snapshot | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N9a-swapped-outer-digests | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| N9b-wrong-runtime-digest | fail | 1 | FAIL(wrong-layer: generic checksum only) | ERROR: sha256 mismatch |
| P0-pristine | pass | 1 | FAIL(rejected known-good) | ERROR: sha256 mismatch |
