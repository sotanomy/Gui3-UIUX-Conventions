GUI3 ENGINEERING WORKBENCH · RELEASE VERIFICATION

# **N11 Charts**

**@gui3/charts 0.1.0-alpha.1 · Apache ECharts wrapper · Dev candidate · M6-Charts open**  
Tests ran against the versioned npm archive installed in a fresh isolated consumer with an empty cache (--offline \--strict-peer-deps) and local @gui3/\* dependency archives resolved from [GUI3 Latest Standard](../../../latest-standard) and [GUI3 Dev](../..). The headless Chromium 156 harness loaded the standalone zero-CDN Atlas with CDP network offline emulation enabled (0 external HTTP requests).  
Tested npm archive (gui3-charts-0.1.0-alpha.1.tgz, 38,240 bytes)  
ea181633e6fe25d7c9782d8b7c68809b99cbad70b9b841a38abb2aba29506a85  
Tested offline Atlas (GUI3-N11-Charts-Atlas-0.1.0-alpha.1.html, 408,085 bytes)  
8b63d121606a343077240a0579c760d24253ef32e127e320651951a4d61343b4  
Tested federated registry (./registry/charts.registry.json)  
29ea1f7618ebe4685bfd9b8a439cb8cf9be9addd8ca21cc982edb557d4c380ef  
Canonical N11 node.graph.json  
a2a546266323725573a7530407d717d4fe4d612293aa9f9804470f0f74df28eb

## **Requirements and gate decision**

| Requirement | Criterion | Result | Evidence and scope |
| :---- | :---- | :---- | :---- |
| CHT-REQ-001 | Wrapped Apache ECharts engine & 50k render budget (\<16 ms) | **passed** | Wraps Apache ECharts (echarts@^5.5.0 \|\| ^6.0.0) across canvas and svg renderers with zero custom chart renderer in dist/. Over 50,000 points, synchronous frame render measured 1.0 ms median (5.6 ms max) for pan, 1.3 ms median (2.6 ms max) for wheel zoom, and 0.2 ms median (0.4 ms max) for crosshair \+ Portal tooltip. |
| CHT-REQ-002 | Semantic \--gui3-\* ramp, live \--vscode-\* & \<16 ms theme repaint | **passed** | Reads cached semantic tokens from .gui3-root (honoring mapped \--vscode-\* overrides). Synchronous theme repaint measured 0.6 ms across all 4 palettes and 0.7 ms on live \--vscode-\* override while preserving active zoom, brush, scroll offset and hidden series without remounting. |
| CHT-REQ-003 | ≥3:1 graphical contrast, non-color cues & 0 vs null fidelity | **passed** | 44/44 N13 contrast pairs passed across all 4 palettes (min graphical 3.03:1 ≥ 3:1; min text 5.25:1 ≥ 4.5:1). Combines stroke dash arrays, geometric markers and ECharts aria.decal patterns. Zero (0.00) plots on baseline while null/NaN breaks segments and announces Missing sample. |
| CHT-REQ-004 | Keyboard readout, reduced motion, forced-colors & AuxiliaryWindow Portal | **passed** | Arrow/Home/End/+/-/0/B/T/Enter keyboard flow verified; prefers-reduced-motion: reduce resolves 0ms motion and disables ECharts animation; secondary window.open fixture anchors tooltips in trigger.ownerDocument.body with 0 parent leaks; Row 0 detail modal restores focus to trigger on Escape. |
| CHT-REQ-005 | Parent-owned layout, 0.4.1 toolbar bands & ID-coordinated Sparkline | **passed** | Toolbar verified at fluid (1128 px), 735 px (short labels), 530 px (glyphs), and 320 px (single compact 40 px row, 0 px shift). Inline Sparkline fits 32/36/44 px host cells and coordinates numeric SeriesId 0 and PointId 0 with zero @gui3/table imports. |
| CHT-REQ-006 | Offline 6-branch Decision Atlas, lifecycle states & federated registry | **passed** | All 6 reviewer questions (LineChart, BarChart, AreaChart, ScatterChart, Heatmap, Sparkline) open live surfaces with runnable copy-code, loading/empty/error retry lifecycle, and Draft-07 validated ./registry/charts.registry.json. |
| M6 · renderers | Canvas and SVG parity across all four N03 palettes | **passed** | Both renderer="canvas" and renderer="svg" verified across GitHub Light Default, One Dark Pro, High Contrast Light, and High Contrast Dark (8/8 combinations green) plus SSR smoke checks. |
| M6 · accessibility | N13 @gui3/qa audit \+ Chromium CDP AXTree across 12 profiles | **passed** | Zero accessibility violations across all 12 Chromium theme × density profiles; interactive chart groups, buttons, toggles, dialogs, and polite live regions verified. |
| M6 · 60 Hz display cadence | Uninterrupted ≥60 fps hardware-composited frame cadence | **untested** | Crosshair sweep ran at 60.00 fps (16.67 ms). Software-composited headless Chromium (--disable-gpu) scheduled pan/zoom rAF timers at 58.69/58.70 fps (17.04 ms) even though chart render work took only 1.0–5.6 ms. Physical 60 Hz GPU display verification remains open. |
| M6 · upstream ECharts archive | Replay against upstream apache/echarts@5.6.0 npm tarball | **untested** | Air-gapped VM had no outbound network or cached upstream apache/echarts tarball; offline verification ran against @gui3/echarts-offline-bridge@5.6.0. Use tools/verify-upstream-echarts.mjs on an online workstation to close. |
| M6 · cross-browser Firefox | Firefox offline Atlas & accessibility execution | **untested** | Firefox is not installed in the Linux verification VM. Multi-browser script qa/playwright-cross-browser.mjs is included in the Developer Kit. |
| M6 · visual reference & native host | Approved historical visual baseline, native Code-OSS windows & screen reader | **untested** | Six candidate reference screenshots were captured in evidence/screenshots/. Historical visual baseline diffing, native Code-OSS Electron primary/AuxiliaryWindow hosts, and manual NVDA/VoiceOver review remain open. |

