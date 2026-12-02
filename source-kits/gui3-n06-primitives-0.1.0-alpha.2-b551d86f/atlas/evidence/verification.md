# N06 Scenario Atlas verification

The tested artifact is the standalone HTML included in this kit. Both browsers opened it through a local file URL and drove the same packed React controls that ship to consumers.

| Check | Chromium 158.0.8127.0 | Firefox 146.0.1 |
| --- | ---: | ---: |
| Distinct scenarios with a family-specific interaction and outcome assertion | 72/72 | 72/72 |
| Scenarios mounted at 320 px in touch density | 72/72 | 72/72 |
| Application index entries routed to the intended case | 39/39 | 39/39 |
| Direct application fragments from the handbook resolved | 39/39 | 39/39 |
| Theme and density pairings checked | 12 | 12 |
| Responsive viewport widths checked | 320, 360, 520, 1170 px | 320, 360, 520, 1170 px |
| Decision questions / exercised choices / outcomes | 17 / 51 / 35 | 17 / 51 / 35 |
| Package detail views checked | 17 | 17 |
| Cross-package journeys / distinct step positions tested | 7 / 27 | 7 / 27 |
| Automated accessibility scans | 9 | 9 |
| Violations in those scans | 0 | 0 |
| Uncaught application errors and external HTTP requests during local checks | 0 | 0 |

The accessibility samples covered the compact light trace workflow, open dark command menu, open high-contrast dark popover, high-contrast light touch combobox, and application catalog. Four additional scans covered the decision entry, a terminal, the package directory and the N06 detail page at 320 px. Each engine also exercised review notes, verdict filters, JSON export, restoration after reload and session-only export when browser storage was denied.

The behavioral suites cover command activation, native form submission, async states, focus and dismissal, nested and second-document overlays, synthetic traces, N07 host geometry and touch targets. The theme matrix samples representative states. Keyboard composition used simulated browser events. Native Code-OSS, OS input-method and assistive-technology signoff remain open. The package's previously measured disabled-text contrast is tracked in the [primitive release verification](../../evidence/verification.md).

## Package decision and consumer checks

The 35 recommendations include 21 direct demonstrations, 10 related examples and four acceptance procedures. The tests follow every answer, verify package ownership and return navigation, check all seven journeys, exercise the new-tab links, and distinguish runnable fixtures from planned/native evidence. The machine-readable graph separates architectural links from npm dependency declarations.

N04 lint reported zero errors and zero warnings across all 56 Atlas source files. The clean install, TypeScript check and build used the included lockfile. The [joint package verification](../../docs/package-alignment-verification.md) describes the independent install of seven exact package archives and the limits of that evidence.

## Build identity

A clean copy installed the lockfile dependencies from cache, passed the TypeScript check and rebuilt the HTML and scenario index byte-for-byte. The HTML embeds React and the packed GUI3 releases. The reproducibility check used Node 24.22.3.

| Artifact | SHA-256 |
| --- | --- |
| GUI3-N06-Scenario-Atlas.html | 0f626483401ed9272e61e35eba9b867b598bd05903f50eaba9b48f880f822bf0 |
| gui3-primitives-0.1.0-alpha.2.tgz | 2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428 |

Raw results and coverage are available for [Chromium](chromium.json) and [Firefox](firefox.json). The [Chromium log](chromium-tests.txt) and [Firefox log](firefox-tests.txt) record the full suite outcomes.
