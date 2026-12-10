# N07 Container Atlas

`START-HERE.html` opens all seven interactive scenarios for standalone `@gui3/containers@0.1.0` from disk. The earlier `0.1.0-alpha.5` [small review ZIP](https://drive.google.com/file/d/1gw0AEqlG6mrgJ_8cTwe_S___QmwfjYW0/view?usp=drivesdk) (`GUI3-N07-Container-Atlas-0.1.0-alpha.5.zip`) and [editable consumer source ZIP](https://drive.google.com/file/d/1332EqqcnJXXCHECAG8dv8GiPFBa7vwI0/view?usp=drivesdk) (`GUI3-N07-Containers-0.1.0-alpha.5-Source.zip`) supply the offline peer and build tarballs. Check those `0.1.0-alpha.5` Drive downloads against `selected-downloads.sha256`.

| Work item | Editable location |
| --- | --- |
| Public components, registry and tests | `../../packages/gui3-containers/` |
| Two-level Activity Bar, example groups and host adapter | `nested-activity-atlas/src/` |
| Pinned preview, panes, tabs, commands, overlays and windows | `demo/src/` |
| Compact review index | `START-HERE.html` |

Standalone workbenches use `@gui3/containers@0.1.0` (the historical `2026-12-01-r5` edition selected `0.1.0-alpha.5`), and shared workbenches with Charts, Tree, Table and Forms continue to use `@gui3/containers@0.1.0-alpha.3`. The [full design catalog](../../packages/gui3-containers/gui3-ui-container-atlas/) is versioned separately.

## Rebuild the package and review pages offline

Copy `vendor/` (without the older `gui3-containers-0.1.0-alpha.5.tgz`) and `lint-toolchain/vendor/` from `GUI3-N07-Containers-0.1.0-alpha.5-Source.zip` into this directory, pack `@gui3/containers@0.1.0` into `vendor/gui3-containers-0.1.0.tgz`, and build both locked consumers from this directory.

```sh
npm ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix lint-toolchain ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
(
  cd ../../packages/gui3-containers
  NODE_PATH=../../development/gui3-containers/node_modules PATH="../../development/gui3-containers/node_modules/.bin:$PATH" npm test
  node ../../development/gui3-containers/lint-toolchain/node_modules/@gui3/lint/bin/gui3-lint.mjs --max-warnings 0 src
  NODE_PATH=../../development/gui3-containers/node_modules PATH="../../development/gui3-containers/node_modules/.bin:$PATH" npm pack --pack-destination ../../development/gui3-containers/vendor
)
npm --prefix nested-activity-atlas ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix nested-activity-atlas run typecheck
npm --prefix nested-activity-atlas run build
npm --prefix demo ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix demo run typecheck
npm --prefix demo run build
node refresh-atlas.mjs
```

Open `START-HERE.html` after building. A staged source kit places the editable package at `source/gui3-containers/`, while the Git checkout keeps it under `packages/gui3-containers/`. Prior standalone builds remain available in their Git tags. Running the packed browser QA fixtures in `qa/` (`verify.mjs`, `verify-atlas.mjs`, `verify-nested-activity.mjs` and `verify-disclosure.mjs`) also uses `playwright-core-1.58.2.tgz` and `axe-core-4.11.0.tgz` from the `0.1.0-alpha.5` [N07 Dev kit](https://drive.google.com/file/d/1LqrSqtcXgySPfS-udVPznYWQLpGWn0uo/view).
