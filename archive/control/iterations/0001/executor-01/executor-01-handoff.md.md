# GUI3 Iteration 0001 — Executor 01 (Gemini Carbon A) Verification & Handoff

- **Package & Node**: `N11` · `@gui3/charts@0.1.0`  
- **Assignment**: [Executor 01 prompt](iteration-0001-executor-01-prompt-gemini-carbon-a-verify-the-released-charts-archive.md) · [Iteration 0001 Execution Plan](../../gui3-execution-plan-iteration-0001-n10-and-n11-verify-charts-0.1.0-in-the-shared-atla.md)  
- **Output Folder**: [Executor 01 Output Folder (`1PLWYtkmLGZErC1-NY4hg52X26mfQREjo`)](.)  
- **Executor 01 Delivered Files**: [release-inputs.json](release-inputs.json) (21,384 bytes · SHA-256 `dafa9c97277aa0a48cc2586d6c0e3f2fc27c3f002713b713a40d8df95d40348d`); [observed-results.json](observed-results.json) (32,270 bytes · SHA-256 `20dc1a58a9be5a0bcb6835d1e5f0ae161ddda80089f36cee96e35379fcd6f5b9`); [replay-commands.sh](replay-commands.sh) (4,818 bytes · SHA-256 `8aaf1351fdcee91c86016ad56bd2bbb42ac438a9cf364e1aa7b3f9c524f87435`)  
- **Gate Status**: `M6-Charts` remains **OPEN** ([M6-Charts.json](../../../../dev/gui3-charts/0.1.0/M6-Charts.json)); `M6-Table` remains **OPEN** ([N10 alpha.2 report](../../../../dev/gui3-table/0.1.0-alpha.2/N10-Table-Verification-0.1.0-alpha.2.html))  
- **Cache Usage**: `unmeasured`

## 1\. Verified Artifact Links & SHA-256 Digests

All four Latest Standard inputs match [SHA256SUMS.txt](../../../../dev/gui3-charts/0.1.0/SHA256SUMS.txt) (`b68bec85d0c0fbd95b0ac6bb536e2dbbbfde8bc64ed3241a5151de69138c813c`, 1,034 bytes) and are byte-for-byte identical to the Dev `0.1.0` copies:

| Role | Artifact & Direct Link | Bytes | Observed SHA-256 | Match |
| :---- | :---- | ----: | :---- | :---- |
| Package (Latest Standard) | [gui3-charts-0.1.0.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz) ([Dev copy](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz)) | 38,238 | `c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c` | Passed |
| Registry (Latest Standard) | [charts.registry.json](../../../../latest-standard/gui3-charts/charts.registry.json) ([Dev copy](../../../../dev/gui3-charts/0.1.0/charts.registry.json)) | 13,566 | `bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674` | Passed |
| Offline Atlas (Latest Standard) | [GUI3-Charts-Atlas-0.1.0.html](../../../../latest-standard/gui3-charts/GUI3-Charts-Atlas-0.1.0.html) ([Dev copy](../../../../dev/gui3-charts/0.1.0/GUI3-Charts-Atlas-0.1.0.html)) | 408,061 | `67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4` | Passed |
| Published Checksums | [SHA256SUMS.txt](../../../../dev/gui3-charts/0.1.0/SHA256SUMS.txt) | 1,034 | `b68bec85d0c0fbd95b0ac6bb536e2dbbbfde8bc64ed3241a5151de69138c813c` | Passed |
| Node Manifest (`N11`) | [node.graph.json](../../../../latest-standard/gui3-plans-specs/gui3-charts/node.graph.json) (matches packed `./node.graph.json`) | 375 | `a2a546266323725573a7530407d717d4fe4d612293aa9f9804470f0f74df28eb` | Passed |
| Developer Kit (`N11`) | [GUI3-N11-Charts-0.1.0-Developer-Kit.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N11-Charts-0.1.0-Developer-Kit.zip) | 2,191,174 | `c1e3e12baa406da22a94bd831c5cafda48a06ddea2e921879e2f20b648e5d4b3` | Passed |
| Dependency Lock (`N11`) | [tested-dependency-lock.json](../../../../dev/gui3-charts/0.1.0/tested-dependency-lock.json) | 2,718 | `ca4b729fb171b1992a578c3f1cc83176f74c216504694f14adb460cbe10f2f0c` | Passed |

