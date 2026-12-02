# GUI3 script, UI and screenshot handoff

Open OPEN-FIRST.html after extracting the ZIP. It shows five region crops for each rendering profile, both independent runs and one deliberately hidden focus ring. All links and images in the gallery work offline. The recorded reference is standalone N07 alpha.5 on Linux, with Node 24.22.3, Playwright 1.58.2, Chromium 145.0.7632.6 and Firefox 146.0.1.

## What ran

The r5 manifests authenticated 230 named inputs. The published Node suite passed 56 named checks in seven suites. Seven user journeys ran in each of two engines. The four axe scans on the Workbench Atlas at widths 320 and 1200 reported zero violations. The full-suite count measures named checks. See the separate LCOV subset below.

The separate portion-capture replay exercised the primary rail, child navigation, editor tabs, open chooser and exact keyboard opener after Escape. A real keyboard activation establishes keyboard modality for the focus crop. Each crop has the semantic locator, behavior, clip rectangle, source SHA-256, browser version, theme, viewport, DPR and PNG checksum in regions.json. Captures cover three widths (320, 960 and 1440), four themes and two engines. All 120 paired PNGs matched pixel-for-pixel on repeat. The 0% difference limit is for repeatability on this environment. An independent decision about a candidate needs its own accepted reference, budget and exact bytes. The check in evidence/negative-controls hid the focus ring in one profile and exited 1. A missing PNG or unlisted required row exited 2.

## Instrumented JavaScript coverage

The instrumented subset covers three pinned JavaScript modules (tree model, split controller and hover intent). Its 13 tests are part of the 56 named checks. Node LCOV reports 302/413 lines, 139/153 branches, 29/31 functions. Each LCOV file identifies the uncovered lines and branches in that module.

```sh
node runner/measure-script-coverage.mjs ../r5-ref script-coverage-run
```

## Reproduce the reference

Obtain the [pinned r5 reference ZIP](https://drive.google.com/file/d/1N-yl7r9RQpkkS0UQZ5C5CiF7vQ6MBMVo/view). Its SHA-256 is 2bb1f687b3495205bc041f20f4689f7b23026c52a2feed6b6ae70089555666ae. Extract its contents into a sibling directory called r5-ref. In that directory run the first four commands. The second group runs from this evidence kit's root. Use Node 24, two installed compatible Playwright browsers and Python 3.10+ with Pillow. Git on PATH is used by the published Node tests. On Windows, py can replace python. Reproduce and compare both runs on the same OS/browser rendering profile.

```sh
node verify-files.mjs
node run-tests.mjs
npm ci --prefix browser --offline --ignore-scripts --no-audit --no-fund
node run-browser.mjs ../published-browser-results
```

With an existing Playwright cache, use PLAYWRIGHT_BROWSERS_PATH if needed. To provision an empty cache in a connected environment, run npm --prefix browser run browsers from r5-ref. The runtime journeys run offline.

```sh
node runner/capture-regions.mjs ../r5-ref first-run
node runner/capture-regions.mjs ../r5-ref second-run
python runner/compare-regions.py first-run second-run clean-comparison
node runner/capture-regions.mjs ../r5-ref deliberate-regression --focus-fault
python runner/compare-regions.py first-run deliberate-regression fault-comparison
```

Use fresh output directories for new runs. The final command is the deliberate negative control and must exit 1. Each real changed area gets a highlighted PNG. The pair of originals is retained in the two input directories.

## Evidence required for the 0016 edition

Freeze the expected region list and eligible rendering profiles before evaluating the candidate. For each case, record the native command or script command, case ID, fixture, observed exit, positive and negative controls where applicable. For Playwright, record the input path, expected visible outcome, actual observation and focus. Link accessibility output. Capture a contextual workbench image per flow and a locator-based crop for each listed change. Include enough margin around focus rings. Keep visual reference, candidate PNG, diff, masks if used, threshold and reviewer decision on the same profile. File the result per case. Use NEEDS_BASELINE when the candidate lacks a reviewed reference and BLOCKED for unavailable hosts. A functional pass can coexist with a visual failure.

| Journey | Required portions and observations |
| --- | --- |
| VS Code T1, find L17 | Open picker with L17 result, selected result row, activated L17 target in editor or canvas |
| T2, cancel picker | Opener with visible keyboard focus before opening and the same opener with ring after Escape. Record active element. |
| T3, inspect Remote Clients | Selected node and the inspector field for Remote Clients in the same state. Include wide and narrow arrangement. |
| ArtCraft layer editing | Selected row for stable ID 0, visibility affordance, corresponding canvas object and inspector value. Capture prior, toggled and restored states after Undo. |
| Perfetto track inspection | Pinned track header, filtered visible ordering and restored ordering after Clear. Compare order against named fixture IDs. |

Keep GUI3's established light, dark and two high-contrast profiles and 320/960/1440 layout checks. Independent QA replays the exact frozen artifacts in Chromium and Firefox. Record an explicit scope and reason for any inapplicable lane. A native or Windows check needs results on its named real host. The 0016 planner sample only demonstrates the capture mechanism on released components.

## Refresh the full iteration handoff

The planner refreshes at every kickoff and closeout, including partial or held closeouts. Keep the stable register IDs. Use the connected Drive account to list all pages recursively under the [numbered Control workspaces](https://drive.google.com/drive/folders/1bobiyPLX3F7b463e0b8hxltrBCM5hYi9). Include each sibling execution plan, active slot folder, nested output and the modified times of explicitly cited external sources. A complete prior JSON contains the scan fields needed for the next build. The same read is available to an already-authorized external runner via the optional scan command. It reads its local token from GUI3_DRIVE_READ_TOKEN and uses metadata GETs. The connected Drive workflow works without supplying a credential to anyone.

```sh
python runner/history.py scan --previous previous-history.json --out inventory.json
python runner/history.py build inventory.json --previous previous-history.json --json next-history.json --html next-history.html
```

Read the actual owner receipts and reviews for new or edited outputs. For a revised interpretation, copy the previous JSON's reviews object to reviews.json, add source IDs/links/current modified times, script/UI/visual results, reviewer, open blocker, next owner and action. Add reviewedOutputIds when dispositioning new evidence outside the cited decision sources. Re-run build with --reviews reviews.json. Review changesSincePrevious, RECHECK_SOURCE and REVIEW_NEW_OUTPUT. Preserve superseded and disputed decisions with their scope, and retain the previous snapshot before replacing the human and machine views at their stable IDs. Retained missing files are listed in missingFiles. An incomplete scan prevents replacement. Current folder filing states are EMPTY, ASSIGNMENT_ONLY and FILES_PRESENT. A delivery status comes from actual filed artifacts. Acceptance comes from a cited reviewer decision bound to the frozen subject.

For each active executor, keep the assignment's existing named receipt. Include the fields in runner/handoff-template.json or attach them as a supplement referenced by that receipt. Script/UI/visual status values include PASS, FAIL, HOLD, BLOCKED, NEEDS_BASELINE, PENDING and N/A (with written scope). Include actual artifact links and immutable identities where available. The next planner records each owner's latest scoped gate and next action directly in the register. Shared release or Dev selection uses its existing owners and independent review.

The current [handoff register](https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit), [machine-readable history](https://drive.google.com/file/d/1cNLJi3elylA77lKgn3JKujvd4xYuBB62/view) and [searchable offline view](https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view) keep stable Drive IDs across refreshes.
