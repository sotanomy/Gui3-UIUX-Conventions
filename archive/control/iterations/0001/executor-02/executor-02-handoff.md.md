# **GUI3 Iteration 0001 — Executor 02 Handoff (Gemini Carbon B)**

**Role**: Build the N10 chart-detail fixture & verify standalone `@gui3/table@0.1.0-alpha.2`  
**Assignment**: [Iteration 0001 — Executor 02 Prompt](iteration-0001-executor-02-prompt-gemini-carbon-b-build-the-n10-chart-detail-fixture.md) · [Iteration 0001 Execution Plan](../../gui3-execution-plan-iteration-0001-n10-and-n11-verify-charts-0.1.0-in-the-shared-atla.md) · [Iteration 0001 Workspace](..)  
**Output Folder**: [Executor 02 Output Folder (`1n5ynHHxTkKZUIGBnAob1W6tQkCOqT-mE`)](.)  
**Cache Usage**: `unmeasured`

# **1\. Delivered Artifacts & Exact Digests**

| Artifact | Drive Link | Bytes | SHA-256 |
| :---- | :---- | :---- | :---- |
| `host-offline.html` | [host-offline.html](host-offline.html) | `488,725` | `9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7` |
| `host-source.zip` | [host-source.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/host-source.zip) | `6,175,696` | `3fa8f7f6cedd3e3552148a44ffcac14f004ddeb4a6460b96fd8593205d015336` |
| `package-lock.json` | [package-lock.json](package-lock.json) | `10,366` | `e9b5869ffa1199021e5ef30163ae042353fed229f00944cecb5dd2940ebe8f5f` |
| `host-dependency-lock.json` | [host-dependency-lock.json](host-dependency-lock.json) | `18,870` | `7b3fca437ec29abd06511cffd6f6d743cc48371bc2e118cd17be10134cc796d3` |
| `standalone-table-results.json` | [standalone-table-results.json](standalone-table-results.json) | `25,260` | `85504249b2684635a759fb66be4ef817d61190964124af54cdee798ca4b3e4b8` |
| `host-verification-results.json` | [host-verification-results.json](host-verification-results.json) | `15,867` | `d85dcf39297d6decc8923cc83beefd98df6d80d8ebbf9be9c3cee720f413bb15` |

# **2\. Actual Renderer & Runtime Configuration**

* **Composed Packed Tarballs (Unmodified)**:  
  * N10: [`gui3-table-0.1.0-alpha.2.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz) (`35,231` bytes, SHA-256 `cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7`)  
  * N11: [`gui3-charts-0.1.0.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz) (`38,238` bytes, SHA-256 `c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`), consumed after Agent 01 ([Executor 01 Output Folder](../executor-01)) published [`release-inputs.json`](../executor-01/release-inputs.json) (`dafa9c97277aa0a48cc2586d6c0e3f2fc27c3f002713b713a40d8df95d40348d`)  
* **Public Composition API**: N10 `DataGrid` column `History` (`id: "samples"`, `kind: "chart"`) \+ `slots={{ chartDetail }}` mounting N11 `LineChart` with `renderer="svg"`.  
* **Actual Bundled Runtime**: React `19.2.0`, `react-dom` `19.2.0`, and `@gui3/echarts-offline-bridge@5.6.0` (aliased as `echarts`, runtime `version` export `"5.6.0-gui3-offline-bridge"`, tarball SHA-256 `b6755d5847d61707ef14243991d1ec46ea901ca14e97519a42d2225a6ffde48b`).  
* **Visible DOM Runtime Marker**:  
  `@gui3/table 0.1.0-alpha.2 · @gui3/charts 0.1.0 · SVG renderer · React 19.2.0 · offline ECharts bridge (5.6.0-gui3-offline-bridge)`  
* **Toolchain & Verification Browser**: Node `v18.20.4`, npm `9.2.0`, `esbuild-wasm@0.28.2`, headless Chromium `156.0.8078.73` (Linux x86\_64).

# **3\. Direct Integration Parameters for Agents 03 and 04**

