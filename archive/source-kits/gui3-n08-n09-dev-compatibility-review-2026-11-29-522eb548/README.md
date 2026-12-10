# N08 Tree and N09 Forms compatibility review

Open `review.html` to try the published Dev packages together. Open `corrected-review.html` to compare a tested source change for a collapsed inspector section. Both pages work offline. The correction is a private review build.

| Register workflow | Published N08 + N09 | With the N09 correction |
| --- | --- | --- |
| Select CONTROL (ID 0), set Divider to 99 (valid range 0–15), collapse and reopen Clock bank | The inspector keeps draft 99 and committed value 3. Tree focus moves to the visible bank. The error summary returns focus to Divider. | Same result |
| Select STATUS (ID 1), then return to CONTROL | STATUS shows its own committed value 6. CONTROL restores draft 99 and committed value 3. The consumer retains drafts by entity ID. | Same result |
| Collapse Clock settings, focus the summary issue, press Enter | The section stays closed and focus remains on the summary button. | The section reopens and focus moves to Divider for ID 0. Other sections keep their state. |
| Correct Divider to 8 and press Enter | The value commits and the error clears. | Same result |

These cases ran in Chromium 158 and Firefox 146 on React 19.2.0. The inspector measured 280 CSS pixels. Both variants passed the N13 structural check and the N13 axe wrapper in the four standalone themes across both browsers. This fixture tests actual npm packages with a shared controller. Physical-device performance, native Code-OSS windows, manual screen-reader verification and full M5 approval require separate evidence.

## Inputs and evidence

The consumer installs N08 Tree and N09 Forms at `0.1.0-alpha.1`, UX Core `0.1.0`, Primitives `0.1.0-alpha.2`, Containers `0.1.0-alpha.3` and Tokens `0.4.0` using one npm lockfile and strict peers. It uses `@gui3/qa@0.1.0-alpha.1` for browser checks. The N09 package nested inside the original developer kit exactly matched its separate Drive tarball. `results.json` and `corrected-results.json` record hashes, browser versions, focus outcomes, accessibility checks and observed network/page errors.

`n09-summary-reveal.patch` changes the N09 inspector to reveal the owning section before returning focus to its invalid field. It uses the N07 public controlled-section interface. The private package passes TypeScript, six N09 source tests and N04 lint. `source-verification/` independently checks the original developer kit, its build, package consistency, and the differences between a fresh source pack and the shipped npm bytes.

## Reproduce

Use Node 22.13 or newer, Python 3, Git and npm. Extract this ZIP to a new directory outside a Git checkout. From that directory run:

```sh
npm ci --strict-peer-deps
npm run build
npx playwright install chromium firefox
npm run replay
```

For the correction, download the original N09 developer ZIP listed below and run:

```sh
python prepare-review.py "path/to/GUI3-N09-Forms-0.1.0-alpha.1.zip"
node build.mjs --patched
node replay.mjs --patched
```

The script verifies the input hash, applies the source diff in a temporary directory, runs the original build checks and unpacks a private review tarball under `review-candidate/`. The browser fixture imports that pack's JS with the same CSS and peers. If a previously installed browser is required, set `CHROMIUM_EXECUTABLE` or `FIREFOX_EXECUTABLE` to its full executable path. A browser download requires network access. The replay itself disables network access.

[Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [N08 Dev release](https://drive.google.com/drive/folders/16AcIa-JTOt40ASnexvDF8TW3mzVOhhS1) · [N09 Dev release](https://drive.google.com/drive/folders/1NxIL-6JueWLKQKeE1IH9e404bVM0ReHY) · [Original N09 developer ZIP](https://drive.google.com/file/d/1ZMrybRUVb1S3qVPsbZMjIYsqcfrIPPIk/view) · [Original N09 npm tarball](https://drive.google.com/file/d/1wcenSO3bLeNFAFz4ulh47XpFjgdx40zS/view)
