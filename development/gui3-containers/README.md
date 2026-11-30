# GUI3 Containers 0.1.0-alpha.4

Open GUI3-N07-Container-Atlas-0.1.0-alpha.4.html locally to use the Container Atlas. Its download button opens the npm archive beside the HTML. The demo and QA fixture both consume the exact archive in vendor/. The component source is in source/gui3-containers/.

## Rebuild the source

The verified environment used Node 24.22.3 and npm 11.19.1. The archive declares Node 20 or newer. Dependencies and matching lockfiles are included. From the kit root run the following commands.

```sh
npm ci --offline --strict-peer-deps --ignore-scripts
npm --prefix lint-toolchain ci --offline --strict-peer-deps --ignore-scripts
cd source/gui3-containers
npm test
node ../../lint-toolchain/node_modules/@gui3/lint/bin/gui3-lint.mjs --max-warnings 0 src
npm pack --pack-destination ../../vendor
```

## Rebuild the offline demo

From the kit root run the following commands. The generated page is demo/dist/n07-container-atlas.html. Keep the matching npm archive beside the HTML when distributing it.

```sh
cd demo
npm ci --offline --strict-peer-deps --ignore-scripts
npm run typecheck
npm run build
```

## Replay browser checks

The kit includes Playwright Core 1.58.2 and axe-core 4.11.0. Provide locally installed Playwright-compatible browser binaries. From the kit root execute the following commands.

```sh
cd qa
npm ci --offline --strict-peer-deps --ignore-scripts
npm run typecheck
npm run build
node verify.mjs
node verify-atlas.mjs ../demo/dist/n07-container-atlas.html
```

Both commands accept the BROWSERS environment variable with one engine name or the comma-separated list chromium,firefox. CHROMIUM_EXECUTABLE sets a custom Chromium executable path. Firefox uses Playwright's configured browser installation.

For the independent pinned-preview replay, set GUI3_PLAYWRIGHT_MODULE to playwright-core, GUI3_BROWSER to chromium or firefox, and optionally GUI3_CHROMIUM_PATH to the Chromium executable. Run the following command from qa/.

```sh
node replay-pinned-preview.cjs ../demo/dist/n07-container-atlas.html replay-result.json
```

The evidence/ and qa/evidence/ directories contain the recorded results. See the versioned verification report in evidence/ for the scope and outstanding qualification.
