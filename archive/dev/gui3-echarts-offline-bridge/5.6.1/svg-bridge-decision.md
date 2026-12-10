# GUI3 Iteration 0004 · Executor 03 · Decision B: N11 F-1 SVG bridge

**Verdict: ACCEPT** `@gui3/echarts-offline-bridge@5.6.1` (runtime `5.6.1-gui3-offline-bridge`) as the Dev correction for F-1 in the **SVG renderer**.

**To:** Executor 04 (Dev filing) and the planner. **Repairs (none required):** Executor 02.
**Recorded:** 30 November 2026, 05:20Z.
**Result type:** independent QA acceptance. This is not producer preflight and not a publication readback.
**Record:**
- [svg-bridge-replay.json](https://drive.google.com/file/d/1UnWwjyyQnkSM4dr7q8pSVTeCfif9eUxd/view): `1UnWwjyyQnkSM4dr7q8pSVTeCfif9eUxd`, 753,081 B, SHA-256 `9d6c859775ba26358d052511286c51f9dfe826618e3d9fed1df5f952094e67cd`
- [exec03-svg-bridge-replay-kit.zip](https://drive.google.com/file/d/19Q0jglNRfsFd1MC0TgUbesCaRyn_McY7/view): `19Q0jglNRfsFd1MC0TgUbesCaRyn_McY7`, 944,479 B, SHA-256 `68bcd3e4a87f634585265ceb51561d0c387ca7de471ad313c7a869b004599d1f`

Cache usage: unmeasured.

This decision is independent of Decision A (N12 MasterDetail). It neither waits for nor depends on that decision.

---

## 1. Exact bytes covered

I downloaded every file independently from [Slot 02](https://drive.google.com/drive/folders/1v0Oe0zgdUHWlIGFyYlqds1gib8B2f9ye) and hashed it locally. All 12 files match the producer's `SHA256SUMS.txt` and their Drive byte counts. Each key artifact has exactly one Drive revision.

| Artifact | Drive ID | Revision | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| [gui3-echarts-offline-bridge-5.6.1.tgz](https://drive.google.com/file/d/15w0z3mF6sOR8JRp51IQkgGlSDtUdtYZf/view) | `15w0z3mF6sOR8JRp51IQkgGlSDtUdtYZf` | `0B_6wB5lEWxX8bDgvSXJvMk1EQVFkSlo4K2lHSlB5YUVwanBJPQ` | 14,743 | `afce9a2ee455003f364bedd0f29891c13c8510d38d9c292b5eb22bf121012f9b` |
| [gui3-echarts-offline-bridge-5.6.1-source.zip](https://drive.google.com/file/d/1A12BI1C635izNnzPZ4_BW1i4RFfGlC4-/view) | `1A12BI1C635izNnzPZ4_BW1i4RFfGlC4-` | `0B_6wB5lEWxX8bFRkNWQ5MzRTVDJTbEtKL2FGbE81ZDh0V1M4PQ` | 15,511 | `1c3ff2a172032b394b8780c360f40b3c5cdc9779221974772781102f487e2f47` |
| [gui3-echarts-offline-bridge-5.6.0-to-5.6.1.patch](https://drive.google.com/file/d/1zRLWB54Llzh5TU0KIBj9SoltybbaNGjZ/view) | `1zRLWB54Llzh5TU0KIBj9SoltybbaNGjZ` | single | 11,792 | `c245f83c4ebf3e144a5c2bb5d79e541e7b40ae14918eb1f177e6d57053daf22b` |
| [gui3-echarts-offline-bridge-5.6.1-review-kit.zip](https://drive.google.com/file/d/1hX9rcpvCElMRpz1wrgRewWtmjFISKSMr/view) | `1hX9rcpvCElMRpz1wrgRewWtmjFISKSMr` | `0B_6wB5lEWxX8VGFJMkhVYU03MlJGNGJwV1AwZ3paZ3gxSEt3PQ` | 6,660,963 | `1f8b68b27d66e981c6fd0e3de1e54de24a9c3a83db727db53a1fceb274b44ef7` |
| [N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html](https://drive.google.com/file/d/1lkFuhmuhkqmH-vXjt0VzzkMfIcnOaEoX/view) (standalone demo) | `1lkFuhmuhkqmH-vXjt0VzzkMfIcnOaEoX` | `0B_6wB5lEWxX8ekYyRlEyWloxOVJWRVZzREI1bThBWFNCclQwPQ` | 392,968 | `044d3c075a268f1fde6c2407baa298b3b286c0c9f93b5f4546a46f94ced611dc` |
| [host-offline-bridge-5.6.1.html](https://drive.google.com/file/d/1Z1spCmxNFuVpx2ek1N4M_wYy_VhTDhJE/view) (N10+N11 host) | `1Z1spCmxNFuVpx2ek1N4M_wYy_VhTDhJE` | `0B_6wB5lEWxX8V1ZVL3hDUDcwRjdqVWlXVWNMZ21TWXdaMzUwPQ` | 491,304 | `fff42cf315806b942b523d999f44c7c82e87d66492dcba6f32cacf7c088dc281` |
| [package-lock.json](https://drive.google.com/file/d/1I5tzi_RFtG__J5BC7Jgdw0Q5yuP5Y2oE/view) (= kit `consumer-candidate/package-lock.json`) | `1I5tzi_RFtG__J5BC7Jgdw0Q5yuP5Y2oE` | single | 5,791 | `5e5423470439774a46544533deff7d5076405a7db4575b320a1ffc5e406eda1d` |
| [tested-dependency-lock-5.6.1.json](https://drive.google.com/file/d/1oCX8NK6BPi7GO9dSejmdP9UnRqcDDKxq/view) | `1oCX8NK6BPi7GO9dSejmdP9UnRqcDDKxq` | single | 17,640 | `f646ce646bcb61b4850fa307fc6ea1f0148e1e6be7ba0bec3516d26e950678c7` |
| [f1-before-after-test-matrix.json](https://drive.google.com/file/d/1mcmxjMMlpneMarOLFLh7x7suKiUk4dGA/view) (producer preflight) | `1mcmxjMMlpneMarOLFLh7x7suKiUk4dGA` | single | 118,587 | `3417d66056ba5783e9b05ce2669821bb09a182249e735b3adf99dd5c937fff6a` |
| [before-5.6.0-f1-index4.svg](https://drive.google.com/file/d/1n0Cm_m3j_tmJF0bltMTH7XXWDJ_JRuiI/view) | `1n0Cm_m3j_tmJF0bltMTH7XXWDJ_JRuiI` | single | 2,839 | `6903463a013dd56bae9798470bb2d220c99223f5323aec3b56268488be0f724a` |
| [after-5.6.1-f1-index4.svg](https://drive.google.com/file/d/1zHOhOBReFq7HmXgZNSJynhhRTEivsQm6/view) | `1zHOhOBReFq7HmXgZNSJynhhRTEivsQm6` | single | 3,757 | `69b6bbbae0879b93b63e0c22be8e559ed46085a1560e23ac0bd29b9c52a6adac` |
| [replay-commands.sh](https://drive.google.com/file/d/1F3MR2PT-y5Syz-Fu1pXQZiDS_ZZduhCE/view) | `1F3MR2PT-y5Syz-Fu1pXQZiDS_ZZduhCE` | single | 1,466 | `f4f5e0cc15ae8df8b204c1f4ee7dfaa438bc3ca055220fcbbddbe5f6b277e7d4` |
| [SHA256SUMS.txt](https://drive.google.com/file/d/1SF2pzQI8Dpsfm0FtWdZxxhkUTDlhnBGB/view) | `1SF2pzQI8Dpsfm0FtWdZxxhkUTDlhnBGB` | single | 1,206 | `4dcb1508c04ae42e8f879bffe5ba6d154b95bfc2db8f4015ba9f78ef8130696e` |

**Not covered:**
- Two empty Google Docs in Slot 02: `121CPlTR…` ("host-offline-bridge-5.6.1") and `1I8aRVeG…` ("N11-SVG-Bridge-F1-Fixture-5.6.1-Offline"). They have no content and do not appear in `SHA256SUMS`. Do not file them.
- `executor-02-handoff.md`, which was **absent** from Slot 02 at decision time.

### Identity checks: all passed

**Package**
- The package inside the tarball is `@gui3/echarts-offline-bridge@5.6.1`. Its exports are `.` → `index.js`/`index.d.ts` and `./package.json`.
- `import * as e from 'echarts'` reports `5.6.1-gui3-offline-bridge` in the candidate consumer and `5.6.0-gui3-offline-bridge` in the baseline consumer.

**Source and patch**
- Applying the patch to the independently verified parent `gui3-echarts-offline-bridge-5.6.0.tgz` (`b6755d58…e48b`, from the N11 0.1.0 dev kit) reproduces all four tarball files byte for byte.
- `LICENSE` and `index.d.ts` are unchanged.
- The source zip and the kit's `bridge-source/` both equal the tarball.

**Kit and lock**
- All 22 kit `packages/*.tgz` pass `packages-sha256.txt`.
- `gui3-charts-0.1.0.tgz` is `c549f18e…925c`, unchanged. The `@gui3` peers are byte-identical to the released N11 0.1.0 dev kit.
- The lock integrity for `echarts` equals the tarball's SHA-512, and the installed files equal the tarball.

**Clean installs.** `npm ci --offline --strict-peer-deps` with an empty cache succeeded in the three kit consumers (baseline 5.6.0, candidate, host) and in my two independent consumers. Installed versions:
- `@gui3/charts` 0.1.0, `@gui3/table` 0.1.0-alpha.2 (host only)
- React 19.2.0 / react-dom 19.2.0 / scheduler 0.27.0, which match the npm registry shasums
- tokens 0.4.0, ux-core 0.1.0, primitives 0.1.0-alpha.2, containers 0.1.0-alpha.3

**Rebuilds.** With Node v22.23.5, both distributed files rebuild byte-identically from the lock: the fixture (`044d3c07…`) and the host (`fff42cf3…`).

**Host provenance**
- The host `main.tsx` and `build.mjs` are byte-identical to the historical [host-source.zip](https://drive.google.com/file/d/1mX6yVabVf1p63u7t5ZE5B0fzQUsMJb-j/view) (`3fa8f7f6…5336`). Its built dist is the known `9aa76f31…6ff7`.
- All 18 vendor tarballs are identical to the historical set.
- The only lock difference is `node_modules/echarts` 5.6.0 → 5.6.1.

**Other checks**
- The producer's unit tests pass 4/4.
- `window.echarts` is `undefined` on every page tested. Neither `@gui3/charts` nor the bridge delegated to an upstream runtime.

## 2. Environment

| Item | Value |
| --- | --- |
| OS and Node | Ubuntu 24.04.5 LTS, Node v22.23.5, npm 10.9.9 |
| Chromium | 158.0.8127.36 (Chrome for Testing, Playwright 1.63.0) |
| Firefox | 155.0 (Mozilla archive tarball, SHA-256 `fd9ec3f5…7473`, matches Mozilla SHA256SUMS), driven via WebDriver BiDi with puppeteer-core 24.43.1 |
| Network | Every non-`file:`/`data:`/`blob:`/`about:` request is aborted and logged, and both engines point at a dead proxy. **0 external requests** were observed in every run. |
| Keyboard | Trusted key events (`isTrusted` verified) |
| Renderer under test | SVG via the bridge. Canvas was run only as a parity smoke. Upstream Apache ECharts was not run. |

## 3. What was tested and what was observed

**How a sample counts as painted.** Expected coordinates are computed from the rendered tick-label positions, never from the series path. A valid sample is painted only if it is one of the following:
- on a stroked sub-path with at least 2 distinct points,
- a capped zero-length segment, or
- under a visible mark (at least 4 px, stroked or filled) at its coordinates.

A bare move-to never counts.

**How a gap counts as real.** A null must have no vertex, no mark and no segment crossing its x position.

The accessible table is read from the chart's own `<table>` and must equal `toFixed(2)` for each value or `Missing sample` for each null.

### 3.1 F-1 still reproduces on the original bridge (historical bytes)

The [F-1 reproducer](https://drive.google.com/file/d/1qz94aAuMD6A1eOS1GLOf1BFcx6sDCEVP/view) applies its `sed` to host `9aa76f31…`, producing probe `e80e0c05…8adc`, an exact hash match. Both engines give `d="M52.0 241.1L142.8 134.0L233.6 26.9M415.2 80.4"` with 0 marks, so index 4 is a bare move-to while the table shows `3.00`. The leading probe `[0,null,4,null,3,1]` (`c388bf51…da71`) leaves indexes 0 (the zero) and 2 as bare move-tos. The shipped rows pass. See [f1-historical-baseline.json](https://drive.google.com/file/d/1HsIC2gViXwdQXiTjdz-zopPOLa26HGEj/view).

### 3.2 Standalone public chart path, independent of Table (my own consumer)

**Setup**
- Two clean consumers, identical except that `echarts` is aliased to 5.6.0 in one and 5.6.1 in the other. Neither depends on `@gui3/table`.
- My own `main.tsx` renders the public `LineChart` export from `@gui3/charts`.
- The builds are `indep-5.6.0.html` `1debeb43…` and `indep-5.6.1.html` `e539d1c6…`.

**Cases**

| Case | Values | Tests |
| --- | --- | --- |
| reproducer | `[0,2,4,null,3,null]` | isolated index 4 |
| leading | `[0,null,4,null,3,1]` | isolated indexes 0 (the zero) and 2 |
| terminal | `[1,3,2,null,null,5]` | terminal isolated index 5 |
| zero-baseline | `[2,3,null,0,null,4,1]` | isolated zero |
| single-zero | `[0]` | one-element zero series |
| all-missing | `[null,null,null,null]` | no samples |
| contiguous | `[1,3,2,4,3,5]` | connected control |
| mixed | control `[1,3,2,4,3,5]` + `[null,2,null,null,0,null]` | two series in one chart |

**Configurations.** 18 configurations in total:
- light/compact at 1280 px with `showPoints` auto and never
- One Dark Pro, HC Light and HC Dark
- 320 px with auto and never
- the touch and comfortable densities

Each configuration ran in both Chromium 158 and Firefox 155.

| Result | Original 5.6.0 | Candidate 5.6.1 |
| --- | --- | --- |
| Case cells passing (plot, gaps, no stray marks, table) | 36 / 144 (only all-missing and contiguous) | **144 / 144** |
| Isolated valid samples | Bare move-to every time: reproducer i4, leading i0 and i2, terminal i5, zero-baseline i3, single-zero i0, mixed s1 i1 and i4 | **Visible mark at the expected coordinates every time**, inside the symbol clip, `data-point-id` preserved (including `"0"`) |
| Isolated zero | Invisible | Mark at y = Y(0). For example, zero-baseline i3 has its circle at (648, 203.3) at 1280 px Chromium |
| Null gaps | Open | Open: 0 vertices, 0 crossing segments and 0 marks at any null x, in every cell |
| All-missing series | No samples drawn | No samples drawn, 0 marks, table shows 4 × `Missing sample` |
| Line geometry (`path d`) | — | **Identical to 5.6.0 in all 162 compared series paths** (36 base and 126 matrix) |
| `showPoints="never"` | — | Marks only on isolated samples: 1, 2, 1, 1, 1, 0, 0 and 2 per case. This exercises the isolation branch directly |
| Series cues | — | Series 1 uses a circle, series 2 a square (`rect`). Mark stroke is the series colour and fill is the chart background |
| Mark contrast (stroke vs fill = chart background) | — | GitHub Light 5.08–5.19, One Dark Pro 5.92–6.68, HC Light 8.85–13.83, HC Dark 12.05–15.74. All above 3:1 |
| Page overflow at 320 px, errors | 0 px, 0 | 0 px, 0 |

Chromium and Firefox give the same verdict in every cell. The x coordinates differ by up to 12 px because Firefox's plot area is narrower, and each engine is judged against its own tick labels.

### 3.3 Distributed standalone demo (producer's fixture `044d3c07…`)

Opened from disk offline in both engines in four views: compare, candidate-only, baseline-only and canvas. All four had:
- 0 external requests and 0 errors
- `window.echarts` undefined
- 0 px overflow

The candidate SVG panel shows 2 `data-isolated="true"` marks and the baseline panel shows 0. The runtime labels read `5.6.1-gui3-offline-bridge` and `5.6.0-gui3-offline-bridge`. The bundle contains no Table code: no `getCoreRowModel`, no grid role. Its only `@gui3/table` string is descriptive text.

### 3.4 N10+N11 host, keyboard and row evidence kept separate from rendering evidence

The candidate host `fff42cf3…` is the unchanged historical host source with only the bridge swapped. I also built two probes with the reproducer's exact `sed`: `76650f7c…` (`[0,2,4,null,3,null]`) and `28e1c181…` (`[0,null,4,null,3,1]`).

**Coverage**
- Shipped rows 0 and 1 × 1280 and 320 px × 4 palettes × 2 engines = 32 runs
- Probes × 2 widths × 2 engines = 8 runs

**Rendering evidence**

| Input | Original host 9aa76f31 | Candidate host fff42cf3 |
| --- | --- | --- |
| Row 0 `[0,2,4,null,3,1]` | All 5 valid samples stroked, gap open | Same line `d` as the original, all 5 valid samples stroked and marked, gap open, 0 stray marks |
| Row 1 `[1,3,2,4,3,5]` | All 6 stroked | Same `d`, all 6 marked |
| Probe `[0,2,4,null,3,null]` | i4 bare move-to (F-1) | i4 marked at (415.2, 80.4) in Chromium at 1280 px. Gaps i3 and i5 open |
| Probe `[0,null,4,null,3,1]` | i0 and i2 bare move-tos (F-1) | i0 (the zero) and i2 marked. Gaps i1 and i3 open |
| Table | Correct | Correct in all 40 runs, including `0.00` against `Missing sample` |

**Keyboard and focus evidence (host behaviour, not bridge)**

In all 40 candidate runs:
- Roving gridcell, then ArrowDown × row, then ArrowRight to History, then Enter opens the chart detail.
- The data table opens by keyboard.
- **One** Escape closes the dialog.
- `ownerDocument.activeElement` is the **exact** History button node of that row.
- `ownerDocument.hasFocus()` is true.
- 0 px overflow, 0 external requests and 0 errors.

The gridcell that held focus when Enter was pressed is not itself refocused. Focus goes to its button, which opened the dialog. This matches the previously accepted host definition and is unchanged from 5.6.0.

### 3.5 Canvas parity (separate from the SVG change)

- **Unchanged canvas path.** Rendered canvas pixels are **identical between 5.6.0 and 5.6.1** for all 8 cases × `showPoints` auto and never × both engines. The patch touches only `_renderSvg` and the new `_drawSvgSymbol`.
- **Default `showPoints` (auto, 96 points or fewer).** Canvas paints all 8 isolated samples (confirmed by series-colour pixels) and all 24 connected samples, in both bridge versions and both engines. SVG 5.6.1 now matches.
- **Divergence under `showPoints="never"`.** Canvas paints **0 of 8** isolated samples in both versions and both engines, because it draws symbols only when `showSymbol` is set. SVG 5.6.1 still marks them. See finding **F-1c** below.

## 4. Behaviour changes beyond F-1 (all SVG-only, all toward the existing canvas behaviour)

1. **Every point gets a marker when `showSymbol` is true.** `@gui3/charts@0.1.0` sets `showSymbol` for series of 96 points or fewer unless `showPoints="never"`. As a result, the shipped host rows now show 5 and 6 markers where 5.6.0 SVG drew none. The line geometry is byte-identical. This matches canvas and is disclosed in the producer README. **Any recorded SVG visual baseline for these fixtures (QA-REQ-003) must be re-recorded.**
2. **AreaChart fill breaks at gaps.** 5.6.0 SVG drew a single polygon across the null, inventing area over a missing sample. 5.6.1 draws 2 polygons. Lines are unchanged. Disclosed.
3. **Stepped lines (`curve="stepped"`).** 5.6.0 SVG ignored `step` and drew diagonals. 5.6.1 draws real steps. This is a visible correction that is **not mentioned in the README**.
4. **String `lineStyle.type` `dashed`/`dotted`** now maps to dash arrays in SVG. `@gui3/charts` passes array dashes for its patterns, and I observed no change for `pattern: dashed` or `dotted`. Not disclosed.
5. **Scatter SVG** now also skips non-finite y values. Not exercised.

## 5. Findings

| ID | Severity | Finding | Owner and next step |
| --- | --- | --- | --- |
| F-1 | **Closed for SVG** on these bytes | Isolated valid samples, including zero, are now painted at the correct coordinates. Gaps stay intact and the table matches. | — |
| F-1c | Nonblocking, pre-existing, new record | Canvas (unchanged in 5.6.0 and 5.6.1) hides isolated samples when `showSymbol` is false: `showPoints="never"`, or more than 96 points under auto. 0/8 painted in both engines. Minimal repro: `LineChart renderer="canvas" showPoints="never"` with `[0,2,4,null,3,null]`, where index 4 is not painted. | Executor 02 / planner, as a separate canvas change. Not part of this candidate, which was required to preserve canvas. |
| D-1 | Documentation, nonblocking | `executor-02-handoff.md` was absent. Section 1 of this decision is the inventory of what was reviewed. Items 3 and 4 of section 4 are undisclosed. | Executor 02: add the handoff. If it lists different bytes, they need a new decision. |
| D-2 | Provenance note, pre-existing | The released N11 0.1.0 **developer kit**'s `react-19.2.0.tgz`/`react-dom-19.2.0.tgz` (SHA-1 `c4afcf2e…`/`0e03a18f…`) are not the npm registry tarballs; they are local repacks with `.mjs` entries. The candidate kit and the historical host use the registry bytes (`d33dd172…`/`00ed1e95…`). This has no effect on this decision. | Planner, for the next N11 kit refresh |

## 6. Scope limits and untested cases

**Covered**
- The SVG bridge `5.6.1` as consumed by the unchanged `@gui3/charts@0.1.0` (`LineChart`, plus one `AreaChart` gap check), in my standalone consumer and the producer's standalone demo.
- The unchanged two-row N10 `@gui3/table@0.1.0-alpha.2` host.
- Chromium 158.0.8127.36 and Firefox 155.0 on Linux, opened from `file://` offline.

**Not tested here**
- **Upstream Apache ECharts** (not run). The producer's run was blocked on its VM.
- Native Code-OSS and AuxiliaryWindow.
- WebKit.
- Manual screen reader, OS forced colours and physical display cadence.
- An approved visual baseline.
- `Sparkline` in a browser (producer unit test only).
- `ScatterChart`, `BarChart` and `Heatmap`.
- `connectNulls`/`spanGaps: true`.
- Non-index `pointIds`.
- Series long enough to trigger the bridge's SVG LTTB path (more than about 450 points) or `@gui3/charts`'s downsampling (more than 2,000 points), where an isolated sample could be dropped before mark emission.
- The historical v11 host (`ea5a8225…`), which still embeds 5.6.0 and was not rebuilt.

**Gates.** **M6-Charts and M6-Table remain open.** The `@gui3/charts@0.1.0` release pin is unchanged. This ACCEPT authorizes only Slot 04's Dev filing of the bytes in section 1, under the bridge's own package and version. It is not a release, a Latest pin change or a Site deployment.

## 7. Handoff

**Executor 04:** file the section 1 bytes as `@gui3/echarts-offline-bridge@5.6.1` Dev evidence, with this decision and the replay record. Before filing:
- match the Drive IDs, revisions and SHA-256s above;
- leave out the two empty Google Docs;
- keep `@gui3/charts@0.1.0`, the 5.6.0 bridge, earlier reports and both M6 gates as they are.

If any byte differs from section 1, send it back to Slot 03 for a new decision.

**Executor 02:** no repair is required for this decision. Optional follow-ups are D-1 (handoff note and disclosure of section 4 items 3 and 4) and F-1c (canvas).

**Planner:** this file, [svg-bridge-replay.json](https://drive.google.com/file/d/1UnWwjyyQnkSM4dr7q8pSVTeCfif9eUxd/view), F-1c and the visual-baseline note in section 4 item 1.
