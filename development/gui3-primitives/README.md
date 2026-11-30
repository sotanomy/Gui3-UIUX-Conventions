# GUI3 N06 Primitives · 0.1.0-alpha.2

The N06 developer candidate implements the 18 Wave 2 controls. Use the standard to choose a control, the offline fixture to try its behavior, and the packages to integrate it into a GUI3 surface.

| Start here | What you can do |
| --- | --- |
| [Package decision tree](atlas/GUI3-N06-Scenario-Atlas.html#decisions) | Choose a package by task, select a control, and follow a live scenario or the owner’s acceptance criteria. Cross-package scenarios combine multiple checks into a review journey. |
| [Integrated capture table](alignment/GUI3-Capture-Review.html) | Filter to Clock, check CAP-01 and toggle touch density from the N07 frame. Selection and the filter survive the change. The fixture uses the actual Table Atlas recipe, N06 controls, N05 icons and N03 tokens. |
| [Package directory](atlas/GUI3-N06-Scenario-Atlas.html#packages) | Inspect all 17 node owners, declared dependencies, actual npm peers, versions, release status and source links. |
| [Interactive Scenario Atlas](atlas/GUI3-N06-Scenario-Atlas.html) | Review 72 live scenarios across all 18 controls, follow 39 application references into runnable examples, record issues and export review notes. |
| [Control standard and application atlas](guide/GUI3-N06-Control-Standard.html) | Browse the contract, implementation matrix, N13 checks and 39 linked application references. |
| [Offline Signal Inspector](lab/demo.html) | Select a signal, type in the picker and press Escape. Compare pinning, read-only input, pending state, nested settings, theme and density in different pane widths. The signal records and activity log are local fixtures. |
| [N07 integration preview](n07-review/dist/GUI3-N07-Signal-Inspector-0.1.0-alpha.2.html) | Use the existing resizable split pane and responsive toolbar with the new packed N06 build. |
| [Verification](evidence/verification.md) | Read the scope, browser versions, regression results, contrast measurements and remaining M3 work. |
| [Control standard source](docs/control-standard.md) and [reference atlas source](docs/application-reference.md) | Review or revise the guidance in Markdown. The canonical copies used in the N06 npm archive live under source/gui3-primitives/docs. |
| [Control registry](source/gui3-primitives/registry/primitives.registry.json) | Look up role, keyboard model, owner, command boundary, and public import for every component. |

See [Atlas review instructions](atlas/README.md) and the [Atlas verification report](atlas/evidence/verification.md) for the scenario catalog, browser coverage and reproduction steps.

## Install

From the extracted kit, a React host can install the private packages by file path. Keep its existing compatible React and React DOM versions. This example uses the versions exercised in the included consumers.

```sh
npm install ./packages/gui3-tokens-0.4.0.tgz ./packages/gui3-ux-core-0.1.0.tgz ./packages/gui3-primitives-0.1.0-alpha.2.tgz react@19.2.0 react-dom@19.2.0
```

To also consume the existing N07 controls, include `./packages/gui3-containers-0.1.0-alpha.2.tgz` in that command. Its runtime and declarations match alpha.1. Its peer declaration accepts the old and new N06 versions. Standard npm resolution works with the two packages, without force flags.

Import `@gui3/tokens/tokens.css` and `@gui3/primitives/styles.css` once per owner document. Give the feature a `.gui3-root` and let the host choose its theme, density and available geometry. The public contracts support root and per-control imports.

## Rebuild and verify

The checked environment used Node 24.22.3 and npm 11.19.1. The source and consumer directories have separate builds. The HTML previews open directly from disk with networking disabled. Installing build dependencies and the matching browser binaries requires a populated cache or a registry connection.

```sh
npm ci
npm --prefix alignment ci --strict-peer-deps
node tools/check-alignment.mjs
npm run verify:source
npm run verify:rebuild

cd lab
npm ci
npm run typecheck
npm run build
npx playwright install chromium firefox
npm test

cd ../n07-review
npm ci
npm run typecheck
npm run build
npm test
npm run test:imports
npm run test:matrix
```

The matrix check records hashes and rendered disabled-text contrast in `n07-review/evidence/matrix.json`. To compare a later build with the bundled candidate baseline, use `npm run test:matrix -- --baseline ../evidence/matrix-baseline.json` with the recorded Chromium revision, fonts and operating environment. Set `CHROMIUM_EXECUTABLE` to use an existing matching Chromium binary. For a focused browser session, set `BROWSERS=chromium` or `BROWSERS=firefox`.

For the complete consumer and decision tests, run `npm ci` and `npm run check` in `atlas/` with Playwright Chromium and Firefox available. The [package alignment verification](docs/package-alignment-verification.md) covers exact artifacts and installation evidence.

The two source packages live in `source/`, and their compiled installable archives live in `packages/`. Their root package lock pins the development toolchain for the byte comparison. The foundation tarballs are the previously released N03, N04 and N05 versions. `SHA256SUMS.txt` covers the kit contents.

To regenerate the offline handbook after editing the canonical Markdown, install Python 3.10+, lxml and Pandoc 3. From the kit root run `python guide/build-guide.py --package-root source/gui3-primitives --scenario-index atlas/scenario-index.json`. The generated handbook needs no runtime dependencies to read or search offline.