## **50,000-point telemetry pan, zoom and crosshair benchmarks**

Each trajectory runs 90 measured frames after warm-up over a two-series 50,000-point telemetry trace (100,000 samples total, including a missing-sample burst at indices 12,400–12,418 and exact 0.000 V calibration sample at index 25,000). Synchronous render work measures per-frame event \+ ECharts LTTB draw cost against the \<16 ms budget; rAF interval reflects headless Chromium timer scheduling.

| Engine | Interaction | Frames | Render median ms | Render p95 ms | Render max ms | \<16 ms render | Mean rAF fps (headless software) |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| chromium | 50k drag pan | 90 | 1 | 2.2 | 5.6 | **passed** | 58.69 fps (17.04 ms) |
| chromium | 50k wheel zoom | 90 | 1.3 | 2.1 | 2.6 | **passed** | 58.7 fps (17.04 ms) |
| chromium | 50k crosshair \+ Portal tooltip | 90 | 0.2 | 0.3 | 0.4 | **passed** | 60.0 fps (16.67 ms) |
| firefox | 50k pan / zoom / crosshair | — | — | — | — | **untested** | — |

## **Single-frame theme repaint and state survival**

Starting on the 50,000-point trace with active zoom \[2400, 6800\], scroll offset 0.38, brush \[3200, 4600\], and hidden series \['vsoc'\], the harness switches across all four N03 palettes plus a live \--vscode-\* inline token override on .gui3-root.

| Engine | Target palette / override | Sync repaint ms | Instance preserved | Zoom state | Brush state | Scroll & hidden series | Result |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| chromium | dark | 0.6 | yes | \[2400, 6800\] (survived) | \[3200, 4600\] (survived) | 0.38 / \['vsoc'\] (survived) | **passed** |
| chromium | hc-light | 0.6 | yes | \[2400, 6800\] (survived) | \[3200, 4600\] (survived) | 0.38 / \['vsoc'\] (survived) | **passed** |
| chromium | hc-dark | 0.6 | yes | \[2400, 6800\] (survived) | \[3200, 4600\] (survived) | 0.38 / \['vsoc'\] (survived) | **passed** |
| chromium | light | 0.6 | yes | \[2400, 6800\] (survived) | \[3200, 4600\] (survived) | 0.38 / \['vsoc'\] (survived) | **passed** |
| chromium | Live \--vscode-\* override | 0.7 | yes | \[2400, 6800\] (survived) | \[3200, 4600\] (survived) | 0.38 / \['vsoc'\] (survived) | **passed** |

## **Canvas and SVG renderer verification across four palettes**

| Renderer | Theme | Canvas surface | SVG surface | Result |
| :---- | :---- | :---- | :---- | :---- |
| canvas | light | yes | no | **passed** |
| canvas | dark | yes | no | **passed** |
| canvas | hc-light | yes | no | **passed** |
| canvas | hc-dark | yes | no | **passed** |
| svg | light | no | yes (31 nodes) | **passed** |
| svg | dark | no | yes (31 nodes) | **passed** |
| svg | hc-light | no | yes (31 nodes) | **passed** |
| svg | hc-dark | no | yes (31 nodes) | **passed** |

## **N13 profile matrix (4 themes × 3 densities)**