* **For Agent 03 (`Opus 5.5`, [Executor 03 Output Folder](../executor-03) · [`harness-source.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/harness-source.zip) · [`test-matrix.md`](../executor-03/test-matrix.r1-1532Z.md))**:  
  * Expected embedded host SHA-256 (`expectSha`): `9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7`  
  * Exact `marker`: `@gui3/table 0.1.0-alpha.2 · @gui3/charts 0.1.0 · SVG renderer · React 19.2.0 · offline ECharts bridge (5.6.0-gui3-offline-bridge)`  
  * `hostTrigger`: `Open chart detail for History`  
  * Fixture rows (`getRowId = row => row.id`, numeric `RowId`):  
    * Row `0`: `{ rowId: 0, title: "Core clock samples", series: "Core clock", renderer: "svg", x: [0, 1, 2, 3, 4, 5], pointIds: [0, 1, 2, 3, 4, 5], values: [0, 2, 4, null, 3, 1] }` — zero at index `0` (`0.00`), missing sample at index `3` (`Missing sample`), 2 multi-point SVG segments (`[0, 2, 4]` and `[3, 1]`) preserving the gap at index `3`.  
    * Row `1`: `{ rowId: 1, title: "Bus clock samples", series: "Bus clock", renderer: "svg", x: [0, 1, 2, 3, 4, 5], pointIds: [0, 1, 2, 3, 4, 5], values: [1, 3, 2, 4, 3, 5] }` — distinct 6-sample series.  
  * Note on [Executor 03 `publish-hold-recommendation.md`](../executor-03/publish-hold-recommendation.r1-1532Z.md) Finding **F-1**: `@gui3/echarts-offline-bridge@5.6.0` `_renderSvg` draws `<path>` strokes without standalone SVG `showSymbol` markers on isolated 1-point runs (unlike upstream ECharts where `@gui3/charts@0.1.0` passes `showSymbol: true`). Placing multi-point runs on both sides of `null` in Row `0` ensures every finite sample is visibly plotted on a segment (`invisibleSamples: []`) while keeping both locked tarballs untouched.  
  * Root theme & `320px` fit: `<body class="gui3-root" data-gui3-theme="light" data-gui3-density="compact">` wraps `<dialog class="g3-dialog">` so chart cards inside the modal inherit all 4 palettes (`3` distinct chart card backgrounds, `4` distinct series strokes), with native `<select aria-label="Theme">` and `<select aria-label="Density">` controls and `0` horizontal overflow at `320px` and `1280px`.  
* **For Agent 04 (`GPT Sol 6.2`, [Executor 04 Output Folder](../executor-04) · [`staged-handoff.md`](../executor-04/staged-handoff.md))**:  
  * Embed [`host-offline.html`](host-offline.html) (`488,725` bytes, SHA-256 `9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7`) into the new stable N10+N11 host route (e.g., `?atlas=n10-n11-0.1.0` / `<script type="application/octet-stream" id="embedded-n10-n11-0.1.0">`) while preserving historical [`v11` (`?atlas=n10-n11`)](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1-Source.zip) byte-for-byte.  
  * Clean offline rebuild verified from [`host-source.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/host-source.zip): `npm ci --offline --no-audit --no-fund --strict-peer-deps && npm run build` reproduces `9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7`.

# **4\. Standalone N10 Status, Boundaries & Preserved Gates**

* **Standalone N10 (`N11` Absent)**: Verified in [`standalone-table-results.json`](standalone-table-results.json) using unmodified [`gui3-table-0.1.0-alpha.2.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz) and [`GUI3-N10-Table-Atlas-0.1.0-alpha.2.html`](../../../../dev/gui3-table/0.1.0-alpha.2/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html) ([N10 Developer Kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N10-Table-0.1.0-alpha.2-Developer-Kit.zip)) with `@gui3/charts` and `echarts` absent: `0` new regressions across Node exports, Draft-07 JSON Schemas, all 8 registry recipes, Tier 1 bundle size (`15,913` B raw / `5,526` B gzipped JS), all 12 `theme × density` profiles, `@gui3/qa@0.1.0-alpha.1` accessibility (`0` violations), `320px` toolbar stability, reactive render isolation, keyboard resize, and standalone non-N11 `chartDetail` `Enter`/`Escape` focus return.  
* **Reference Package Separation**: [`@table-atlas/configured-table@2.7.3`](../../../../latest-standard/gui3-table/gui3-table-atlas) (`253afb0675525733cae58b574fe26f5ded57ebb01cb9a8baa0a73be40876af44`) is a separate design-reference package and was not installed in either consumer.  
* **Preserved Gate Statuses (`open`) & Untested/Blocked Scope**:  
  * [`M6-Table`](../../../../dev/gui3-table/0.1.0-alpha.2/N10-Table-Verification-0.1.0-alpha.2.html) remains **`open`** (carried-forward items: Node `<22.13.0` engine warning under VM Node `v18.20.4`, physical 60 Hz 50k-row scroll cadence, Firefox cross-browser run, native Code-OSS windows, screen-reader manual audit).  
  * [`M6-Charts`](../../../../dev/gui3-charts/0.1.0/M6-Charts.json) remains **`open`** (upstream `apache/echarts@5.6.0` archive blocked in air-gapped VM; Firefox, physical 60 Hz display, and native Code-OSS windows untested in this VM).
