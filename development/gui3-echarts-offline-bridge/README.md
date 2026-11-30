# GUI3 Iteration 0004 — `@gui3/echarts-offline-bridge@5.6.1` Dev Review Kit (F-1 Fix)

- **Producer**: Executor 02 (Gemini Carbon B) · Evidence stage: `producer-preflight`
- **Owning package**: `@gui3/echarts-offline-bridge` (`5.6.0` -> `5.6.1`, runtime version string `5.6.1-gui3-offline-bridge`)
- **Owning source path**: `package/index.js` (`OfflineEChartsInstance.prototype._renderSvg` + `_drawSvgSymbol`)
- **Preserved released N11 package**: `@gui3/charts@0.1.0` (`packages/gui3-charts-0.1.0.tgz`, 38,238 B, SHA-256 `c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c` — **byte-identical, unmodified**)
- **Preserved parent bridge**: `@gui3/echarts-offline-bridge@5.6.0` (`packages/gui3-echarts-offline-bridge-5.6.0.tgz`, 14,040 B, SHA-256 `b6755d5847d61707ef14243991d1ec46ea901ca14e97519a42d2225a6ffde48b`)

## Root Cause & Minimal Fix
`@gui3/charts@0.1.0` already passes `showSymbol: true` (for `n <= 96` unless `showPoints === 'never'`), `symbol`, `symbolSize`, and `connectNulls: false` in `buildCartesianEChartsOption`. In `@gui3/echarts-offline-bridge@5.6.0`, `_renderCanvas(L)` rendered series symbols via `_drawCanvasSymbol`, whereas `_renderSvg(L)` emitted only `<path d="M...L...">` without any SVG symbol elements—causing any isolated finite sample (leading, interior, trailing, or single-element numeric `0`) to become an invisible bare `M x y` move-to while the accessible data table still displayed the formatted value.

`@gui3/echarts-offline-bridge@5.6.1` repairs `_renderSvg(L)` locally in `index.js`:
1. Adds `_drawSvgSymbol` supporting `circle`, `rect`, `roundRect`, `diamond`, and `triangle` with theme-resolved `stroke` and `fill` (plus `data-series-id`, `data-data-index`, `data-point-id` preserving numeric `0`, and `data-isolated`).
2. Emits visible SVG symbol marks whenever `s.showSymbol && pairs.length <= 300` **or** whenever a finite sample is isolated (`!hasLeft && !hasRight`, or single valid sample under `connectNulls`), ensuring isolated finite samples remain visible even when `showPoints="never"` or inside inline `Sparkline` (`renderer="svg"`).
3. Flushes `AreaChart` SVG polygons across `null` gaps when `!s.connectNulls` (matching `_renderCanvas`) and preserves `_renderCanvas` untouched.

## Kit Contents
- `bridge-source/gui3-echarts-offline-bridge-5.6.1/` — Rebuildable source (`npm pack` reproduces `gui3-echarts-offline-bridge-5.6.1.tgz`).
- `bridge-source/gui3-echarts-offline-bridge-5.6.0-to-5.6.1.patch` — Minimal unified diff against `5.6.0` (`LICENSE` and `index.d.ts` byte-identical).
- `packages/` — Complete local `.tgz` dependency cache for air-gapped `--offline --strict-peer-deps` installs.
- `consumer-candidate/` — Standalone `@gui3/charts@0.1.0` consumer locked to `5.6.1` (zero `@gui3/table` imports), unit tests (`npm test`), and comparison fixture builder (`npm run build` -> `dist/N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html`).
- `consumer-baseline-5.6.0/` — Separate standalone `@gui3/charts@0.1.0` consumer locked to `5.6.0`.
- `host-consumer-5.6.1/` — Unchanged Iteration 0001 two-row N10 `@gui3/table@0.1.0-alpha.2` + N11 `@gui3/charts@0.1.0` host `main.tsx` and `build.mjs` locked to `5.6.1` (`dist/host-offline-bridge-5.6.1.html`).
- `tools/verify-locks-and-consumers.mjs` & `tools/run-chromium-f1-verification.py` — Automated verification suites.
- `replay-commands.sh` — Single-command offline verification script.
