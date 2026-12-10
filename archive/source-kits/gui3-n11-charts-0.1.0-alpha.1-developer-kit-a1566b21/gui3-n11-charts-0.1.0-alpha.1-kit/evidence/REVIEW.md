# GUI3 Engineering Workbench · Release Verification — N11 Charts (`@gui3/charts@0.1.0-alpha.1`)

- **Package & Stage**: `@gui3/charts@0.1.0-alpha.1` · Node `N11` (`engines`) · Developer candidate · Gate `M6-Charts` **open** (all Chromium & offline checks passed; Firefox and native Code-OSS Electron host untested in this VM)
- **Wrapped Engine**: `uPlot 1.6.32` (Copyright (c) 2026 Leon Sorokin, MIT License; vendored ESM at `@gui3/charts/engine` with zero runtime npm fetches)
- **Tested npm Tarball (`gui3-charts-0.1.0-alpha.1.tgz`)**: `79a33d836aef4972958a47ebd84caf4408a618caf0eb91cab41d1f0276795d6c`
- **Tested Offline Atlas (`GUI3-N11-Charts-Atlas-0.1.0-alpha.1.html`)**: `2b80ea4c3ad2e29a87cecbfc04bddc1ffa59d1d7f293b74d03b312018821b772`
- **Tested Registry (`registry/charts.registry.json`)**: `3d570515e0743edc96bb11d0079c57800134eeb5016f60fe1765fb734706815f`
- **Canonical Graph Manifest (`node.graph.json`)**: `a2a546266323725573a7530407d717d4fe4d612293aa9f9804470f0f74df28eb` ([N11 `node.graph.json`](https://drive.google.com/file/d/1lcC3H9-X20AarHUZiNAP9_PaZcFduTZC/view))

## 1. Authoritative Specifications & Tested Dependency Lock

This build resolves its conventions, geometry, token contracts, peer pins, and milestone rules from:
- [Latest Standard Folder](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) & [00. GUI3 Latest Standard – Release Index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit)
- [Dev Folder](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq) & [00. GUI3 Dev Package and Atlas Index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit)
- [02. GUI3 Independent Data Engines Delivery Specs (N10–N11)](https://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit) (`GUI3-SPEC-ENGINES-02`, Wave 4, `CHT-REQ-001`..`CHT-REQ-006`, `M6-Charts`)
- [N01. gui3-standards Spec](https://docs.google.com/document/d/1UEafUTq-jz0zLRmpVitMIPSH-Gcc5GqQMvdEgwY_JeM/edit) & [Workbench Geometry Contract (`workbench.json`)](https://drive.google.com/file/d/14oxtaP9GeAmGQ46I54uAhoBhUbtu6W98/view)
- [N03. gui3-tokens Spec](https://docs.google.com/document/d/1dpFdbsIZ-p-CmT51RNIjpWRs88HqjvKamzUwU4oojks/edit) & [Tokens Registry (`tokens.registry.json`)](https://drive.google.com/file/d/19JSSqSCK9OoG0gaZNEpMnGNPjo7nZmiF/view)
- [03. Tooling, Patterns, QA & Gallery Specs (N12–N14)](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit) & [Desktop Review Checklist](https://docs.google.com/document/d/1Gn4nSiqJ5Ztd4W4CAQu78EYwkdNujwvw/edit)
- [GUI3 Dev Package Compatibility Check (`compatibility-lock.json`)](https://drive.google.com/file/d/1oGKhihdrfMvQa53_6AEOdiWpZnU6ldFK/view)

| Node | Package | Version | Role | Verified SHA-256 Digest |
| --- | --- | --- | --- | --- |
| N01 | `@gui3/standards` | `0.4.1` | Dev | `5252fa9c5cb109fc12344f560965e40b86a01f73251b55eabde0363f33b80a08` |
| N03 | `@gui3/tokens` | `0.4.0` | Peer | `328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d` |
| N04 | `@gui3/lint` | `0.1.0` | Dev | `ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51` |
| N05 | `@gui3/ux-core` | `0.1.0` | Peer | `44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf` |
| N06 | `@gui3/primitives` | `0.1.0-alpha.2` | Peer | `2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428` |
| N07 | `@gui3/containers` | `0.1.0-alpha.3` | Peer | `fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e` |
| N13 | `@gui3/qa` | `0.1.0-alpha.1` | Dev | `af1ad29b20490988d6d226d675640e63acfe9f10cdd325222975746991b1fbec` |
| N11 | `@gui3/charts` | `0.1.0-alpha.1` | Candidate | `79a33d836aef4972958a47ebd84caf4408a618caf0eb91cab41d1f0276795d6c` |

## 2. Recorded Test Environment

- **Operating System**: Debian GNU/Linux 12 (bookworm), kernel `Linux 6.12.105+ x86_64`
- **Node & Package Manager**: `Node.js v18.20.4`, `npm 9.2.0` (`--offline --strict-peer-deps`)
- **Browser Runtime**: Headless `Chromium 156.0.8078.73` + `ChromeDriver 156.0.8078.73` + Chrome DevTools Protocol (CDP `Accessibility`, `Emulation`, `Network`, `Page`) at `1440 × 960` CSS px (`100%` zoom)
- **Network Isolation**: Outbound internet access disabled (`0` external HTTP/CDN requests; verified offline)
- **Unavailable Runtimes in VM**: Firefox binary is not installed in this offline container (`qa/playwright-cross-browser.mjs` included for external Chromium + Firefox CI replay); native Code-OSS Electron primary/`AuxiliaryWindow` host is external (`N15`/`N16`).

## 3. Requirements & `M6-Charts` Gate Scorecard

| ID | Criterion | Status | Observed Evidence & Scope |
| --- | --- | --- | --- |
| `CHT-REQ-001` | Single proven MIT engine (`uPlot 1.6.32`); exports `LineChart`, `BarChart`, `AreaChart`, `ScatterChart`, `Heatmap`, `Sparkline` | **passed** | Fresh isolated consumer (`tools/verify-consumer.mjs`) installed `gui3-charts-0.1.0-alpha.1.tgz` offline with `--strict-peer-deps`, verified root + subpath exports, SSR across all 6 surfaces, and byte-exact `npm pack` reproducibility (`tools/verify-rebuild.mjs`). |
| `CHT-REQ-002` | Semantic `--gui3-*` token bridge on `.gui3-root`, live `--vscode-*` overrides across 4 palettes & 3 densities, `<= 1` frame (`< 16 ms`) repaint, state survival | **passed** | Synchronous Canvas2D repaint measured `0.0–0.1 ms` (`13.9–16.3 ms` next-rAF commit) across `light`, `dark`, `hc-light`, `hc-dark`, and live `--vscode-*` injection; active zoom `[2400, 6800]`, `scrollOffset 0.380`, brush `[3200, 4600]`, and `hiddenSeriesIds ['vsoc']` survived 100%. |
| `CHT-REQ-003` | Graphical contrast `>= 3:1` (`>= 4.5:1` text) across all 4 palettes + non-color series cues | **passed** | `@gui3/qa` (`0.1.0-alpha.1`) audited 44 rendered color pairs across all 4 palettes: min graphical contrast `3.03:1` (`--gui3-input-border` on One Dark Pro; `--gui3-border` at `1.44:1` avoided for structural marks), series tokens `4.75:1–16.18:1`, min text contrast `5.25:1`. Non-color cues verified: 6 dash patterns, 6 marker shapes, hatched fills, heatmap `· ▪ ◆ ▲` + `∅`. |
| `CHT-REQ-004` | Pan, zoom, brush, crosshair, series visibility, keyboard readout, reduced motion, and window-anchored `Portal` tooltips | **passed** | Keyboard `Home`/Arrows/`Enter`/`+`/`-`/`0` announced series, stable `PointId`, and values; `prefers-reduced-motion: reduce` & `--gui3-motion-fast: 0ms` verified (`0s` transitions); secondary `window.open` `AuxiliaryWindow` mounted `<Portal>` tooltip inside `childWindow.document.body` (`0` parent leaks). |
| `CHT-REQ-005` | Parent-owned layout, decoupled stable `SeriesId` & `PointId` host sync (zero N10 imports), `0` vs `null` sparse samples, compact host `Sparkline`, loading/empty/error states | **passed** | Canonical `node.graph.json` SHA-256 verified (`0` N10 imports); `22 px` `Sparkline` fit `32 px` (compact), `36 px` (comfortable), and `45 px` (touch) host cells without overflow; `0.00 ps` vs `Missing sample` (`null`) verified; `Skeleton` loading, empty, and `Retry` error recovery verified. |
| `CHT-REQ-006` | Interactive offline Atlas decision tree (6 reviewer questions -> runnable copy-code) + `./registry/charts.registry.json` | **passed** | `GUI3-N11-Charts-Atlas-0.1.0-alpha.1.html` (`439,242` bytes, `0` external URLs) verified across *trend*, *category comparison*, *accumulated magnitude*, *correlation*, *matrix intensity*, and *inline trend* with runnable TSX snippets. |
| `M6 · perf-50k-work` | 50,000-point pan, zoom, and crosshair per-frame active execution `< 16 ms` at `60 fps` cadence | **passed** | Over 50,000 points (90 frames each in Chromium 156): Pan active work `0.16 ms` mean / `0.20 ms` p95 / `0.80 ms` max (`60.0 fps`); Wheel zoom `0.33 ms` mean / `0.50 ms` p95 / `2.50 ms` max (`60.0 fps`); Crosshair + tooltip `0.13 ms` mean / `0.20 ms` p95 / `1.00 ms` max (`60.0 fps`). *(Note: headless 60 Hz software vsync schedules `requestAnimationFrame` callbacks ~`16.67 ms` apart; physical >60 Hz target-hardware vsync remains separate.)* |
| `M6 · theme-repaint` | Theme repaint within 1 frame (`< 16 ms`) preserving active brush, zoom, scroll, and series visibility | **passed** | Synchronous theme mutation + `uPlot.redraw()` completed in `0.0–0.1 ms` across all 4 palettes + `--vscode-*` overrides while preserving active brush, zoom, scroll offset, and hidden series. |
| `M6 · contrast-cues` | Graphical contrast `>= 3:1`, text `>= 4.5:1`, non-color cues, `forced-colors: active`, `prefers-reduced-motion: reduce` | **passed** | 44/44 `@gui3/qa` contrast checks passed; CDP `forced-colors: active` and `prefers-reduced-motion: reduce` verified. |
| `M6 · a11y-chromium` | Chromium accessibility & keyboard data readout across 4 palettes × 3 densities | **passed** | 12/12 theme × density profiles passed `@gui3/qa` `auditAccessibilitySnapshot` (`54` interactive nodes per profile, `0` violations) and Chromium CDP `Accessibility.getFullAXTree`. |
| `M6 · a11y-firefox` | Firefox accessibility & cross-engine rendering verification | **untested** | Firefox is not installed in this offline VM environment. Use `node qa/playwright-cross-browser.mjs` in CI with Playwright Firefox installed. |
| `M6 · visual-baseline` | Comparison against a previously approved N11 visual baseline | **untested** | First N11 alpha.1 candidate; 6 Chromium 156 reference captures stored in `evidence/screenshots/` for baseline sign-off. |
| `M6 · native-host` | Native Code-OSS Electron primary + `AuxiliaryWindow` host & live N10 `@gui3/table` integration | **untested** | Browser `window.open` `AuxiliaryWindow` and stable-ID compact host table passed; native Code-OSS (`N15`/`N16`) and live joint N10+N11 review remain separate. |

## 4. 50,000-Point Telemetry & Theme Repaint Measurements (Chromium 156)

### 4.1 50,000-Point Pan, Wheel Zoom & Crosshair (90 Consecutive Frames Each)

| Operation (50,000 pts, 3 rails) | Frames | Active Work Mean | Active Work p95 | Active Work Max | 60 Hz rAF Mean | Sustainable FPS | Result |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Continuous Pan (`Alt+drag`) | 90 | `0.16 ms` | `0.20 ms` | `0.80 ms` | `16.67 ms` (`60.0 fps`) | `> 240 fps` | **passed** |
| Continuous Wheel Zoom | 90 | `0.33 ms` | `0.50 ms` | `2.50 ms` | `16.67 ms` (`60.0 fps`) | `> 240 fps` | **passed** |
| Crosshair + `Portal` Tooltip Sweep | 90 | `0.13 ms` | `0.20 ms` | `1.00 ms` | `16.67 ms` (`60.0 fps`) | `> 240 fps` | **passed** |

### 4.2 Live Theme & `--vscode-*` Repaint + State Survival

| Transition | Sync Canvas Repaint | Next-rAF Commit | Canvas Pixels Updated | Zoom `[2400, 6800]` | Brush `[3200, 4600]` | Scroll `0.380` | Hidden `['vsoc']` |
| --- | ---: | ---: | --- | --- | --- | --- | --- |
| `light` → `dark` (One Dark Pro) | `0.00 ms` | `14.70 ms` | Yes | Survived | Survived | Survived | Survived |
| `dark` → `hc-light` | `0.00 ms` | `16.30 ms` | Yes | Survived | Survived | Survived | Survived |
| `hc-light` → `hc-dark` | `0.10 ms` | `13.90 ms` | Yes | Survived | Survived | Survived | Survived |
| `hc-dark` → `light` (GitHub Light) | `0.00 ms` | `15.40 ms` | Yes | Survived | Survived | Survived | Survived |
| Live `--vscode-*` injection | `0.00 ms` | `< 16.0 ms` | Yes | Survived | Survived | Survived | Survived |