Packed `package/package.json` (`c6847b235b0316fd96009f7e94128e781bdf16c0ae6455ebe1cfc9c2255c50b3`) confirms `"name": "@gui3/charts"`, `"version": "0.1.0"`, zero bundled runtime `dependencies`, `deliveryIndependent: true`, `links.runtime: []`, `links.peer: ["N03", "N05", "N06", "N07"]`, and `links.dev: ["N04", "N13"]`.

## 2\. Clean Locked Consumer, Resolved Peers, Exports & Schema Check

Installed `gui3-charts-0.1.0.tgz` in an isolated clean consumer (`npm install --offline --no-audit --no-fund --strict-peer-deps` with an empty cache on Node `v18.20.4` / npm `9.2.0`; generated `package-lock.json` SHA-256 `4a1dda55998149c24ed57fb5e2c3e2ac157bb6c14cf7a01db88aec5ac7aa6d72`):

| Peer / Pin | Declared Range | Resolved Package & Version | Local Archive SHA-256 |
| :---- | :---- | :---- | :---- |
| `@gui3/tokens` (`N03`) | `0.4.0` | `@gui3/tokens@0.4.0` | `328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d` |
| `@gui3/ux-core` (`N05`) | `0.1.0` | `@gui3/ux-core@0.1.0` | `44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf` |
| `@gui3/primitives` (`N06`) | `0.1.0-alpha.2` | `@gui3/primitives@0.1.0-alpha.2` | `2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428` |
| `@gui3/containers` (`N07`) | `0.1.0-alpha.3` | `@gui3/containers@0.1.0-alpha.3` | `fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e` |
| `echarts` | `^5.5.0 || ^6.0.0` | `@gui3/echarts-offline-bridge@5.6.0` (`echarts.version === "5.6.0-gui3-offline-bridge"`) | `b6755d5847d61707ef14243991d1ec46ea901ca14e97519a42d2225a6ffde48b` |
| `react` | `^18.2.0 || ^19.0.0` | `react@19.2.0` | `063e43ae9ca7af8ef3213badb8aaa5df6d30c201d07a553af47573cc534cfa45` |
| `react-dom` | `^18.2.0 || ^19.0.0` | `react-dom@19.2.0` (`scheduler@0.25.0`) | `1468938691ab40c20b2e24082e7b30eacd0f235e1370f4e76dd9cb2ea1fe2301` |
| Dev/Standards Pins | `0.4.1` / `0.1.0` / `0.1.0-alpha.1` | `@gui3/standards@0.4.1`, `@gui3/lint@0.1.0`, `@gui3/qa@0.1.0-alpha.1` | `5252fa9c...` / `ef6cf2f4...` / `af1ad29b...` |

- **Six Public Chart Exports**: `LineChart`, `BarChart`, `AreaChart`, `ScatterChart`, `Heatmap`, and `Sparkline` all resolve as functions from both `@gui3/charts` and `@gui3/charts/<Component>`, render valid SSR markup across `canvas` and `svg` modes (preserving numeric ID `0`, `0.00` zero baseline, and `null` missing-sample gaps), and pass all 4 shipped Node unit tests (`tests/charts.test.mjs`).  
- **Registry Schema Validation**: Delivered [charts.registry.json](../../../../latest-standard/gui3-charts/charts.registry.json) matches packed `./registry/charts.registry.json` byte-for-byte, passes Draft-07 validation against `./registry/charts.registry.schema.json` (`f1ff9c1bd3a630c3abb3a78ec63931ffd105a3051a0ba5a93cb27736d4e43df6`) with `0` errors, and all 6 TSX recipes (`line-telemetry-50k`, `bar-category-comparison`, `area-accumulated-magnitude`, `scatter-correlation`, `heatmap-matrix-intensity`, `sparkline-compact-cell`) compile cleanly with `@babel/core` \+ `@babel/preset-typescript`.

## 3\. Offline Atlas Execution: Separate Bundled Bridge vs. Upstream Replay

### 3A. Bundled Offline Bridge Replay — **PASSED**

