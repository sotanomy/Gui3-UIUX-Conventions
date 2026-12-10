# GUI3 Iteration 0001 · Executor 03 · Acceptance test matrix

**Scope.** Exact staged portable chooser (offline) + its embedded Charts 0.1.0 route and N10 alpha.2 + N11 0.1.0 host; historical v11 routes preserved. Browser replay scope is the exact tested pair and renderer.

**Browsers.** chromium (headless shell 158.0.8127.36), chromium-full (full Chromium 158.0.8127.36, new headless), firefox (Playwright firefox-1543, Firefox 155.0). **Harness.** v2 (`harness-source-v2.zip`): `tabTo` starts each Tab walk from a non-tabbable sentinel at the document start, because Playwright Firefox does not wrap past the last tabbable element. **Widths.** 320 px and 1280 px. **Palettes.** light (GitHub Light Default), dark (One Dark Pro), hc-light (High Contrast Light), hc-dark (High Contrast Dark).

**Network.** Fresh context per check; context offline; every http(s)/ws request aborted and recorded as external; file/data/blob recorded as local.

**Status (r2):** every acceptance check is still untested, because no staged revision exists. ID-INPUTS passed on the reference inputs. Preflight on the slot 01/02 inputs: PF-HOST-DIRECT passed in all three engines; PF-F1-LONE-SAMPLE reproduced F-1; PF-REHEARSAL-MOCK passed 62/62 non-swap checks. See `integration-replay.json`.

## Checks

| ID | Step | Check | Expected | Owner on failure |
| --- | --- | --- | --- | --- |
| ID-INPUTS | identity | Reference release inputs (N11 tgz, registry, Atlas HTML, lock, gate, kit) match published SHA256SUMS; N10 alpha.2 tgz matches its report | all equal | 01 |
| ID-STAGED | identity | Staged chooser HTML + matching source ZIP: Drive ID, revision, bytes, SHA-256 equal to slot 04's frozen handoff | equal | 04 |
| ID-ROUTE-charts | identity | embedded-n11-0.1.0 payload SHA-256 | 67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4 (released Charts Atlas 0.1.0) | 04 |
| ID-ROUTE-host | identity | embedded host payload SHA-256 | 9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7 (slot 02 host-offline.html, Drive 1JZDQA3FVQWvdrMH35Wq3I94Yxr8gJzPd) | 02/04 |
| ID-HIST-* | identity | Every v11 payload (n07, n07-review, n13, n08, n09, n08-n09, n08-n09-review, n10, n11, n10-n11) byte-identical to the v11 chooser | equal | 04 |
| ID-RUNTIME | identity | React and ECharts engine strings read from embedded bytes; agree with slot 01 lock | React 19.2.0; ECharts 5.6.0-gui3-offline-bridge unless slot 01 delivers an upstream build | 01 |
| S1-OPEN-CHARTS #package=N11 | 1 | Tab from document start to the 0.1.0 Charts entry, Enter; route, marker, no alpha label; run LineChart recipe by keyboard; code equals registry; keyboard readout; T table; reload | ?atlas=n11-0.1.0; '@gui3/charts 0.1.0'; 0 external, 0 page/console errors | 04 |
| S1-OPEN-CHARTS #decision=chart-data | 1 | Same from the chart decision | as above | 04 |
| S1-RECIPES all six | 1 | Each decision-tree question opens its recipe by keyboard; rendered code equals charts.registry.json | 6/6 | 01/04 |
| S1-RELOAD charts|host | 1 | Direct ?atlas= route in a fresh context, then reload | same title/marker; 0 external; 0 errors | 04 |
| S2-HOST rows 0,1 | 2 | Keyboard into grid, arrows to row's History cell, Enter. Per row, two opens: (a) SVG geometry vs fixture: zero on baseline, missing sample has no vertex and gap kept, every valid sample visible (segment or marker); (b) Space on Table toggle, table rows equal fixture ('0.00', 'Missing sample'). After every Escape: trigger.ownerDocument.activeElement === the exact originating button node and ownerDocument.hasFocus() | 4/4 Escapes exact; both rows' title/series/data correct | 02 |
| S2-HOST from package directory + reload | 2 | Host opened by keyboard from #package=N11; row 0 plot + focus before and after reload | pass both | 02/04 |
| S3-ROUTE historical | 3 | ?atlas=n10 (Table alpha.1), ?atlas=n11 (Charts alpha.1), ?atlas=n10-n11 (v11 host: rows 0/1 exact focus return) open offline and reload | unchanged from v11 | 04 |
| S3-ROUTE unrelated | 3 | ?atlas=n09 Forms alpha.1 opens offline and reloads | heading '@gui3/forms 0.1.0-alpha.1' | 04 |
| S3-LINKS historical entries | 3 | ?atlas=n11 and ?atlas=n10-n11 links still present from both entries | present | 04 |
| S3-LAYOUT @320|@1280 | 3 | Changed surfaces (both entries, Charts route, host + dialog): no page-level horizontal overflow; focused entry in viewport with ≥2 px outline; dialog and chart card inside viewport; row 0 exact focus return | pass at both widths | 04/02 |
| S3-PALETTE x4 | 3 | Per palette: entry link text ≥4.5:1, focus outline ≥2 px and ≥3:1 on chooser entries and Charts toolbar; host row 0 plot + exact focus return; record mechanism (page Theme control or data-gui3-theme on .gui3-root) | pass for all four | 04/02 |
| S3-PALETTE-DISTINCT | 3 | Charts route chart background and host chart-detail dialog background/stroke follow the palette | ≥3 distinct backgrounds across 4 palettes on each surface | 02 |
| SITE-STAGED | site | Slot 04 staged Site output served from 127.0.0.1: /n11-charts-atlas-0.1.0.html and /n10-n11-chart-detail-0.1.0.html render the same release/demo as the embedded routes; expected same-origin assets listed separately from external requests; asset hashes equal slot 04 route manifest | all expected local assets 200; 0 external | 04 |

