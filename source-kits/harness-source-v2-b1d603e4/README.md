# GUI3 Iteration 0001 · Executor 03 · offline replay harness

This harness provides independent acceptance for the staged chooser: it opens the portable Atlas from disk with external networking blocked, uses keyboard-only entry, checks the plotted series against the fixture, and asserts exact focus return in the trigger's ownerDocument.

## Requirements

- Node 22+ and Playwright 1.63 (`npm i playwright@1.63.0`).
- Chromium: Playwright `chromium-1243`. The engine named `chromium` is the headless shell; `chromium-full` is the full binary launched with `channel: "chromium"`.
- Firefox: Playwright `firefox-1543`, or any compatible build passed as `FIREFOX_EXECUTABLE=/path/to/firefox`. The same override pattern works for the other engines (`CHROMIUM_EXECUTABLE`, `CHROMIUM_FULL_EXECUTABLE`).

## Files

| File | Purpose |
| --- | --- |
| `lib.mjs` | Payload extraction and hashing, fresh offline contexts with request logging, Tab/arrow keyboard helpers, focus-identity assertion, SVG plot reader, palette application, contrast and focus measurement |
| `replay.mjs` | Identity checks plus steps 1–3 for each browser. Usage: `node replay.mjs <config.json> <out.json> [shotDir]` |
| `site.mjs` | Serves the staged Site output on 127.0.0.1 and lists expected same-origin assets separately from external requests. Usage: `node site.mjs <site-config.json> <out.json>` |
| `recipe-check.mjs` | Checks that all six registry recipes render code identical to `charts.registry.json` |
| `build-record.mjs` | Assembles `integration-replay.json` from the matrix, input hashes and runs |
| `matrix.json` | Check IDs, expectations, carried-forward items and the publish/hold rule |
| `config.baseline-v11.json` | Harness validation against the v11 chooser. This is not acceptance evidence |
| `config.selftest-mock.json` | v11 chooser with the n11 payload swapped for the released 0.1.0 Atlas bytes. Self-test only |
| `config.staged.template.json` | Acceptance config bound to slot 04's proposed routes. Fill in every TODO from the frozen staging handoff before running |

## Run acceptance on a staged revision

1. Download the staged chooser HTML, source ZIP and Site output by Drive ID into fresh, empty directories. Hash them and compare the results with slot 04's handoff.
2. Copy `config.staged.template.json`. Set the chooser path and identity, the host marker text, the host `expectSha` (the SHA-256 of slot 02's `host-offline.html`) and the two-row fixture from slot 02's host source.
3. `node replay.mjs config.staged.json staged-results.json shots/`
4. `node site.mjs site-config.json site-results.json` (only if slot 04 stages a Site output).
5. `node build-record.mjs integration-replay.json staged-results.json site-results.json`

## Assertions that matter

- **Exact focus return.** After every Escape, `trigger.ownerDocument.activeElement === trigger` holds for the same node captured before opening, and `ownerDocument.hasFocus()` is true. An equivalent button with the same label does not pass.
- **Plotted series.** Each fixture sample is mapped through the fitted axis ticks. The zero sample must sit on the baseline. The missing sample must have no vertex, and the gap stays open. Every valid sample must be visible, either on a drawn segment or as a symbol marker. A separate open toggles the accessible data table by keyboard and compares every row with the fixture (`0.00`, `Missing sample`).
- **Network.** Each check uses a fresh context that is set offline. Every http(s)/ws request is aborted and recorded. The external-request count, page errors and console errors must all be zero.
