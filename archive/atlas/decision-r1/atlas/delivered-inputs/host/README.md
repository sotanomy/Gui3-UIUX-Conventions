# GUI3 Iteration 0001 — Separate N10 + N11 Chart-Detail React Host

Separate React host composing exact packed `@gui3/table@0.1.0-alpha.2` (`cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7`) and Agent 01–verified `@gui3/charts@0.1.0` (`c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`) without modifying either package.

## Public Composition Contract
- **Table component**: `DataGrid` from `@gui3/table` with `kind: 'chart'` on the `History` column (`id: 'samples'`) and `slots={ chartDetail }`.
- **Chart component**: `LineChart` from `@gui3/charts` mounted with `renderer="svg"`.
- **Actual runtime bundled**: React `19.2.0`, `react-dom` `19.2.0`, and `@gui3/echarts-offline-bridge@5.6.0` (`echarts` runtime `version` = `"5.6.0-gui3-offline-bridge"`).
- **Visible DOM marker**:
  `@gui3/table 0.1.0-alpha.2 · @gui3/charts 0.1.0 · SVG renderer · React 19.2.0 · offline ECharts bridge (5.6.0-gui3-offline-bridge)`

## Fixture Rows & Series
- **Row `0`** (`id: 0`, numeric `RowId`, `Core clock`): `x = [0, 1, 2, 3, 4, 5]`, `pointIds = [0, 1, 2, 3, 4, 5]`, `samples = [0, 2, 4, null, 3, 1]` — includes a zero sample (`0` at index `0`) and a missing sample (`null` at index `3`) with two multi-point SVG path segments (`[0, 2, 4]` and `[3, 1]`) preserving the gap at index `3`.
- **Row `1`** (`id: 1`, numeric `RowId`, `Bus clock`): `x = [0, 1, 2, 3, 4, 5]`, `pointIds = [0, 1, 2, 3, 4, 5]`, `samples = [1, 3, 2, 4, 3, 5]` — distinct 6-sample series.
- **Note on Executor 03 Finding F-1**: `@gui3/echarts-offline-bridge@5.6.0`'s `_renderSvg` emits `<path>` segments without standalone SVG `showSymbol` markers on isolated 1-point runs (whereas `@gui3/charts@0.1.0` sets `showSymbol: true` for upstream ECharts). Placing multi-point runs on both sides of `null` ensures every finite sample is visibly drawn on an SVG line segment while keeping both locked tarballs untouched.

## Offline Reproduction
```bash
mkdir -p /tmp/empty-npm-cache
npm ci --offline --no-audit --no-fund --strict-peer-deps --cache /tmp/empty-npm-cache
npm run build
sha256sum dist/host-offline.html
# Expected: 9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7  dist/host-offline.html
```

## Source References
- [Executor 02 Assignment & Shared Conventions](https://docs.google.com/document/d/1iMx3ahdzbKd9yD-tvIHemdKMNI0gDrj2EbaOZVI16rY/edit)
- [Iteration 0001 Execution Plan](https://docs.google.com/document/d/159FpTPZS3QRC8Zf9IxUE4SMQaRyN5FD6MxX69aZ-Kcs/edit)
- [N10 `@gui3/table@0.1.0-alpha.2` Tarball](https://drive.google.com/file/d/1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl/view)
- [N11 `@gui3/charts@0.1.0` Tarball](https://drive.google.com/file/d/1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC/view)
- [Agent 01 Verified `release-inputs.json`](https://drive.google.com/file/d/1Od3YLyahbffk4m3rUQrW7-BkVWKoU4AZ/view)
- [Previous Working Host & Chooser Source (`v11`)](https://drive.google.com/file/d/1tPIkPDfDHBSKSvBOA-lPP8w_O6DGNQot/view)
