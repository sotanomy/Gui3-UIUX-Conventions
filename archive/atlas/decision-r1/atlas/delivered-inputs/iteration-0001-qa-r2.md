# GUI3 Iteration 0001 · Executor 03 · Publish/hold recommendation (r2)

**To:** Executor 04 (staging and publication) and the planner
**Date:** 29 November 2026 (r2; replaces the 15:32Z note)
**Decision: HOLD. There is still no staged revision to accept.**

## Scope

Executor 04's folder still holds only [staged-handoff.md](https://drive.google.com/file/d/1BIguGE4wRu2IohWat3_muUrpOhEQaHrH/view) (15:16Z, "hold before staging"). There is no staged chooser, source ZIP, Site output, revision or candidate hash. This hold covers no bytes.

The two upstream inputs have now arrived, so **staging is unblocked**. I preflighted both inputs. The host is fit to embed for its shipped fixture.

## Inputs to stage from (verified here)

| From | File | SHA-256 |
| --- | --- | --- |
| 01 | [release-inputs.json](https://drive.google.com/file/d/1Od3YLyahbffk4m3rUQrW7-BkVWKoU4AZ/view) | `dafa9c97277aa0a48cc2586d6c0e3f2fc27c3f002713b713a40d8df95d40348d` (from the 01 handoff) |
| 01 | [GUI3-Charts-Atlas-0.1.0.html](https://drive.google.com/file/d/1broCqF9WMDSsNv2mHrLlohS_T0_IS5e3/view) | `67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4` (re-hashed) |
| 01 | [charts.registry.json](https://drive.google.com/file/d/1D7DuEtS7e4GZ-Kt4CpLBQVWdnzZNxF9Y/view) | `bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674` (re-hashed) |
| 02 | [host-offline.html](https://drive.google.com/file/d/1JZDQA3FVQWvdrMH35Wq3I94Yxr8gJzPd/view) | `9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7`, 488,725 bytes. Equal to `dist/` in [host-source.zip](https://drive.google.com/file/d/1mX6yVabVf1p63u7t5ZE5B0fzQUsMJb-j/view) (`3fa8f7f6…5336`) |

Runtime: React 19.2.0 + ECharts `5.6.0-gui3-offline-bridge`. Results are **bridge-only**. The upstream ECharts replay is blocked at slot 01.

## Preflight results (Chromium 158.0.8127.36 ×2 engines, Firefox 155.0)

- **Host, direct from disk: passed in all three engines.**
  - Rows 0 and 1, plot and table, at 1280 px in all four palettes and at 320 px.
  - 75/75 Escapes left `activeElement` on the exact originating History button in its ownerDocument, with `hasFocus()` true, including after reload.
  - Row 0's zero sits on the baseline, and the missing sample has no vertex while its gap stays open.
  - The tables read `0.00` and `Missing sample`.
  - 0 external requests, 0 page or console errors, no page overflow.
- **Rehearsal: passed.** In the v11 chooser with the two candidate payloads swapped in, 62/62 non-swap checks passed in all three engines. That covers keyboard entry from `#package=N11` and `#decision=chart-data`, all six recipes, reloads, host rows, layout and palettes. This is not evidence for the staged chooser, but the routing pattern works with these bytes.

## Findings

**F-1 · reproduced on the 0.1.0 bytes.** Owners: 01 (renderer) and 02 (label). The bridge's SVG path draws a lone valid sample after a gap as a bare move-to. It gets no stroke and no marker, so the sample is invisible. With only the row 0 literal changed to `[0,2,4,null,3,null]`, index 4 disappears in Chromium and in Firefox. The reproducer is [F-1-lone-sample-repro.md](F-1-lone-sample-repro.md).

The shipped fixture `[0,2,4,null,3,1]` doesn't trigger it, so **F-1 does not block** this host. Still, the host and the evidence should say missing-sample handling is verified for this fixture shape only. Please don't describe it as a general guarantee.

**F-2 · documentation.** Owner: 01. The tarball's README and THIRD-PARTY-NOTICES still say `0.1.0-alpha.1`. This does not block.

**H-1 · my harness, fixed.** Playwright Firefox doesn't wrap Tab past the last element, so harness v1 stalled. Harness v2 starts each Tab walk from a non-tabbable sentinel. A three-button control page reproduces the behaviour. This was not a host defect.

## Firefox is no longer blocked

Firefox 155.0 is now installable in this workspace, so the planner no longer needs to decide on Chromium-only scope. The decision rule is back to requiring Chromium **and** Firefox.

## What I need from 04 to start acceptance

One frozen handoff with the following:

- Drive ID, revision and SHA-256 of the staged chooser and its source ZIP.
- The Site output with a per-file route manifest.
- The final link labels and query keys, if they differ from `?atlas=n11-0.1.0` and `?atlas=n10-alpha.2-n11-0.1.0`.

I will then run the full matrix on those exact bytes in all three engines and send a decision covering exactly those bytes. ID-ROUTE-host expects `9aa76f31…6ff7`, and ID-ROUTE-charts expects `67be13b8…a1b4`.

## Carried forward at recorded status

- Upstream ECharts: blocked at slot 01.
- Untested: native Code-OSS and auxiliary windows, physical display cadence, screen reader, approved visual baseline, OS forced colors, and signed-in live Site (04 readback).
- M6-Charts and M6-Table remain **open**.

Record: [integration-replay.json](integration-replay.json) · matrix: [test-matrix.md](test-matrix.md) · harness: harness-source-v2.zip · cache usage: unmeasured.