- **Browser & Isolation**: Headless `Chromium 156.0.8078.73` (`Linux 6.12.105+ x86_64`) with CDP `Network.emulateNetworkConditions(offline=True)` (`0` external HTTP requests, `0` console errors).  
- **Actual Runtime Identity**: Bundled `@gui3/echarts-offline-bridge@5.6.0` (`echarts.version === "5.6.0-gui3-offline-bridge"`, `window.echarts === undefined` so offline bridge executed natively) paired with `react@19.2.0` and `react-dom@19.2.0`.  
- **Actual Renderers Executed**: Opened in default `canvas` renderer (`canvas[data-zr-dom-id="zr_0"]`, `_echarts_instance_="ec_1"`), and dynamically exercised **both** `canvas` and `svg` (`svg[data-zr-dom-id="zr_svg_0"]`) renderers across all 6 recipes and all 4 palettes (`GitHub Light Default`, `One Dark Pro`, `HC Light`, `HC Dark`).  
- **Observed Workbench & Performance Checks**:  
  - **50,000-point trace (`#scale-50k`)**: Pan synchronous render `1.0 ms` median / `1.9 ms` p95 / `5.9 ms` max; wheel zoom `1.1 ms` median / `2.1 ms` p95 / `2.9 ms` max; crosshair \+ `<Portal>` tooltip `0.2 ms` median / `0.3 ms` p95 / `1.8 ms` max (`< 16 ms` budget passed).  
  - **Theme & `--vscode-*` Repaint**: `0.5–0.6 ms` synchronous repaint across all 4 palettes and `0.5 ms` live `--vscode-*` override without remounting (`_echarts_instance_` preserved), retaining zoom `[2400, 6800]`, scroll `0.38`, brush `[3200, 4600]`, and hidden series `['vsoc']`.  
  - **Geometry, Row `0` Focus & Portal Isolation**: Toolbar held `40 px` across `auto`, `735 px` (`short`), `530 px` (`glyph`), and `320 px` (`glyph`); `Sparkline` fit `32 / 36 / 44 px` rows; Row `0` detail dialog restored focus to the exact invoking Row `0` button on `Escape`; `AuxiliaryWindow` tooltip mounted in `childWindow.document.body` (`0` parent leaks); 12/12 `N13` `@gui3/qa` profiles passed with `0` violations.

### 3B. Upstream `apache/echarts@5.6.0` Replay — **BLOCKED**

- **Command Executed**: `node tools/verify-upstream-echarts.mjs` \-\> Exit code `2`.  
- **Missing Inputs Identified**: Official npm archive `echarts-5.6.0.tgz` plus its runtime dependency tarballs `zrender` (`zrender-5.6.1.tgz` / `zrender@^5.6.0`) and `tslib` (`tslib-2.3.0.tgz` / `tslib@^2.3.0`) in `packages/` (outbound network is disabled in the air-gapped VM and no cached upstream tarball is present in the VM or Drive).  
- **Gate Disposition**: Recorded as a **blocked** upstream check in `release-inputs.json` and `observed-results.json`. Per the Iteration 0001 plan, this does not block clearly labelled bridge-only integration in Slots 02, 03, and 04; `M6-Charts` remains **open**.

## 4\. Direct Handoff for Agents 02, 03, and 04

- **Agent 02 (Gemini Carbon B — [Output Folder](../executor-02))**: Bind [gui3-charts-0.1.0.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz) (`c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`) with [N10 alpha.2](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz) and peer tarballs from [GUI3-N11-Charts-0.1.0-Developer-Kit.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N11-Charts-0.1.0-Developer-Kit.zip) in a fresh consumer directory (do not copy the kit root `package-lock.json`, which has an older `sha512` for the bridge tarball; let `npm install --offline --strict-peer-deps` generate a fresh lockfile). Render `LineChart` with `renderer="svg"` for Row `0` and Row `1` via `chartDetail`, and label the runtime as `react@19.2.0` \+ `@gui3/echarts-offline-bridge@5.6.0` (`5.6.0-gui3-offline-bridge`).  
- **Agent 03 (Opus 5.5 — [Output Folder](../executor-03))**: Replay staged `0.1.0` routes against [GUI3-Charts-Atlas-0.1.0.html](../../../../latest-standard/gui3-charts/GUI3-Charts-Atlas-0.1.0.html) (`67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4`) and [charts.registry.json](../../../../latest-standard/gui3-charts/charts.registry.json) (`bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674`) plus Agent 02's `host-offline.html` in Chromium and Firefox offline, verifying Row `0`/`1` `Escape` focus restoration and historical `0.1.0-alpha.1` routes while keeping `M6-Charts` and `M6-Table` open.  
- **Agent 04 (GPT Sol 6.2 — [Output Folder](../executor-04))**: Stage version-labelled `0.1.0` chooser and table-detail routes bound to the verified hashes above, label them as bridge-verified (`@gui3/echarts-offline-bridge@5.6.0` / `5.6.0-gui3-offline-bridge`), and preserve all `0.1.0-alpha.1` and `N10` `0.1.0-alpha.1` historical URLs and archives.
