# N08 Tree Dev verification

The packed N08 candidate exposes Tree and its five model helpers. The source passes GUI3 lint, strict TypeScript and seven model tests. A packed React consumer verifies the exported component, CSS, registry, graph and server render. A second npm pack from the source produced the distributed tarball byte-for-byte.

## Standards and integration

The source manifest matches the canonical N08 manifest byte-for-byte. Its N05, N06 and N07 edges are exercised by the packed Atlas. The browser replay uses N13 alpha.1.
Independent, clean consumers verified React and React DOM 18.2.0 and 19.2.0. Both installed with strict peer dependencies, verified the tarball integrity, rendered with server React and exercised selection across collapse and restore in Chromium. See `react-consumer-versions.json`.

The browser host-override and accessibility-tree replay verified the active and inactive selection colors, keyboard focus ring, a forced-colors marker, and selection of register ID 0 at tree level 3. Run `node qa/verify-host-tokens-and-accessibility.mjs` after installing the QA dependencies and Chromium. Recorded results are in `host-token-and-ax.json`.

For interaction workflows, all four standalone themes, density, scrolling measurements and visual comparisons, see [BROWSER-REVIEW.md](BROWSER-REVIEW.md) and [the full machine report](replay/browser-report.json). The eight browser-specific images in `candidate-baselines/` are developer references for reproducible replay.

## M5 status

Development can proceed against this package. M5 remains open for sustained 60 fps on the target hardware, real Code-OSS primary and auxiliary windows, native assistive-technology and compact target-size review, approved visuals, and integration with the actual N09 Forms package. The N08 sample inspector demonstrates the stable-ID wire contract for that integration.
