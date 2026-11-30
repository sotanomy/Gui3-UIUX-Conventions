# Where to edit and replay a package

Open the repository root in your editor. Edit the control, model or public API in its package directory. The companion project listed below holds the example consumer or test harness used with that version.

| Package | Editable implementation | Companion source |
| --- | --- | --- |
| Primitives | `packages/gui3-primitives/src` | `development/gui3-primitives/atlas` and `lab`. The dedicated package demo is in `packages/gui3-primitives/demo-atlas`. |
| Containers | `packages/gui3-containers/src` | `development/gui3-containers/demo` and `qa`. The separately versioned UI Container reference is in `packages/gui3-containers/gui3-ui-container-atlas`. |
| Tree | `packages/gui3-tree/src` | `development/gui3-tree/atlas` and `qa`. |
| Forms | `packages/gui3-forms/src` | `development/gui3-forms/consumer` and `offline-consumer`. The dedicated scenario demo is in `packages/gui3-forms/demo-atlas`. |
| Table | `packages/gui3-table/src` | The package owns `atlas` and `qa`. Its independent design reference lives in `gui3-table-atlas`. |
| QA | `packages/gui3-qa/src` | `development/gui3-qa/consumer` and `atlas`. |
| Atlas Framework | `packages/gui3-atlas-framework/src` | The package owns `demo` and `casebook`. Additional checks live in `development/gui3-atlas-framework/qa`. |
| ECharts offline bridge | `packages/gui3-echarts-offline-bridge/index.js` | `development/gui3-echarts-offline-bridge/consumer-candidate` and `host-consumer-5.6.1`. Independent QA is in the sibling `gui3-echarts-offline-bridge-independent-replay` directory. |
| Containers compatibility | `compatibility/gui3-containers-0.1.0-alpha.3/src` | `development/gui3-containers-compatibility`. Shared Table, Tree, Forms and Charts hosts use this version. |

Historical kit fixtures can embed older controls or a decision chooser, including `development/gui3-primitives/source/gui3-containers` and `development/gui3-containers-compatibility/decision-atlas-update`. Change current components in the paths above and edit the accepted shared chooser in `atlas/decision-r1`.

## Run a locked package check

Each original kit retains the dependency layout it used for release qualification. For example, Table's lockfile refers to local tarballs in `vendor/`. Prepare that layout in a disposable directory from your current Git checkout and the [archived r3 distribution](https://drive.google.com/file/d/1HRxXQIJPAFp8lsV5AOYni2URc5-m1erI/view), or use the individual developer kit. The r4 runtime is curated for consumers. Run each line from the repository root or the directory selected by the preceding command.

    python tools/gui3-dev-kits/prepare.py table --r3 "../GUI3-Latest-Working-Dev-Release-2026-11-30-r3.zip" --out "../table-replay"
    cd ../table-replay/gui3-table
    npm ci --offline --ignore-scripts
    npm run check

The preparation command requires Python 3.9 or newer. The kit's package manifest specifies the Node engine. On a Windows installation that uses the Python launcher, `py -3` can replace `python`. Choose a fresh output path for each replay. Changes belong in the checkout. The helper applies edited, new and deleted source files when preparing each output. Git's ignores apply to new files. An extracted source tree without Git uses the files present under the mapped directories.

The original r3 kit supplies its vendored archives and generated artifacts. Source-only checkouts can therefore have unresolved local package paths in an IDE until the kit is prepared and its own dependencies installed. Dedicated package demos have their own build instructions under `demo-atlas`; the historical Table and Container design references have their own project instructions.

## Browser replay on another machine

The bridge's original Selenium producer script expects a specific Chromium executable, ChromeDriver, N13 audit collector, and prior 5.6.0 host fixture from the producer's machine. Its original shell script also assumes Bash. The prepared Node consumer subprojects expose their own test and build scripts. Run those directly with npm on Windows. The independent browser replay needs Playwright, Puppeteer and a Firefox binary. Record a fresh browser result only after providing those dependencies and exercising the selected fixture.

Project-specific kit IDs and direct developer ZIP sources are listed in [the kit helper guide](../tools/gui3-dev-kits/README.md).