| Engine | Theme | Density | Host row / field / toolbar px | Graphical / text contrast | N13 audit | CDP AXTree |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| chromium | light | compact | 32 / 28 / 40 | 3.12:1 min / 15.8:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | light | comfortable | 36 / 32 / 44 | 3.12:1 min / 15.8:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | light | touch | 44 / 44 / 52 | 3.12:1 min / 15.8:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | dark | compact | 32 / 28 / 40 | 3.03:1 min / 9.85:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | dark | comfortable | 36 / 32 / 44 | 3.03:1 min / 9.85:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | dark | touch | 44 / 44 / 52 | 3.03:1 min / 9.85:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | hc-light | compact | 32 / 28 / 40 | 5.14:1 min / 21:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | hc-light | comfortable | 36 / 32 / 44 | 5.14:1 min / 21:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | hc-light | touch | 44 / 44 / 52 | 5.14:1 min / 21:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | hc-dark | compact | 32 / 28 / 40 | 6.32:1 min / 21:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | hc-dark | comfortable | 36 / 32 / 44 | 6.32:1 min / 21:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| chromium | hc-dark | touch | 44 / 44 / 52 | 6.32:1 min / 21:1 | **passed (0 violations, 43 nodes)** | **passed (593 AX nodes)** |
| firefox | light | compact | — | — | **untested** | **untested** |
| firefox | light | comfortable | — | — | **untested** | **untested** |
| firefox | light | touch | — | — | **untested** | **untested** |
| firefox | dark | compact | — | — | **untested** | **untested** |
| firefox | dark | comfortable | — | — | **untested** | **untested** |
| firefox | dark | touch | — | — | **untested** | **untested** |
| firefox | hc-light | compact | — | — | **untested** | **untested** |
| firefox | hc-light | comfortable | — | — | **untested** | **untested** |
| firefox | hc-light | touch | — | — | **untested** | **untested** |
| firefox | hc-dark | compact | — | — | **untested** | **untested** |
| firefox | hc-dark | comfortable | — | — | **untested** | **untested** |
| firefox | hc-dark | touch | — | — | **untested** | **untested** |

## **Tested dependency lock**

| Package | Pinned version | Role | Archive SHA-256 |
| :---- | :---- | :---- | :---- |
| @gui3/charts | 0.1.0-alpha.1 | N11 candidate | ea181633e6fe25d7c9782d8b7c68809b99cbad70b9b841a38abb2aba29506a85 |
| @gui3/standards | 0.4.1 | Latest Standard (N01) | 5252fa9c5cb109fc12344f560965e40b86a01f73251b55eabde0363f33b80a08 |
| @gui3/tokens | 0.4.0 | Latest Standard peer (N03) | 328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d |
| @gui3/lint | 0.1.0 | Latest Standard dev (N04) | ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51 |
| @gui3/ux-core | 0.1.0 | Latest Standard peer (N05) | 44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf |
| @gui3/primitives | 0.1.0-alpha.2 | Dev peer (N06) | 2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428 |
| @gui3/containers | 0.1.0-alpha.3 | Dev peer (N07) | fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e |
| @gui3/qa | 0.1.0-alpha.1 | Dev QA harness (N13) | af1ad29b20490988d6d226d675640e63acfe9f10cdd325222975746991b1fbec |
| echarts (peer contract) | ^5.5.0 \|\| ^6.0.0 | Wrapped chart engine (offline test bridge @gui3/echarts-offline-bridge@5.6.0) | b6755d5847d61707ef14243991d1ec46ea901ca14e97519a42d2225a6ffde48b |

## **Installation, environment and replay**

Linux 6.12.105+ (x86\_64) · Intel(R) Xeon(R) Platinum 8481C · 2 logical CPUs · Node v18.20.4, npm 9.2.0, Chromium 156.0.8078.73 built on Debian GNU/Linux 12 (bookworm), N04 @gui3/lint@0.1.0, N13 @gui3/qa@0.1.0-alpha.1.  
A second cold pack reproduced gui3-charts-0.1.0-alpha.1.tgz byte for byte. N04 lint checked all package TS/TSX and CSS files with zero errors and zero warnings. The isolated offline consumer passed subpath export, CSS, Draft-07 registry schema, peer pin, numeric ID 0, and Canvas/SVG SSR checks. Earlier M3, M4 and M5 remain open under Latest Standard.  
[N10/N11 engine specification](../../../latest-standard/gui3-plans-specs/02.-gui3-independent-data-engines-delivery-specs-n10n11.md) · [Latest Standard](../../../latest-standard) · [Charts Atlas 0.1.0 (Latest Standard design reference)](../../../latest-standard/gui3-charts) · [Dev gui3-charts/0.1.0-alpha.1 folder](.) · [Dev gui3-charts root](..)
