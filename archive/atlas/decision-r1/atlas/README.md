# GUI3 Dev Package Decision Atlas

This source rebuilds the 29 November 2026 Dev chooser. It covers 17 canonical package nodes, 72 runnable scenarios, 18 controls and 39 application references. The package directory exposes exact npm peer ranges separately from node prerequisites in the delivery plan.

N08 Tree, N09 Forms and N10 Table are Dev candidates at 0.1.0-alpha.1. Latest Standard records the approved baseline and its outstanding milestones. Native Code-OSS verification remains open under M5.

## Run the chooser

Open the standalone Dev Atlas HTML in a browser. Use `#package=N10` or `#decision=table-data` for the table candidate. Use `#package=N08`, `#package=N09` or `#decision=form-data` to reach the selected candidate or task. The embedded demos work offline. Links to Drive and standards documents require connectivity.

## Rebuild

In this folder, use a maintained Node.js runtime with npm and run the following commands. npm fetches the locked public dependencies during first installation. The locked private GUI3 archives and all eight standalone demo inputs are included in this kit.

```sh
npm ci --strict-peer-deps
npm run lint
npm run typecheck
npm run build
```

The historical build filename is `GUI3-N06-Scenario-Atlas.html`. It must match SHA-256 `b0cb2273fca2d7e4f9510f5b2dc860d0bc2a28bcc16bb7dfd7b1e7a7c3591ae3`. The same bytes are distributed as `GUI3-Dev-Package-Decision-Atlas-N10-0.1.0-alpha.1.html`. The build also writes the machine-readable `scenario-index.json`.

Install browsers and replay the routing and focus checks with the following commands. The optional CHROMIUM_EXECUTABLE and FIREFOX_EXECUTABLE environment variables accept a compatible local browser path.

```sh
npx playwright install chromium firefox
node qa-dev-alignment.mjs
node qa-engine-route.mjs
```

The embedded N09 Forms Atlas contains the original Chromium evidence. The separate joint replays exercise keyboard focus in both Chromium and Firefox. Select register 0, enter an invalid Divider value, and use the error summary. The released pair retains the draft and last committed value at 280 px. A collapsed Inspector section prevents the released summary action from reaching its field. The review-only correction opens the section and focuses the field. The joint kit includes the published-source comparison, the isolated correction and the locked rebuild. [Joint verification kit](https://drive.google.com/file/d/1cACkjM73FqObcSJLO1UjMso3yy4vEMBK/view?usp=drivesdk) · [N09 candidate](https://drive.google.com/drive/folders/1NxIL-6JueWLKQKeE1IH9e404bVM0ReHY) · [Latest Standard release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit)

## N11 Charts integration

Use the chart decision or N11 directory entry to open the versioned Charts Atlas and the separate N10 alpha.2 chart-detail host. Both run offline. The host uses the delivered ECharts bridge. For the host alone, run `npm ci --offline --ignore-scripts` and `node build.mjs` inside host/, then run the existing Atlas build in the parent directory. The packed charts and table inputs are independent. The evidence in evidence/n11-integration.json records the two-browser offline rehearsal. Re-run with node qa-n11-route.mjs after building the Atlas.
