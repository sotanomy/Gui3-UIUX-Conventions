# Build from the locked developer kits

Edit the installable packages under `packages/`. The pinned Containers alpha.3 compatibility source lives under `compatibility/`. The `development/` folders hold companion demos, consumers and test harnesses. These sources come from independently versioned packages, each with its own dependencies and scripts.

To exercise your edits with the original dependency layout, run Python 3.9 or later from the repository root. Supply the [archived r3 development distribution](https://drive.google.com/file/d/1HRxXQIJPAFp8lsV5AOYni2URc5-m1erI/view) or the exact Dev kit from `kits.json`. The r4 runtime is the consumer download and omits raw development kits.

    python tools/gui3-dev-kits/prepare.py table --r3 path/to/GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip --out ../table-replay
    cd ../table-replay/gui3-table
    npm ci --offline --ignore-scripts
    npm run check

The helper verifies the embedded developer kit's SHA-256, unpacks its exact dependencies, and overlays your working source into a new directory. This restores the original relative paths for local npm dependencies, tests, generated outputs and developer-kit build scripts. Follow the selected kit's README for supported commands, toolchain and network requirements. Run the helper again with a fresh output location after changing the source.

The supported identifiers are `primitives`, `containers`, `tree`, `forms`, `table`, `qa`, `atlas-framework`, `echarts-offline-bridge`, `bridge-replay` and `containers-compat`. The r3 archive includes the Containers alpha.3 installable tarball. For the separate alpha.3 source harness, supply the upstream developer kit directly.

    python tools/gui3-dev-kits/prepare.py containers-compat --archive path/to/GUI3-N07-Containers-0.1.0-alpha.3.zip --out ../containers-compat-replay

Each entry in `kits.json` has the upstream developer kit URL, digest and path mapping. You can use `--archive` with any selected kit.
