# Release verification · N04 and N05 0.1.0

The package checks ran on Linux x64 with Node 24.22.3. The installation check creates a fresh npm project, installs the four tarballs under `artifacts/` plus the two React peers, and runs the public entries from that project.

| Verification | Result | Evidence |
| --- | --- | --- |
| Package and graph identity | Original N00 strict validator passed. All 17 source manifests agree with the graph. Both delivered manifests, package identities, registry paths and dependency wave ordering passed. | `graph-parity.txt`, `integration/check-graph.mjs` |
| N04 lint rules | 16 tests passed. A 48-file offline acceptance matrix exercises the 12 downstream node identities. Valid pairs pass and invalid pairs produce the expected located errors. Registry fixtures cover unknown and deprecated entries. | `lint-tests.txt`, `gui3-lint/test/` |
| N04 cold timing | The final 24-file fixture ran in 1,948, 1,323, 1,006 ms across three new processes. The 1,323 ms median met the 2,000 ms budget. | `lint-cold-benchmark.json` |
| Lint on actual consumer code | N05 source (18 files) and reviewer source (4 files) produced zero errors and warnings. | `lint-core.json`, `lint-reviewer.json` |
| N05 package | 9 unit tests passed. Strict TypeScript usage tests, the icon data integrity checks and the export-to-registry contract passed. | `ux-core-tests.txt` |
| N05 browser mechanics | Chromium 158.0.8127.0, Firefox 146.0.1 and WebKit 26.0 passed the component/DOM suite. It checks event ownership, cached hover geometry, native modal behavior, nested focus and real popup portals. | `ux-core-browser-tests.txt` |
| Extracted browser reviewer | Seven workflows passed per browser, 21 executions in total. The suite exercises four themes, three densities and layouts down to 320 CSS px. Every case rejects runtime HTTP(S) requests. | `reviewer/QA.md`, `reviewer/scripts/reviewer.e2e.mjs` |
| Host with a second window | The packed DOM export passed 4 scenario groups each in Electron 45.5.0, Firefox 144.0.2 and WebKit 26.0. Tests cover top-layer focus, one Escape per layer, live child-document tokens and restoration without scrolling. | `packed-hosts.txt`, `host-qa/` |
| Accessible names, semantics and contrast | axe-core 4.11.1 reported zero violations across seven states in each of Chromium and Firefox. The nested native confirmation left its color-contrast rule for review. A separate calculation over its five visible text elements returned at least 15.79:1 in the tested light theme. | `accessibility-chromium.json`, `accessibility-firefox.json` |
| Installed application | Both tarballs installed together. Server rendering, React/DOM entry points, the federated registry and installed N01/N03 registry resolution worked. A valid TSX/CSS pair passed. The invalid pair produced five located errors and exit 1. | `clean-install.txt` |

## Runtime footprint

These sizes measure minified ESM produced by esbuild 0.28.2 followed by gzip, with React and React DOM supplied by the host. Each row is an independent import. The optional path table carries all 1,228 glyphs the atlas classifies as commercial-OSS. The normal eight-command adapter loads its own paths.

| Consumer import | Minified bytes | Gzip bytes |
| --- | ---: | ---: |
| `BasePressable` | 476 | 303 |
| `Icon` | 3,724 | 1,823 |
| All `@gui3/ux-core/dom` mechanics | 8,215 | 3,348 |
| Opt-in `CommercialIcon` | 597,546 | 235,214 |

## Reproduce

From the bundle root run `node integration/check-graph.mjs`. In each package directory, run `npm ci` then `npm run check`. In N04, use `npm run bench` for the cold-process timing fixture. The N05 and reviewer READMEs give the browser installation and test commands. In `integration/`, run `npm ci` and `npm run check:install`. Use `npx playwright install chromium` then `npm run check:accessibility` for the default automated accessibility scan. Run `node integration/measure-core.mjs` after installing the reviewer's development dependencies. The combined archive includes per-file SHA-256 digests.

## Gate status

The evidence supports developing downstream consumers on these tarballs. The M1 plan calls for published N02 1.x packages; the supplied N02 development input is the verified 6.5.1 atlas. M2 also depends on the program's icon publication. M3 includes N06 primitives and the N15 bridge, which have their own delivery scopes. Windows Code-OSS integration, physical device input and assistive-technology sessions still require verification in the target environment.
