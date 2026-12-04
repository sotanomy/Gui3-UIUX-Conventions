# N07 expandable sections · independent offline replay

**PASS for Iteration 0027 (`container-consistency-0027`)** on integrated [`main` at `79ca77405fef7d7b3ff0a0ee56f0fd41360985f7`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/79ca77405fef7d7b3ff0a0ee56f0fd41360985f7). Both the packed `@gui3/containers@0.1.0-alpha.5` consumer workbench and the single-file UI Container Atlas (`0.8.1`) were rebuilt from source in fresh isolated directories and replayed from `file://` URLs with browser networking disabled (`offline: true`, `deviceScaleFactor: 1`) in headless Chromium `159.0.8154.6` and Firefox `159.0`.

## Baselines and tested revisions

- **Release baselines ([`config/package-catalog.json`](../../config/package-catalog.json)):** `@gui3/containers@0.1.0-alpha.5` is the standalone Containers release baseline (`r5` tarball SHA-256 `634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926`). Shared workbenches combining Charts, Tree, Table and Forms continue to use `@gui3/containers@0.1.0-alpha.3`. The UI Container Atlas (`ui-container-atlas@0.8.1`) is versioned independently.
- **Accepted Iteration 0027 inputs:**
  - Slot 01 (`section-contract`, [PR #134](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/134)) merged at [`285b48ac946f7741ff1c10578077f2b70ae61741`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/285b48ac946f7741ff1c10578077f2b70ae61741) ([expandable sections convention](../../plans-specs/gui3-containers/expandable-sections.md)).
  - Slot 02 (`capture-workbench`, [PR #135](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/135)) merged at [`4093d36f80129df1b32de2115e0510c4ecba8801`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/4093d36f80129df1b32de2115e0510c4ecba8801) (implementation [`ad939acfa9052bc5ae7735223aa1e00aa5989f20`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/ad939acfa9052bc5ae7735223aa1e00aa5989f20)).
  - Slot 03 (`atlas-authoring`, [PR #136](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/136)) merged at [`79ca77405fef7d7b3ff0a0ee56f0fd41360985f7`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/79ca77405fef7d7b3ff0a0ee56f0fd41360985f7) (implementation [`55499a73c8828895c5c1e27247dd680c8460aeec`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/55499a73c8828895c5c1e27247dd680c8460aeec)).

## Environment, dependency versions and artifact digests

- **Host toolchain:** Ubuntu 24.04 (`linux/x64`), Node.js `v22.23.5`, npm `12.2.2`, Python `3.12.16`, Git `2.56.1`.
- **N07 consumer dependencies (from `GUI3-N07-Containers-0.1.0-alpha.5-Source.zip` `435fd80736e2f4a492f3bbcdd0305ad2fb593e7f7248cd423bbdb109c81d046a` + N07 QA kit `2442533351e679f07e07f1556d9a6be5e4370c332e43bda11e6dd45ef26780e8`):** `@gui3/containers@0.1.0-alpha.5` (rebuilt candidate), `@gui3/primitives@0.1.0-alpha.2`, `@gui3/tokens@0.4.0`, `@gui3/ux-core@0.1.0`, `react@19.2.0`, `react-dom@19.2.0`, `typescript@5.9.3`, `esbuild-wasm@0.28.2`, `@gui3/lint@0.1.0`, `playwright-core@1.58.2`, `axe-core@4.11.0`.
- **UI Container Atlas dependencies:** `@vscode/codicons@0.0.36`, `react@19.3.1`, `react-dom@19.3.1`, `typescript@5.9.3`, `vite@7.3.8`, `esbuild@0.28.2`.

| Rebuilt artifact | Bytes | SHA-256 |
| --- | ---: | --- |
| `vendor/gui3-containers-0.1.0-alpha.5.tgz` | 24,829 | `81f6a353989656863e6eaf154f726ec4982302cd7a4279ff059b9be549867f0f` |
| `demo/dist/n07-container-atlas.html` | 338,124 | `64df4ac00e7d63feb57e1d0e70f845115eb6cdf82835ee645eba2d1bc7bc8125` |
| `qa/dist/fixture.html` | 1,270,886 | `67a627343719295c5a81bd70798f43e41eb38f01284e3404db41e3cd424fa9b3` |
| `dist/downloads/ui-container-atlas-v0.8.1.html` | 2,127,035 | `7a3bb0da50b6bddc6ae0c46e9f5bd6c0d30b456add4cef774bd142a58585bd47` |
| `dist/downloads/ui-container-atlas-v0.8.1-source.zip` | 607 files | `a63345825e716608b4a01d49775891b769b26e4386a3794cb8659193889bd376` |
| `dist/downloads/ui-container-atlas-v0.8.1-html.zip` | 4,507 files | `520dc8d420d001120d7a470160b618f8470350aba8bb0386399ad51074ad8570` |
| `dist/html/pages/atlas-templates.capture-properties/index.html` | 12,491 | `64d43f62651117ce0bff3bd043a37a2cc79070b606f8b8f4d4604277dfe7ccc4` |
| `dist/html/pages/atlas-templates.capture-properties/collapsed.html` | 17,823 | `67f4eb474681a43beae3a36d7153e5ffc0cb8dcc6914c186d44353ae4fc16e7f` |
| `dist/html/pages/atlas-templates.capture-properties/notes-open.html` | 21,465 | `d2088f4b20f47520e6cea99f0ad73b148243f955f3d43680c489d7c05c5fc264` |
| `dist/html/pages/atlas-templates.capture-properties/expanded.html` | 23,270 | `a613776e47b2ac69772c356d6097112b283790a9ce31d70817879f788da523df` |

## Browser verification matrix

| Engine | `verify.mjs` (packed fixture + axe) | `verify-atlas.mjs` (6 workbench scenarios + axe) | `check-gui3-appearance.mjs` (12 theme/density combos + 5 widths + static routes) | `verify-disclosure.mjs` (workbench + fixture + Atlas + static pages) |
| --- | --- | --- | --- | --- |
| Chromium `159.0.8154.6` | `12/12` cases, `12/12` axe (`0` violations) | `6/6` scenarios, `2/2` axe (`0` violations) | PASS (`0` external requests, `0` errors) | PASS (`0` external requests, `0` errors) |
| Firefox `159.0` | `12/12` cases, `12/12` axe (`0` violations) | `6/6` scenarios, `2/2` axe (`0` violations) | PASS (`0` external requests, `0` errors) | PASS (`0` external requests, `0` errors) |

## Observations across checks C1–C14

- **State retention, pointer/keyboard parity and tab order (`C1`–`C3`, `C8`, `C9`, `A1`):**
  - *Packed capture workbench (`n07-container-atlas.html`):* Filtering `cap-b` (`1 / 6`), selecting `CAP-B` and entering `Timing confirmed` in `Capture metadata`, then toggling `Results` and `Capture metadata` independently via pointer click, `Space` and `Enter` kept focus on the activated trigger, updated `aria-expanded` in lockstep with `[hidden]` on `.g3-section-content`, and preserved the sibling section's state, filter query, `CAP-B` selection and `Timing confirmed` draft. With `Results` folded, `Tab` moved from `Results` to `Clear filter` and then to the `Capture explorer width` sash, skipping hidden rows; entering a zero-match query (`0 / 6`) remained reachable and reopening showed `No captures match this filter.`. Clicking `Clear filter` restored `6 / 6` without toggling `Results`.
  - *Single-file Atlas (`ui-container-atlas-v0.8.1.html`):* `Capture Properties` opened from both `#view=templates` and `#container=atlas-templates.capture-properties&state=expanded&tab=preview`. In **Try controls**, pointer click, `Space` and `Enter` toggled `Source properties — primary window focus timing channel (CAP-204)` (`65` chars) and `Review notes` independently, `Copy capture ID` incremented `ID copied (1)` without toggling `Source properties`, `Tab` skipped hidden fields, and reopening `Review notes` restored `"Offline replay retained note"`.
- **Controlled rejection, external-close focus and unique IDs (`C4`–`C7`, `A1`, `A2`):**
  - *Packed fixture (`fixture.html`):* Declining `onOpenChange(false)` left `aria-expanded="true"` and the body visible. Closing from the parent moved focus from `Controlled note` to the section's trigger (`retained`), left focus on an outside field when focused elsewhere, and left `document.activeElement === document.body` after clicking non-focusable outside text (**G1** verified fixed in Chromium and Firefox).
  - *Scoped DOM IDs (`C7`):* All `12` `[id]`s in the capture workbench (`2` disclosures) and all `20` specimen `[id]`s across `4` simultaneous `Capture Properties` renders on `tab=preview` (full stage + `3` compact `StateGallery` cards) were unique, with every `aria-controls` resolving to `1` element.
- **Interactive vs. fixed-state surfaces (`C13`, `C14`, `A1`):**
  - Switching states or toggling **Try controls** / **Inspect parts** remounts `TemplateSpecimen` (`key={live ? "live" : "inspect"}`) from the selected state fixture, whereas folding inside **Try controls** keeps the mounted `[hidden]` `<textarea>` and its live draft.
  - **Inspect parts** exposed `4` (`collapsed`), `6` (`notes-open`) and `7` (`expanded`) focusable `[data-inspect]` targets on the main `.g3t-frame`, while compact `StateGallery` cards remained inert (`0` `[data-inspect]` targets).
  - Fixed exported pages (`collapsed.html`, `notes-open.html`, `expanded.html`) shipped `0` `<script>` elements, rendered read-only `textarea` fixtures with `aria-expanded` pairs `["false","false"]`, `["false","true"]` and `["true","true"]` matching `!panel.hidden`, fit `docScrollWidth === 320` at a `320 px` viewport, and switched cleanly across all `4` static theme links.
- **Normal vs. `320 CSS px` geometry, `compact` density, LTR/RTL and four themes (`C10`–`C12`, `A2`):**
  - *Workbench (`compact` density, `100%` zoom):* At `1200 × 820`, `.workspace-fit` measured `1104 px` (`Results` header `236 <= 236`, `Capture metadata` `802 <= 802`). At `Workspace width = 320`, `.workspace-fit` measured `320 px` (`Results` `320 <= 320`, `Capture metadata` `298 <= 298`, `Clear filter` inside header bounds). At a `320 × 820` outer browser viewport, `.page-width` inline padding (`0.65rem`) clamped `.workspace-fit` to `299 px` with `docScrollWidth === 320` (`Results` `299 <= 299`, `Capture metadata` `277 <= 277`, `actionInside === true`). In the packed fixture at `320 × 760`, the `72`-character heading wrapped to `58 px` height with `scrollWidth: 320 === clientWidth: 320` and `Clear filter` inside the header.
  - *Atlas (`compact` density, `100%` zoom):* At `1280 × 860`, the `65`-character `Source properties` header measured `478 <= 478`; at `320 × 860`, `docScrollWidth === 320` and the header wrapped cleanly at `214 <= 214` with `Copy ID` inside the header in both Chromium and Firefox.
  - *Logical direction (`C11`):* Workbench `.g3-disclosure-mark` used right+bottom borders in LTR (`matrix(0.707107, -0.707107, ...)` collapsed -> inline-end right; `matrix(0.707107, 0.707107, ...)` expanded -> down) and left+bottom borders in RTL (`matrix(0.707107, 0.707107, ...)` collapsed -> inline-end left; `matrix(0.707107, -0.707107, ...)` expanded -> down). Atlas `.disclosure-chevron` mirrored collapsed `chevron-right` via `:dir(rtl)` (`matrix(-1, 0, 0, 1, 0, 0)` collapsed -> inline-end left; `none` expanded -> down, **G2** verified fixed). Neither surface exposes an in-app direction toggle (**G3**), so tests set `document.documentElement.dir = 'rtl'`.
  - *Themes and focus (`C12`):* Across `light`, `dark`, `hc-light` and `hc-dark`, focused triggers and adjacent actions rendered unclipped `2 px solid` inset outlines (`outline-offset: -2px`) with `0` WCAG 2.0/2.1/2.2 A/AA axe violations. Zero discrepancies required repair routing.

## Reproducing this replay

```sh
# 1. Root checks on the integrated checkout
npm run check
npm test
python3 -m unittest discover -s tests -p test_iteration_records.py

# 2. Rebuild @gui3/containers@0.1.0-alpha.5 and packed demo + QA consumers in a staged N07 kit copy
npm ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix lint-toolchain ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
(cd source/gui3-containers && npm test && node ../../lint-toolchain/node_modules/@gui3/lint/bin/gui3-lint.mjs --max-warnings 0 src && npm pack --pack-destination ../../vendor)
(cd demo && rm -rf node_modules package-lock.json && npm install --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund && npm run typecheck && npm run build)
(cd qa && rm -rf node_modules package-lock.json && npm install --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund && npm run typecheck && npm run build)

# 3. Rebuild the UI Container Atlas in a staged copy of packages/gui3-containers/gui3-ui-container-atlas
npm ci --no-audit --no-fund
npm run check && npm run validate && npm run verify:specimens && npm run build
npm run verify:release && python3 scripts/verify-release.py

# 4. Run offline Chromium + Firefox regressions and the focused disclosure replay
(cd qa && BROWSERS=chromium,firefox node verify.mjs)
(cd qa && BROWSERS=chromium,firefox node verify-atlas.mjs ../demo/dist/n07-container-atlas.html)
(cd qa && BROWSERS=chromium,firefox node verify-disclosure.mjs ../demo/dist/n07-container-atlas.html ../../atlas/dist/downloads/ui-container-atlas-v0.8.1.html)
```
