# N11 `@gui3/charts` QA & Benchmark Suite

- `node qa/verify-contrast-and-tokens.mjs` — Runs `@gui3/qa` (`0.1.0-alpha.1`) mathematical contrast auditing across all 4 GUI3 palettes (`light`, `dark`, `hc-light`, `hc-dark`) against `>= 3.0:1` graphical and `>= 4.5:1` text thresholds.
- `python3 qa/run-chromium-suite.py` — Runs the offline headless Chromium + CDP suite against `GUI3-N11-Charts-Atlas.html`: 50,000-point pan/zoom/crosshair benchmarks, `< 16 ms` theme & `--vscode-*` repaint + state survival, `0.00` vs `null` sparse samples, compact host cell `Sparkline` geometry (`32/36/44px`), keyboard-only readout, `prefers-reduced-motion: reduce`, `forced-colors: active`, `AuxiliaryWindow` (`window.open`) `Portal` tooltip anchoring, and 12-profile `@gui3/qa` + CDP Accessibility Tree audit.
- `node qa/playwright-cross-browser.mjs` — Cross-browser Playwright replay script for environments with both Chromium and Firefox binaries installed.
