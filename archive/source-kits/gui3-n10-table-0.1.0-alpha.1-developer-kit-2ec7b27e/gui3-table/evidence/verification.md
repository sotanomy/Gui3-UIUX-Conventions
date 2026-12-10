# Packed consumer verification

Package SHA-256 `71df472070c27433b83de1a2ba47ebee00f511e566478d59eaca2a1ff0b76012`. Offline Atlas SHA-256 `cea83ccaff2d933395ca364a5ab9b74712d0fe8a4ee4bee1a6d061bcb1de06d4`.

The runner installs the tarball, its runtime dependencies and host peers into an empty directory with a new npm cache. It executes all eight Node tests against the installed package, then bundles the production fixture from that installation. Both browsers open local files with the network disabled. The source fixture supplies a deterministic server adapter that deliberately lets a slow superseded request finish after a newer request.

## Environment

| Field | Observed value |
|---|---|
| OS and CPU | linux 6.18.57 x64 · INTEL(R) XEON(R) PLATINUM 8573C |
| Node / npm / esbuild | v24.22.3 / 11.19.1 / 0.28.2 |
| Test tooling | Playwright Core 1.58.2 · N13 0.1.0-alpha.1 · axe-core 4.11.0 |
| Browser setting | Headless, CSS viewport 1000 × 720 at device scale 1, reduced motion, en-US, UTC. The narrow test sets viewport width to 320. |

## Scroll and query measurements

The local 100,000-row fixture exposes 43 columns, including logical start/end pins. The continuous path moves four rows per animation frame. The accelerated path crosses the full scroll extent in 180 requests. The runner samples real animation callback intervals and separately measures the time between a delivered scroll event and finding the requested midpoint ID in the DOM. A pre-rendered row can satisfy the DOM check immediately. Headless scheduling cannot establish physical presentation time.

| Browser | Trajectory | FPS | Frame p95 / max (ms) | Event-to-row p95 / max (ms) | Unconfirmed / 180 | Gate |
|---|---|---:|---:|---:|---:|---|
| chromium 158.0.8127.0 | continuous | 59.018 | 16.70 / 66.60 | 0.10 / 0.80 | 0 | failed |
| chromium 158.0.8127.0 | fullSweep | 57.146 | 16.80 / 83.30 | 13.60 / 64.00 | 0 | failed |
| firefox 146.0.1 | continuous | 58.378 | 17.18 / 49.70 | 1.00 / 3.00 | 0 | failed |
| firefox 146.0.1 | fullSweep | 35.413 | 34.22 / 84.06 | 28.00 / 55.00 | 43 | failed |

Gates use unrounded samples. A 60 Hz callback interval is approximately 16.67 ms. The release applies the specified <16 ms bound to every interval, including long frames.

Each adapter benchmark uses 2,000 rows, eight warm-ups and 50 measured runs. Sorting, equality filtering with facet counts, multi-column full-text search, and combined filtering/sorting all consume actual result IDs and validate the complete order or membership. Timings exclude UI commits.

| Browser | Query | p50 / p95 / max (ms) | Correct results | Gate |
|---|---|---:|---|---|
| chromium | sort | 0.70 / 1.60 / 2.20 | true | passed |
| chromium | filter | 0.30 / 1.00 / 7.90 | true | passed |
| chromium | combined | 0.50 / 3.50 / 5.60 | true | passed |
| chromium | search | 3.00 / 7.10 / 10.50 | true | passed |
| firefox | sort | 1.00 / 1.00 / 1.00 | true | passed |
| firefox | filter | 0.00 / 1.00 / 1.00 | true | passed |
| firefox | combined | 0.00 / 1.00 / 2.00 | true | passed |
| firefox | search | 2.00 / 3.00 / 4.00 | true | passed |

## Keyboard, selection and accessibility

Each browser starts with a new offline context. The harness opens separate pages for functional, accessibility, performance and Atlas checks. Selection counts come from the packed component’s diagnostic callback inside the actual React row and toolbar render bodies. CSS-only hover and a checkbox toggle are measured independently. The test measures the selected row as a positive control.

