# N07 Container Atlas

The r5 runtime opens all seven interactive scenarios from its root START-HERE.html. The [small review ZIP](https://drive.google.com/file/d/1gw0AEqlG6mrgJ_8cTwe_S___QmwfjYW0/view?usp=drivesdk) also works from disk. The [editable consumer source ZIP](https://drive.google.com/file/d/1332EqqcnJXXCHECAG8dv8GiPFBa7vwI0/view?usp=drivesdk) supplies the original offline dependencies and both locked examples. Check the downloads against `selected-downloads.sha256`.

| Work item | Editable location |
| --- | --- |
| Public components, registry and tests | `../../packages/gui3-containers/` |
| Two-level Activity Bar, example groups and host adapter | `nested-activity-atlas/src/` |
| Pinned preview, panes, tabs, commands, overlays and windows | `demo/src/` |
| Compact review index | `START-HERE.html` |

The release uses `@gui3/containers@0.1.0-alpha.5` for standalone workbenches and alpha.3 with Charts, Tree, Table and Forms. The [full design catalog](../../packages/gui3-containers/gui3-ui-container-atlas/) is versioned separately.

## Rebuild a review page

For the simplest offline rebuild, extract the complete source ZIP and run its README commands. To edit the checkout, copy the source ZIP's `vendor/` into this directory and its `lint-toolchain/vendor/` into the corresponding local lint folder. Run the following commands from this directory.

```sh
npm --prefix nested-activity-atlas ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix nested-activity-atlas run typecheck
npm --prefix nested-activity-atlas run build
npm --prefix demo ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix demo run typecheck
npm --prefix demo run build
node refresh-atlas.mjs
```

Open `START-HERE.html` after building. The source ZIP restores the editable package under `source/gui3-containers/`. The Git checkout puts the same implementation under `packages/gui3-containers/`. A previous standalone package remains available in the prior Git tag. The original browser QA fixture in `qa/` also requires the optional Playwright Core and axe tarballs from the [N07 Dev kit](https://drive.google.com/file/d/1LqrSqtcXgySPfS-udVPznYWQLpGWn0uo/view).