## Fixture (from slot 02 `host/main.tsx`)

| Row | Title | Series | Renderer | x | values |
| --- | --- | --- | --- | --- | --- |
| 0 | Core clock samples | Core clock | svg | 0..5 | `[0, 2, 4, null, 3, 1]` |
| 1 | Bus clock samples | Bus clock | svg | 0..5 | `[1, 3, 2, 4, 3, 5]` |

Host marker: `@gui3/table 0.1.0-alpha.2 · @gui3/charts 0.1.0 · SVG renderer · React 19.2.0 · offline ECharts bridge (5.6.0-gui3-offline-bridge)`.

## Preflight (not acceptance)

| ID | Check | Result |
| --- | --- | --- |
| PF-HOST-DIRECT | host-offline.html from disk; rows 0/1 plot and table; exact focus return; reload; 4 palettes @1280; light @320 | passed: 15/15 runs, 75/75 Escapes exact, 0 external requests, 0 errors |
| PF-F1-LONE-SAMPLE | Scratch copy with row 0 `[0,2,4,null,3,null]` | failed as predicted: index 4 invisible in Chromium and Firefox (F-1) |
| PF-REHEARSAL-MOCK | v11 chooser with both candidate payloads swapped in | 62/62 non-swap checks passed in all three engines |
| PF-BASELINE-V11 | unmodified v11 chooser | every failure is F-1 on v11 row 0; all Escapes exact |

## Carried forward

| ID | Status | Note |
| --- | --- | --- |
| CF-FIREFOX-WORKSPACE | resolved (r2) | Firefox 155.0 (firefox-1543) is now installable here, so the Firefox leg runs in this workspace. |
| CF-UPSTREAM-ECHARTS | untested here | Upstream apache/echarts 5.6.0 replay belongs to slot 01; chart results here are labelled bridge-only. |
| CF-NATIVE-CODE-OSS | untested | Native Code-OSS windows / auxiliary windows not available. |
| CF-PHYSICAL-DISPLAY | untested | Physical 60 Hz GPU cadence not measurable in headless runs. |
| CF-SCREEN-READER | untested | Manual screen-reader review not run. |
| CF-VISUAL-BASELINE | untested | Approved visual comparison not run; screenshots are recorded as evidence only. |
| CF-OS-FORCED-COLORS | untested | OS forced colors not run; palettes exercised through GUI3 theme attributes/controls only. |
| CF-HOSTED-LIVE | untested | Live Site uses owner-only custom access; signed-in hosted interaction is slot 04's publication readback. |
| M6-Charts | open | Gate remains open; a passing bridge replay does not close it. |
| M6-Table | open | Scroll and 2,000-row query budgets missed; Tier 1 38,684 gzip bytes vs 15,000 budget. |

## Decision rule

- **publish:** Every identity, S1, S2, S3 and SITE-STAGED check passed for the exact staged bytes in Chromium AND Firefox, with 0 external requests and 0 page/console errors. Gates and untested items stay open and the host is labelled as a bridge example.
- **publishScoped:** Only if the planner explicitly accepts single-browser scope: everything above passed in the browsers actually run, and the record names the missing browser as untested.
- **hold:** Any failed or blocked acceptance check, any hash mismatch, any external request or page error, or no staged revision. Each failure goes to its owning slot with a reproducer; the corrected staged revision is retested in full.
