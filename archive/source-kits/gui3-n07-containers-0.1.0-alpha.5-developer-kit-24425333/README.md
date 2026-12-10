# GUI3 N07 Containers 0.1.0-alpha.5

## Review the nested Activity Bar

Open `GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html` in a desktop browser. Its package identity is `@gui3/containers@0.1.0-alpha.5`. The standalone page runs from disk. Select a group on the vertical rail, choose a child from its horizontal row, and switch groups and back to check how the sidebar restores its context. Open the row’s chooser, change a pin and press Escape to check focus return. Resize the sidebar and check overflow.

`design/nested-activity-bar-allocation.html` contains the parent-first allocation wireframe for design review. The evidence directory contains the independent browser observations, replay fixture and open gates.

## Find the editable files

| Work item | Location |
| --- | --- |
| Package implementation, CSS, public exports, tests, registry and consumer API | `source/gui3-containers/` |
| Example workbench, icons, styles, screen content and scenario data | `demo/src/` |
| Standalone rail and a host-owned primary sidebar | `demo/src/NestedActivityRecipe.tsx`, `demo/src/HostOwnedActivitySidebar.tsx` |
| Standalone HTML build and its packed consumer | `demo/build.mjs`, `demo/package.json`, `demo/package-lock.json` |
| Exact candidate installer and locked offline dependencies | `vendor/` |
| Scoped lint installation | `lint-toolchain/` |
| Geometry and layout review | `design/` |

The package owns navigation and container geometry. The consuming feature owns the groups, children and domain content. Preserve the public key for each group and child when changing a display label. Consult the package README and the editable Atlas when adding a workspace destination.

## Local Git checkout

For a side-by-side review in the r4.1 repository, extract the kit into `development/gui3-containers/candidates/0.1.0-alpha.5/` and run the commands below from that directory. The release catalog continues to point to its selected standalone and shared-host versions.

## Reproduce the delivery offline

Use Node.js 22.13 or newer in the 22.x series, or Node.js 24+, with npm. The build was verified on Linux with Node.js 24.22.3 and npm 11.19.1. These commands use local tarballs and strict peer resolution. Extract the ZIP to a writable folder and open a shell in that folder.

```sh
npm ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix lint-toolchain ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
cd source/gui3-containers
npm test
node ../../lint-toolchain/node_modules/@gui3/lint/bin/gui3-lint.mjs --max-warnings 0 src
npm pack --pack-destination ../../vendor
cd ../..
cd demo
npm ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm run typecheck
npm run build
```

The demo imports the installed package’s public exports. The committed lock binds its consumer to the included tarball. If you edit package code, assign a new development version and repack it. Update the corresponding consumer dependency and regenerate its lock before testing the new revision.

## Replay the Atlas

The browser checks use Playwright Core 1.58.2 and axe-core 4.11.0. Supply a compatible Chromium executable via `N07_CHROMIUM` and a Playwright-compatible Firefox executable via `N07_FIREFOX`, or use those browsers from your installed Playwright cache. From the kit root, run:

```sh
npm --prefix qa ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
node qa/verify-activity-atlas.cjs GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html
```

Read the results in `qa/results/`. The independent reviewer’s verdict, machine-readable results and portable replay are in `evidence/`.

## Compatibility and provenance

This candidate adds the two-level Activity Bar for standalone Dev use. Earlier standalone container scenarios are in the alpha.4 sibling folder. The shared Charts, Tree, Table and Forms host uses its selected alpha.3 compatibility version.

The baseline editable N07 source was taken from the r4.1 repository, with the alpha.4 developer kit’s locked offline toolchain. The alpha.4 kit SHA-256 is `eb53abbb1c42013dbf95ea6fb3f42edc0606d043aac48bf7a1e1d9ca5e9c8bfa`. Third-party dependencies retain their notices in their npm tarballs. The standalone demo includes applicable third-party notices. `SHA256SUMS.txt` records the original files in this kit.
