# N06 Scenario Atlas

Open **GUI3-N06-Scenario-Atlas.html** in a browser. The atlas works from a single file and uses the packed `@gui3/primitives@0.1.0-alpha.2` and `@gui3/containers@0.1.0-alpha.2` releases. The interactive signal data, example operations and clipboard failure paths are local fixtures.

## Review a scenario

1. Start with **Preview a trace before seeking**. Focus the 20 ms sample and compare the preview with the solid playback marker. Press Escape to return to the committed sample. Activate 20 ms to move playback.
2. Use **Browse scenarios** on a phone or the sidebar on desktop. Search by task, tag or control, or filter by group, control and review status. **Previous** and **Next** follow the current result list.
3. Read **Try it** and **Expected result**, then operate the actual controls in **Live scenario**. Adjust theme, density, fixture width and direction. The event log shows emitted actions. **Reset scenario** restores the fixture and its log while keeping your review.
4. Record **Pass**, **Issue** or **Needs review** and add notes. Review edits are saved in browser storage when available. The export includes the verdict, notes, time, display context, case ID, and package version. Use **Export reviews** to keep a portable JSON copy. File URLs, other browser profiles and renamed copies can have different storage.
5. Open **Application Atlas** to browse 39 references in six families. Each entry links its documented interaction to a runnable GUI3 adaptation. **Back to Application Atlas** returns to the matching entry. The primary-source links require an internet connection.

## Choose a package or a scenario

Open **Decision tree** and answer the task questions. Each outcome links to the owning package and a runnable case or acceptance procedure. **Package directory** lists N00 through N16 with released, candidate, reference and planned status. The architecture section shows the node graph; the installable package section gives the actual npm contract where one was verified. Reference tools have independent release versions.

**Cross-package scenarios** contains seven guided journeys. Use one to compare a narrow toolbar, live property edits, linked traces, filtered table actions, cross-group navigation, secondary windows or release qualification. Each step gives an action and an observable result. Live steps open in another tab so the review instructions stay in place. Browser examples and native or engine-specific acceptance steps are identified separately.

Use `#decisions` for the task tree, `#packages` for the directory and `#package=N07` for a specific owner. To maintain this edition, edit the records under `src/decisions/` and `src/journeys/` alongside the canonical Drive version pointers. The build validates the routing model and the browser tests traverse it.

## Coverage

| Fixture family | Cases | What to try |
| --- | ---: | --- |
| Commands and grouped actions | 21 | Keyboard and pointer activation, disabled/pending commands, duplicate suppression, clipboard refusal and retry, stable IDs, alternate actions and RTL navigation. |
| Fields and feedback | 14 | Native form submit and reset, partial numbers, zero and empty values, invalid ranges, drafts during readback, loading, no data, stale replies and error recovery. |
| Pickers and overlays | 16 | Search, no matches, reserved options, composition events, tooltip triggers, hover travel, nested Escape order and independent owner documents. |
| Host integration | 4 | Resizable N07 split, toolbar allocation, measured touch targets, and scoped host tokens inherited by a portal. |
| Application workflows | 17 | Preview and seek, linked plots, pinned inspection, graph traversal, bulk commands, inline and advanced parameters, keyframes and grouped undo. |

These are source families. The on-screen groups organize scenarios by the reviewer's task. A control can appear in multiple groups. `scenario-index.json` lists the complete inventory, including the control names, task, expected result and mapped source for each application.

## Rebuild or extend

Use the included lockfile and five local tarballs in `vendor/`. The Atlas uses the same N04 lint release as the control package. Run `npm run lint` to check every Atlas source family and the entry point, with zero warnings allowed. The recorded builds use Node 24 and npm 11. Installing build dependencies and Playwright browsers requires a configured registry or an existing cache.

```sh
npm ci
npm run lint
npm run typecheck
npm run build
npx playwright install chromium firefox
npm test
```

Add a scenario in the relevant `src/` family, supply a stable case ID and the initial task and expected outcome, implement its live React fixture, then add an action-and-result assertion in that family's `verify.mjs`. Set `BROWSERS=chromium` or `BROWSERS=firefox` to run a single engine. Set `CHROMIUM_EXECUTABLE` to an available matching browser. `ATLAS_SUITES` can restrict a local run to commands, fields, overlays, workflows, hosts, shell, matrix, handoff or decisions. Full QA uses all suites.

A direct case uses the fragment `#case=popover-documents`. An app-context link uses `#app=Foxglove`; the app index itself uses `#apps`. The bundled handbook includes links for all 18 controls and all 39 application references.