### chromium 158.0.8127.0

- J/K moved between rows, X selected numeric ID 0, and Right Arrow moved into the Register cell. F2 entered editing, Enter committed the edit, / focused search, and F opened the filter dialog. Escape dismissed it. End then Enter opened chart detail. Escape restored focus to row 0, column chart. Resize width changed 72 → 84 → 109 CSS px through keyboard and pointer. Shift-click selected a contiguous range. Tab and Shift+Tab returned to the active grid cell.
- Hover produced 0 sibling and 0 toolbar renders. Toggling ID 0 produced 0 sibling and 0 toolbar renders. Selected-row renders 1.
- Cross-page stable selection passed. With 64 matching server rows, the test selects ID 0 and ID 12 on separate pages, selects all matching, excludes ID 13, and revisits both pages.
- At 320 CSS px the toolbar measured 320 × 40 px. The filter popover displaced the header by 0 px. Exact Bank = Core filtering returned only even fixture IDs.
- N13 and axe scanned 12 profiles. Total axe rule violations 0. N13 structural violations 0. Minimum measured contrast on numeric and currency cells 6.57:1. The suite also checks tabular numeral styling and logical end alignment.
- Each compact palette was reopened in a separate page for a screenshot comparison. Maximum pixel mismatch 0.0000%. These captures are a candidate repeatability check. Independent visual approval and native Code-OSS or screen-reader sessions are untested.
- Runtime exceptions 0. HTTP requests 0.

### firefox 146.0.1

- J/K moved between rows, X selected numeric ID 0, and Right Arrow moved into the Register cell. F2 entered editing, Enter committed the edit, / focused search, and F opened the filter dialog. Escape dismissed it. End then Enter opened chart detail. Escape restored focus to row 0, column chart. Resize width changed 72 → 84 → 109 CSS px through keyboard and pointer. Shift-click selected a contiguous range. Tab and Shift+Tab returned to the active grid cell.
- Hover produced 0 sibling and 0 toolbar renders. Toggling ID 0 produced 0 sibling and 0 toolbar renders. Selected-row renders 1.
- Cross-page stable selection passed. With 64 matching server rows, the test selects ID 0 and ID 12 on separate pages, selects all matching, excludes ID 13, and revisits both pages.
- At 320 CSS px the toolbar measured 320 × 40 px. The filter popover displaced the header by 0 px. Exact Bank = Core filtering returned only even fixture IDs.
- N13 and axe scanned 12 profiles. Total axe rule violations 0. N13 structural violations 0. Minimum measured contrast on numeric and currency cells 6.57:1. The suite also checks tabular numeral styling and logical end alignment.
- Each compact palette was reopened in a separate page for a screenshot comparison. Maximum pixel mismatch 0.0000%. These captures are a candidate repeatability check. Independent visual approval and native Code-OSS or screen-reader sessions are untested.
- Runtime exceptions 0. HTTP requests 0.

## Bundle

The pinned esbuild production build retains DataGrid and all transitive TanStack runtime code. It excludes React and the four GUI3 host peers. JS minification and gzip level 9 produce **34737 bytes** against the 15,000-byte target (failed). Package-owned CSS is 1985 gzip bytes. The separate wrapper-only diagnostic externalizes the TanStack engines and measures 10185 gzip bytes.

## Reproduction

From the extracted source root, run `npm ci --offline --ignore-scripts`, `npm run check`, `npm run pack:candidate`, `npm run build:atlas`, and `npm run verify:packed`. Install compatible Chromium and Playwright Firefox binaries on the verification machine. Use `CHROMIUM_EXECUTABLE` and `FIREFOX_EXECUTABLE` for explicit paths. Applications and Atlas recipes run offline independently of the browser driver. The full verification command exits nonzero if a budget or functional assertion fails.

The JSON files retain raw samples, browser versions, input hashes, recorded command positions, selection diagnostics, accessibility violations and separate test statuses.
