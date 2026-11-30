# Primitives Atlas 0.1.0-alpha.2

Open demo.html to use the offline Signal Inspector. The three guided examples operate the public primitives for combobox selection, split commands and nested overlays. Try different densities, themes and fixture states using the host settings.

The Atlas imports the exact released @gui3/primitives npm archive. Its SHA-256 is 2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428. The same hash appears in the Atlas under Package build identity. Its original React Signal Inspector source is included in the alpha.2 developer kit. This edition adds package-specific guidance, focus shortcuts, identity and tests.

From this directory, run the following commands with Node 24.22.3 and npm 11.19.1.

```sh
npm ci --offline --strict-peer-deps --ignore-scripts
npm run typecheck
npm run build
```

The lockfile resolves the 13 build and test packages from vendor/. The build produces demo.html. To run the recorded UI suite, supply installed Playwright-compatible Chromium and Firefox. Set CHROMIUM_EXECUTABLE or FIREFOX_EXECUTABLE for a custom browser path. By default npm test runs both engines.

```sh
npm test
```

The browser report is in evidence/dedicated-atlas-browser-tests.txt. Known package caveats include disabled text contrast in the light and dark themes, native Code-OSS behavior, OS input methods and manual assistive-technology review.
