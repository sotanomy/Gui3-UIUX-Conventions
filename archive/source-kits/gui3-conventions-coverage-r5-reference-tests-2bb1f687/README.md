# GUI3 conventions coverage • r5 reference tests

Run the existing convention tests against the published GUI3 baseline. This kit has 56 named Node tests across seven suites. It also has seven distinct Container Atlas user journeys, each runnable in Chromium and Firefox, plus an axe scan at 320 and 1200 CSS pixels in each engine. A local pass applies to the named cases, the pinned assets and the tested browser versions.

## Start here

Use Node.js 24, Python 3 and Git on PATH. Extract the entire ZIP. Open a terminal in the directory containing this README. These commands work in PowerShell, Command Prompt and a POSIX shell. The recorded runs used Linux.

```sh
node verify-files.mjs
node run-tests.mjs
node run-tests.mjs --list
node run-tests.mjs tree
```

The Node tests use the shipped files and require no npm installation. The release verifier creates disposable miniature releases for its positive and fault cases. The QA suite uses fixtures for geometry, token, accessibility and Code-OSS bridge assertions. Its simulated bridge does not exercise a native desktop.

## Test real browser behavior

```sh
npm ci --prefix browser --offline --ignore-scripts --no-audit --no-fund
npm --prefix browser run browsers
node run-browser.mjs
```

The first command uses the two included npm archives. The second provisions the browser engines once and needs network access or an existing Playwright browser cache. The final command uses offline browser contexts. Node and browser tests can run independently. On a managed desktop, an existing Chromium executable may be supplied in CHROMIUM_EXECUTABLE. Set PLAYWRIGHT_BROWSERS_PATH if the browser store lives outside the default cache. Provide operating-system browser dependencies before running the suite.

Every full browser replay writes fresh JSON under results/run-*/evidence. You can supply a different results directory as the single argument to run-browser.mjs. The replay fails on a browser crash, a missing journey, a failed observation, an axe violation at either width or a changed target digest that disagrees with the replay. Use verify-files.mjs to authenticate the extracted assets against the kit inventory.

| Suite | Cases | Observations |
|---|---:|---|
| standards | 10 | Frozen geometry and sample-contract faults |
| tokens | 14 | Atlas migration, distribution, token validation and invalid inputs |
| geometry | 2 | Pointer transit around a submenu and invalid corridor geometry |
| qa | 7 | Fixture-level accessibility, geometry and evidence checks |
| tree | 7 | Tree model, selection, expansion and scale |
| sash | 4 | Split-pane pointer cancellation, controlled resizing and persistence |
| release | 12 | Positive release verification and intentionally damaged fixtures |

The six original Workbench Atlas routes cover preview, panes, tabs, commands, layers and companion windows. The seventh replays the published N07.WORKSPACE case on the nested Activity Bar. It verifies restored Search state and keyboard focus after dismissing the chooser. Automated axe scans run on the default Workbench Atlas page.

## Trace the inputs and extend coverage

[cases.json](cases.json) lists the observed upstream test titles and browser routes. [suites.json](suites.json) gives the exact suite files and expected named case counts. [upstream-origins.json](upstream-origins.json) records the source of each copied file. [inputs.json](inputs.json) pins the parent release, Atlas and test dependencies. [files.sha256.json](files.sha256.json) covers every distributed file except itself.

Use the [Latest Standard coverage rule](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2) when a convention or consuming package changes. Map the change to its rule, case, owner and affected packages, supply a positive and deliberate failing example, and retain earlier evidence. The [incremental Dev checker](https://drive.google.com/file/d/1OpPDBNpgjiZw49rSSKEySInU0r66UBSp/view) has 17 further regression tests and its own node replay.mjs. The [Iteration 0013 plan](https://docs.google.com/document/d/1Wez4MROkaiJWai8qQMn67FI66p8q-iYREoLObgzUl68/edit) assigns expansion to all 13 selected package identities and six UI surfaces. The [Dev candidate](https://drive.google.com/drive/folders/15bUrGwzRxEV1-OEUHOKrADDOSIqIp70c) holds development evidence.

Product scope comes from the [release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit). The two standalone HTML files use Containers alpha.5. Existing Charts, Tree, Table and Forms hosts use their recorded alpha.3 compatibility selection. The visual N13 comparison retains its Dev HOLD. The folder's reference suite confers no cross-package or hosted approval.

## Credits

The original GUI3 test sources, harnesses and fixtures come from the r5 repository and selected package archives. Their notice files accompany the code. Unmodified Playwright Core and axe-core package archives carry their upstream licenses. The new root launchers, inventory and JSON reports provide a portable replay. The nested Activity Bar replay follows the existing N07.WORKSPACE scenario.
