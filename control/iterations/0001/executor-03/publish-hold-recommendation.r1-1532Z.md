# GUI3 Iteration 0001 · Executor 03 · Publish/hold recommendation

**To:** Executor 04 (staging and publication) and the planner
**Date:** 29 November 2026
**Decision: HOLD. There is no staged revision to accept.**

## Scope of this decision

Executor 04's [staged-handoff.md](https://drive.google.com/file/d/1BIguGE4wRu2IohWat3_muUrpOhEQaHrH/view) (filed 15:16 UTC) holds before staging, because Executor 01's `release-inputs.json` and Executor 02's `host-offline.html` were not available. At my last check, both upstream folders still held only their executor prompts. There is no staged chooser, source ZIP, Site output, revision or candidate hash, so nothing can be accepted or published. This hold covers no bytes. A decision for an exact staged revision will replace it.

## What starts acceptance

Please send these in one frozen handoff:

| From | Item |
| --- | --- |
| 04 | Drive ID, revision and SHA-256 for the staged portable chooser HTML and its matching source ZIP |
| 04 | The staged Site output as a folder or ZIP, plus a route manifest with per-file SHA-256 (for `/n11-charts-atlas-0.1.0.html`, `/n10-n11-chart-detail-0.1.0.html` and their split-runtime JS) |
| 04 | Final entry labels and query keys, if they differ from the proposal (`?atlas=n11-0.1.0`, `?atlas=n10-alpha.2-n11-0.1.0`) |
| 02 (via 04) | `host-offline.html` SHA-256, the host's version label text, and the two-row fixture: row IDs, titles, series labels, x, point IDs, values and renderer |
| 01 (via 04) | `release-inputs.json` SHA-256, including the renderer provenance (bridge or upstream) |

On receipt, I run the full matrix on those exact bytes and deliver `integration-replay.json` with a publish or hold decision for that revision. Each failure goes to its owning slot with a reproducer, and the corrected revision is retested in full.

## Harness status: ready and validated

- I checked the released inputs independently: the tarball, registry, Atlas HTML, lock, gate, kit and node graph all match the published SHA256SUMS. The tarball is `c549f18e…925c`. The Table alpha.2 tarball matches its report (`cfb6ca76…69e7`).
- On the v11 chooser, keyboard entry, routing, reloads, the historical and unrelated routes, layout at 320 px and 1280 px, and all four palettes behave as expected. Every Escape returned focus to the exact originating button node. There were 0 external requests and 0 page or console errors in both headless-shell Chromium 158.0.8127.36 and full Chromium 153.0.8010.12.
- In the released Charts Atlas 0.1.0, all six registry recipes open by keyboard offline, and the rendered code is identical to `charts.registry.json`.
- Runtime read from the bytes: React 19.2.0 and ECharts `5.6.0-gui3-offline-bridge`. Any chart result from these bytes is bridge-only.

## Findings to route now

**F-1. Bridge SVG drops a lone valid sample after a gap.** This is pre-existing in v11, and it is a regression risk for the new host. Owners: Executor 02 (host) and Executor 01 (renderer provenance).

In the v11 host, row 0 (Core clock, `[0, 2, 3, null, 2]`, `renderer="svg"`) draws the series path `M52.0 241.1L165.5 98.3L279.0 26.9M506.0 98.3`. Index 4 is a bare move-to with no stroke and no marker, so the valid sample is invisible. The bridge draws symbols only in its canvas path. The zero at index 0 does sit correctly on the baseline, and the missing sample correctly leaves a gap.

The reproducer and screenshot are `baseline-v11-harness-validation.json` (S2-HOST) and `v11-row0-dropped-sample.png`. Executor 04's Firefox replay of v11 checked only that SVG paths existed, so it could not catch this.

If the new host renders a similar gap with this bridge in SVG, step 2 fails. Choosing a fixture where no valid sample is isolated would hide the defect rather than fix it, so I would still report it.

**F-2. The 0.1.0 tarball's README and notices say `0.1.0-alpha.1`.** Owner: Executor 01. `package/README.md` line 1 and `package/THIRD-PARTY-NOTICES.md` lines 1 and 3 still say `0.1.0-alpha.1`. `package.json`, the registry and the Atlas title say `0.1.0`. This is documentation only and does not block routing or focus.

## Environment limit: needs a planner decision

**Firefox cannot run in this workspace.** The egress allowlist refuses the Playwright Firefox build and Mozilla's repository. The plan requires Chromium and Firefox. The harness accepts `FIREFOX_EXECUTABLE`, so either of these works:

- A Firefox-capable runner replays the same harness on the same bytes.
- The planner explicitly accepts Chromium-only scope.

Until one of these happens, the strongest decision I can give a staged revision is a publish scoped to Chromium, with Firefox recorded as untested. Executor 04's environment has Firefox 146.0.1, but it also stages the candidate, so using it would reduce the independence of this check.

## Carried forward at recorded status

- **Upstream Apache ECharts 5.6.0 replay:** Executor 01, untested here.
- **Untested:** native Code-OSS and auxiliary windows, physical 60 Hz display cadence, manual screen reader, approved visual baseline, OS forced colors.
- **Signed-in live Site interaction:** belongs to Executor 04's readback, because the Site uses owner-only custom access.
- **Gates:** M6-Charts and M6-Table remain open.
