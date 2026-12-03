# Build and check a package

Run these examples from the repository root after checking prerequisites with `npm run doctor` (Node.js 22.13+, npm 10+, Git 2.31+ and Python 3.9+). Root commands discover Python automatically via `py -3`, `python` or `python3`; direct Python examples below use `python` (`py -3` on Windows or `python3` on macOS/Linux if needed).

## Tokens

Edit the DTCG inputs in `packages/gui3-tokens/tokens/`, then regenerate the CSS, ESM, declarations and registry, run the contract tests, and verify an offline tarball install in a temporary consumer. This package builds and packs without a dependency install.

```sh
npm --prefix packages/gui3-tokens run build
npm --prefix packages/gui3-tokens run check
npm --prefix packages/gui3-tokens run check:pack
```

The 0.4.0 build produced 100 tokens and four outputs. All 18 tests and the offline packed-consumer check passed, including public name compatibility, export subpaths, host color fallbacks, theme contrast, density geometry and `npm pack --json` report validation. `scripts/check-pack.mjs` accepts both the npm 10–11 single-element array and the npm 12+ package-keyed object (`{"@gui3/tokens": ...}`), rejects empty, ambiguous or mismatched reports, installs the expected `gui3-tokens-0.4.0.tgz` archive offline, and verifies all 100 roles and public subpaths. Across npm 10–12, `npm pack ./packages/gui3-tokens --offline --ignore-scripts` produces a byte-identical tarball from the same `packages/gui3-tokens` tree when checkout file permissions match (`0644` files under `umask 022`; restrictive checkouts such as `0600` under `umask 077` preserve identical member contents while recording different tar entry modes and archive SHA-256 digests).

## Containers

The [N07 setup guide](../development/gui3-containers/) locates the editable two-level Activity Bar and capture workbench, the matching offline dependencies and the seven-scenario review. The selected standalone implementation is alpha.5. Shared consumers use alpha.3.

## Table

Edit `packages/gui3-table/src/`. Its lock resolves the entire dependency tree through local `vendor/*.tgz` archives. The 0.1.0-alpha.2 kit pins Containers alpha.3 and includes the TypeScript, lint and TanStack versions used to build the grid.

For a fresh checkout, put the [archived r3 distribution with the original Dev kits](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip) beside the repository under the filename below. The r4 consumer release contains selected working files. To use a kit directly, see [the Dev kit guide](../tools/gui3-dev-kits/README.md). Run the first two commands once. They prepare the verified kit outside Git and copy its dependencies into the editable package. Choose a new destination if you already have a prepared kit. If the correct vendor directory is already present, start at `npm ci`.

```sh
python tools/gui3-dev-kits/prepare.py table --r3 "../GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip" --out ../gui3-table-r3-kit
python -c "import shutil; shutil.copytree('../gui3-table-r3-kit/gui3-table/vendor', 'packages/gui3-table/vendor')"
npm --prefix packages/gui3-table ci --offline --ignore-scripts --no-audit --no-fund
npm --prefix packages/gui3-table run check
npm --prefix packages/gui3-table run build:atlas
npm pack ./packages/gui3-table --ignore-scripts --pack-destination ../gui3-table-r3-kit
```

A clean test copied only the dependency archives, installed 210 packages with an empty npm cache, then compiled the tracked source and generated the registry. It verified eight decision recipes, linted 29 files with zero findings, and passed all 11 tests. The resulting baseline tarball matched r3 byte for byte. Its SHA-256 was `cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7`. The independently rebuilt offline demo also matched the original 495,667-byte HTML. Open `packages/gui3-table/artifacts/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html` to review it. Source edits are expected to produce different checksums. The desktop-host and browser acceptance records are separate from this source check.

## Charts

The release contains two different development targets. The 0.1.0 component package uses `packages/gui3-charts/src/`. The historical demonstration in `packages/gui3-charts/atlas/` declares Charts alpha.1 and verification bridge 5.6.0.

In a bundle clone, restore the exact verification dependencies from the baseline Git objects. For an extracted repository ZIP, replace `--from-git` with `--archive "../GUI3-UIUX-Conventions-Source-2026-11-30-r3.zip"`. That file is the original r3 source handoff.

```sh
python tools/repository/restore-release-assets.py --repo . --from-git --prefix packages/gui3-charts
node packages/gui3-charts/scripts/check-manifest.mjs
node packages/gui3-charts/tools/verify-consumer.mjs
npm --prefix packages/gui3-charts/atlas install --offline --strict-peer-deps --ignore-scripts --package-lock=false --no-audit --no-fund
```

The stable package passed the manifest and fresh packed-consumer checks. All four unit cases passed against the published compiled module. The independent Atlas installed its nine local dependencies with strict peer checking. Its published lock contains only the root entry. The developer kit supplies the release-specific tarballs and their identities. [Charts replay notes](../packages/gui3-charts/SOURCE-REPLAY.md)

### What a Charts source change needs

| Target | Rebuild finding | Next candidate work |
| --- | --- | --- |
| Tooltip rows | TypeScript 5.9.3 reports TS2345 and TS2677 at the nullable map and filter in `CartesianChart.tsx`. | Declare the map result as `ChartTooltipRow \| null` so the existing filter narrows it correctly. |
| Bar category labels | TS2345 in `echarts-options.ts` flags the string return inside a numeric typed-array map. A `Float64Array` converts mapped values back to numbers. | Copy explicit categories as supplied. For the fallback axis use `Array.from(x, String)` and test ordinary and typed numeric inputs, including zero. |
| Historical Atlas | The original build script resolves Babel core, the React and TypeScript Babel presets, and webpack outside its manifest. The supplied kit omits that build toolchain. | Give a new Atlas version its own locked build tools, decide which Charts and bridge versions it demonstrates, then build and run its offline browser checks on that exact combination. |

A disposable source experiment with the two TypeScript changes compiled successfully using the declared compiler and React types, passed all four Charts unit cases, and produced the expected labels for ordinary arrays, typed arrays and explicit categories. This evidence applies to a proposed future candidate. The r3 source retains the published implementation.
