# Packed N08 browser review

Build the Atlas with the local tree package according to the kit README before running these commands. From this directory run `npm ci --strict-peer-deps`, `npx playwright install chromium firefox`, then `npm test`. On Linux a system Chromium can be selected with `CHROMIUM_EXECUTABLE=/path/to/chromium npm test`. The corresponding PowerShell assignment is `$env:CHROMIUM_EXECUTABLE="C:\path\to\chrome.exe"`. Select one browser with `BROWSERS=firefox`.

Results go to `../evidence/replay/`. Set `QA_OUTPUT_DIR` to use a fresh directory. Use `npm test -- --functional`, `--profiles`, `--visual`, `--interaction`, or `--performance` to replay selected sections. Functional tests use the public controls of the offline HTML and inspect the rendered accessibility contract. No HTTP resources are allowed. The report records the actual Atlas and tree package SHA-256.

## Interpretation

- Chromium and Firefox each inspect four themes at three densities using the released N13 browser module and axe-core. The profile audit reads actual row heights and accessibility metadata. Axe identifies automatable violations. Manual screen-reader and target-size evaluation remain separate.
- PNG captures use independent pages at the same viewport with browser-specific candidate reference images. N13 compares repeat captures and compares with the supplied candidate baseline when present. New captures are always written to the output directory. Deliberate baseline approval is a separate decision.
- Two 240-step streams scroll four rows per frame and traverse the entire 50,000-row extent. Frame intervals measure browser scheduling. Scroll-event-to-DOM observation measures the time until the correct target range is mounted. The report includes intervals above 25 ms (missed 60 Hz refresh), update durations above 16 ms, and targets without a confirmed row window. These observations describe this runner. Native Code-OSS, screen-reader, hardware performance and N09 integration have separate M5 gates.
