# N07 GUI3 Containers 0.1.0 and UI Container Atlas 0.9.0 · independent release qualification

**PASS for standalone React workbench release `release/containers-v0.1.0` (`container-release-0028`)** on integrated [`main` at `81d68e8b6515afc29bc70264e2c9c1b3317dd871`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/81d68e8b6515afc29bc70264e2c9c1b3317dd871) (tree `ee9c393bd9652bbe0a292a2d327a1eee824ca029`). All eight contract release files were independently built from clean checkouts, assembled and verified before tag creation, cloned, installed in a clean strict-peer consumer, rebuilt from their editable source kits, and replayed from `file://` URLs with browser networking disabled (`offline: true`, `0` external requests, `0` page errors) in headless Chromium `145.0.7632.6` and Firefox `146.0.1`.

[Scoped Control decision](../../../control/releases/containers-0.1.0/README.md) · [Release notes](../../../control/releases/containers-0.1.0/RELEASE-NOTES.md) · [Publication recipe](../../../control/releases/containers-0.1.0/PUBLICATION.md) · [Tested manifest JSON](verified-manifest.json) · [Iteration 0028 plan](../../../control/iterations/0028/plan.md) · [Release specification](../../../plans/container-consistency/release-0.1.0.md)

## Accepted upstream inputs on `main`

- **Integrated revision:** [`81d68e8b6515afc29bc70264e2c9c1b3317dd871`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/81d68e8b6515afc29bc70264e2c9c1b3317dd871) (`tree ee9c393bd9652bbe0a292a2d327a1eee824ca029`)
- **Slot 01 (`runtime-010`, [#139](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/139), [PR #143](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/143)):** implementation [`2c624aed39b6336de748152312ee811256d45540`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/2c624aed39b6336de748152312ee811256d45540), merged at [`8d13d1ee1a92fe596cc9ade8af6d005e752ae4da`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/8d13d1ee1a92fe596cc9ade8af6d005e752ae4da) ([output 01](../../../control/iterations/0028/outputs/01.md)).
- **Slot 02 (`atlas-090`, [#140](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/140), [PR #144](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/144)):** implementation [`446b1a77b426967247c1cc275745e8dd1dc8e86b`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/446b1a77b426967247c1cc275745e8dd1dc8e86b), merged at [`f0291b976ca292978d8e1a666f149480ca520810`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/f0291b976ca292978d8e1a666f149480ca520810) ([output 02](../../../control/iterations/0028/outputs/02.md)).
- **Slot 03 (`distribution-tooling`, [#141](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/141), [PR #145](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/145)):** implementation [`48524dbc8862e26d34ebdbdd386833e6571a0b80`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/48524dbc8862e26d34ebdbdd386833e6571a0b80), merged at [`81d68e8b6515afc29bc70264e2c9c1b3317dd871`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/81d68e8b6515afc29bc70264e2c9c1b3317dd871) ([output 03](../../../control/iterations/0028/outputs/03.md)).

## Environment and offline vendor inputs

- **Host toolchain:** Ubuntu 24.04 (`linux/x64`), Node.js `v22.23.5`, npm `12.2.2` (plus npm `10.8.2` for `tools/repository/container-release/fixtures.py`), Python `3.12.16`, Git `2.56.1`, `uv 0.13.9`.
- **N07 consumer & lint inputs:** `GUI3-N07-Containers-0.1.0-alpha.5-Source.zip` (SHA-256 `435fd80736e2f4a492f3bbcdd0305ad2fb593e7f7248cd423bbdb109c81d046a`, supplying `@gui3/tokens@0.4.0`, `@gui3/ux-core@0.1.0`, `@gui3/primitives@0.1.0-alpha.2`, `react@19.2.0`, `react-dom@19.2.0`, `typescript@5.9.3`, `esbuild-wasm@0.28.2` and `lint-toolchain/vendor/*.tgz` for `@gui3/lint@0.1.0`; older `gui3-containers-0.1.0-alpha.5.tgz` omitted) and `GUI3-N07-Dev-Kit.zip` (`2442533351e679f07e07f1556d9a6be5e4370c332e43bda11e6dd45ef26780e8`, supplying `playwright-core@1.58.2` and `axe-core@4.11.0` for `qa/`).
- **UI Container Atlas inputs:** locked `packages/gui3-containers/gui3-ui-container-atlas/package-lock.json` (`ui-container-atlas@0.9.0`, `@vscode/codicons@0.0.36`, `react@19.3.1`, `react-dom@19.3.1`, `typescript@5.9.3`, `vite@7.3.8`, `esbuild@0.28.2`).
- **Offline browsers:** Playwright headless Chromium `145.0.7632.6` and Firefox `146.0.1` (`offline: true`, `deviceScaleFactor: 1`).

## Tested 8-asset distribution at `81d68e8b6515afc29bc70264e2c9c1b3317dd871`

Contract [`tools/repository/container-release/containers-0.1.0.json`](../../../tools/repository/container-release/containers-0.1.0.json) (SHA-256 `d43352284ad1915d8e430ad8f34317137131024053120fb918e1dcc0df5debb2`). External `receipt.json`: `23,084` bytes, SHA-256 `25c8bdd996e6f70768d4da20109b3e3def80fc383d8182fd41db00484eef08af`.

| Release attachment | Bytes | SHA-256 at `81d68e8b6515` | Producer parity |
| --- | ---: | --- | --- |
| `gui3-containers-0.1.0.tgz` | `24,913` | `f74750e32e20fdf72ff412fd1aeec472379694e0b51be5b9ea859b24a3e53243` | Byte-equal to Slot 01 & Slot 03 (`51` files) |
| `GUI3-Containers-0.1.0-runtime.zip` | `741,918` | `b889f48dadb8bead2d77d46712753acdc7d8100a12a2939a660429ca9448c06a` | `9` members; embeds Slot 01 pages (`5dc72203…`, `17e2cc1a…`), Slot 02 Atlas (`32da22e4…`), tarball (`f74750e3…`) and `81d68e8b…` |
| `GUI3-Containers-0.1.0-source.zip` | `19,736,070` | `6059b691e1020814c5530666eca3ebcd6b0c5f716a73c43c1b3cb43a7350a6d9` | `290` members (`86` source files equal to `81d68e8b…`, `201` vendored tarballs, `4` locked consumers) |
| `GUI3-Containers-0.1.0.bundle` | `51,827,470` | `b3c9ad20e59b457cb3b24e79d00de1f74eba2da67b842b501f87872b5a1f4cde` | Full Git history (`HEAD`, `refs/heads/main`) cloning to `81d68e8b6515afc29bc70264e2c9c1b3317dd871` |
| `ui-container-atlas-v0.9.0.html` | `2,127,214` | `32da22e441e96a347ccf5b44495be2015bdecea070e8514df0e08b69fb570541` | Byte-equal to Slot 02 & Slot 03 (`standalone` distribution) |
| `ui-container-atlas-v0.9.0-html.zip` | `26,039,709` | `9dba959f3fe507b8c6c7e9fa33e1c1ba8c0149a1335b9d4b929a14e9beed2338` | Byte-equal to Slot 02 & Slot 03 (`4,507` files, `4,497` HTML routes across `4` themes) |
| `ui-container-atlas-v0.9.0-source.zip` | `1,006,943` | `4ba4fc68f8d03d7c544cbd2f0be12184f76f88f5265dd02b0447ebc11e9822e7` | Byte-equal to Slot 02 & Slot 03 (`607` editable files equal to `81d68e8b…`) |
| `GUI3-Containers-0.1.0.sha256` | `687` | `8bf1ebc29ba3e9c79ef61c8b87fe80dc541fba8968f7486120ff4a3536345e8d` | `sha256sum -c` passed on all `7` payloads above |

Intermediate consumer build artifacts also matched Slot 01 byte-for-byte:
- `demo/dist/n07-container-atlas.html`: `338,108` bytes, SHA-256 `5dc72203e62c795a7b3c1bb94f9d9f812a004191f827f091c426a2b34df4af3f`
- `nested-activity-atlas/dist/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0.html`: `319,941` bytes, SHA-256 `17e2cc1af725cec9e5c0ed54d4a586bbcf7509bdae8c54f1e5b38df7b1ba7c13`
- `qa/dist/fixture.html`: `1,270,886` bytes, SHA-256 `67a627343719295c5a81bd70798f43e41eb38f01284e3404db41e3cd424fa9b3`

> **Revision-stamped archives at publication:** The four source-built payloads (`gui3-containers-0.1.0.tgz` and the three `ui-container-atlas-v0.9.0*` archives) depend only on `packages/gui3-containers/` and `development/gui3-containers/` and keep these exact digests when Slot 04 merges to `main`. Because `GUI3-Containers-0.1.0-runtime.zip`, `GUI3-Containers-0.1.0-source.zip`, `GUI3-Containers-0.1.0.bundle` and `GUI3-Containers-0.1.0.sha256` bind directly to the published `main` commit SHA (`$tested_sha`), the post-acceptance `publish-release` step reassembles all eight files at `$tested_sha` and records the final outer receipt on GitHub Releases and Issue `#142` ([publication recipe](../../../control/releases/containers-0.1.0/PUBLICATION.md)).

## Assembly, bundle clone, strict consumer install and source-kit readback (A1)

1. **`container-release.py assemble` & `verify --receipt --rebuild`:** Passed all `11/11` checks (`asset-set`, `checksums`, `package`, `bundle`/`revision`, `receipt`, `runtime`, `source-kit`, `rebuild`, `atlas-html`, `atlas-html-zip`, `atlas-source`) and `sha256sum -c GUI3-Containers-0.1.0.sha256` (`7/7` OK). `verify --rebuild` extracted `GUI3-Containers-0.1.0-source.zip`, ran offline `npm ci`, rebuilt and packed `@gui3/containers@0.1.0`, rebuilt both single-file workbenches, and confirmed byte-for-byte parity with the shipped tarball and runtime pages.
2. **Git bundle clone:** `git clone GUI3-Containers-0.1.0.bundle bundle-clone` into an empty directory succeeded with zero prerequisites and checked out `HEAD` / `refs/heads/main` at `81d68e8b6515afc29bc70264e2c9c1b3317dd871`.
3. **Clean strict-peer consumer install using the supplied source-kit peers:** Extracted `GUI3-Containers-0.1.0-source.zip` and installed `vendor/gui3-containers-0.1.0.tgz` with only its bundled `vendor/*.tgz` peers via `npm install --offline --strict-peer-deps --ignore-scripts` (`11` packages, lockfile SHA-256 `eaa665b7d49d8926802f49c91014deda46cbc9ea7c140f1e74eeac407c5045e9`). Verified `tsc --noEmit`, `renderToStaticMarkup` SSR rendering, all `13` root exports (`ActionBar`, `Card`, `CollapsibleSection`, `CommandPalette`, `Drawer`, `Modal`, `NestedActivityBar`, `PreviewModal`, `ScrollArea`, `SidebarViewFrame`, `SplitPane`, `Tabs`, `Toolbar`), `./styles.css` (`15,337` bytes), `./registry` and `./registry/containers.registry.json` (`0.1.0`), `./package.json` peer ranges (`@gui3/primitives`: `0.1.0-alpha.1 || 0.1.0-alpha.2`, `@gui3/tokens`: `^0.4.0`, `@gui3/ux-core`: `^0.1.0`, `react` / `react-dom`: `^18.2.0 || ^19.0.0`), and confirmed `npm install --offline --strict-peer-deps` fails nonzero when peers are omitted.
4. **Editable Atlas `v0.9.0` source kit:** Extracted `ui-container-atlas-v0.9.0-source.zip` (`607` files), installed offline dependencies, scaffolded a new specimen with `npm run template:new -- extra-properties`, and passed `npm run check`, `npm run validate` (`35` applications, `205` container pages, `920` states, `905` inspectable elements) and `npm run verify:specimens` (`920` full + `920` compact renders, `0` failures).

## Two-browser offline verification matrix (A2)

Every browser context ran with `offline: true` from `file://` URLs and recorded `0` external network requests and `0` page errors.

| Check suite | Surface | Chromium `145.0.7632.6` | Firefox `146.0.1` |
| --- | --- | --- | --- |
| `START-HERE.html` runtime tour | Extracted `GUI3-Containers-0.1.0-runtime.zip` | PASS (`docScrollWidth: 320` at `320 px`; local links open `20`, `23` and `107` interactive controls; `0` external requests) | PASS (`docScrollWidth: 320` at `320 px`; local links open `20`, `23` and `107` interactive controls; `0` external requests) |
| `verify.mjs` | Packed `qa/dist/fixture.html` (`@gui3/containers@0.1.0`) | `12/12` scenarios, `12/12` axe scans (`0` violations) | `12/12` scenarios, `12/12` axe scans (`0` violations) |
| `verify-atlas.mjs` | Runtime `GUI3-Containers-0.1.0-capture-workbench.html` | `6/6` routes (`preview`, `panes`, `tabs`, `commands`, `layers`, `windows`), `2/2` axe (`0` violations) | `6/6` routes (`preview`, `panes`, `tabs`, `commands`, `layers`, `windows`), `2/2` axe (`0` violations) |
| `verify-nested-activity.mjs` | Runtime `GUI3-Containers-0.1.0-activity-bar.html` + `.tgz` | PASS (`@gui3/containers@0.1.0` + `f74750e3…` in `Atlas details`, chooser pin, remembered views, retained `notes.md` draft, `160 px` overflow, `4/4` theme axe) | PASS (`@gui3/containers@0.1.0` + `f74750e3…` in `Atlas details`, chooser pin, remembered views, retained `notes.md` draft, `160 px` overflow, `4/4` theme axe) |
| `verify-disclosure.mjs` | Runtime capture workbench + `ui-container-atlas-v0.9.0.html` + extracted `-html.zip` | PASS (`12` unique workbench IDs, `20` unique Atlas IDs across `4` instances, `320 px` wrapping, LTR/RTL chevrons, `4` themes, `0` axe violations) | PASS (`12` unique workbench IDs, `20` unique Atlas IDs across `4` instances, `320 px` wrapping, LTR/RTL chevrons, `4` themes, `0` axe violations) |
| `check-gui3-appearance.mjs` + 4-theme static tour | `ui-container-atlas-v0.9.0.html` (`#view=templates`) + extracted `ui-container-atlas-v0.9.0-html.zip` | PASS (`12` theme/density combos, `5` widths, `4` direct-file routes, `3` `release/containers-v0.1.0` download links, `16` static `Capture Properties` pages across `4` themes with `0` `<script>` tags) | PASS (`12` theme/density combos, `5` widths, `4` direct-file routes, `3` `release/containers-v0.1.0` download links, `16` static `Capture Properties` pages across `4` themes with `0` `<script>` tags) |

### Key behavioral observations

- **Keyboard focus, retained capture filter/selection/draft and independent disclosures:** In `GUI3-Containers-0.1.0-capture-workbench.html`, filtering `cap-b` (`1 / 6`), selecting `CAP-B` and typing into `Capture metadata`, then toggling `Results` and `Capture metadata` via pointer click, `Space` and `Enter` kept focus on the activated trigger, synchronized `aria-expanded` with `[hidden]`, preserved filter/selection/draft state, skipped hidden rows on `Tab`, and allowed `Clear filter` without toggling `Results`. Declining controlled `onOpenChange(false)` in `fixture.html` left the section open; parent-initiated close returned focus to the section trigger only when focus was inside the closing body.
- **Tab, sash, overlay, secondary window and Nested Activity Bar:** Both engines passed sash drag/cancel/keyboard clamping without remounting feature drafts, toolbar density/mode breakpoints (`compact`/`comfortable`/`touch`), pinned preview `A` across selection `B` and promotion to modal, stacked modal `Tab` trapping and single-layer `Escape` dismissal, secondary `about:blank` document overlay isolation, and two-level `NestedActivityBar` group/view memory (`Workspace / Run and Debug`, `Analysis / Events`), `160 px` narrow chooser pinning and `notes.md` draft preservation.
- **UI Container Atlas `v0.9.0` and `320 CSS px` / theme / RTL parity:** `Capture Properties` exposed `4` (`collapsed`), `6` (`notes-open`) and `7` (`expanded`) `[data-inspect]` targets in **Inspect parts**, toggled independently via pointer, `Space` and `Enter` in **Try controls**, isolated `Copy ID` (`ID copied (1)` while folded), mirrored chevrons in `:dir(rtl)` (`matrix(-1, 0, 0, 1, 0, 0)` collapsed, `none` expanded), wrapped cleanly at `320 CSS px` (`docScrollWidth: 320`, `headerScrollWidth: 214 == clientWidth: 214`, workbench `docScrollWidth: 320` with clamped `.workspace-fit` `299 px` and `actionInside: true`), and rendered unclipped `2 px solid` (`outline-offset: -2px`) focus rings across `light`, `dark`, `hc-light` and `hc-dark`.

## Repository and release-tooling test suites

- `npm run doctor`: exit `0` (`Node.js v22.23.5`, `npm 12.2.2`, `Git 2.56.1`, `Python 3.12.16`, `13` catalogued packages).
- `npm run packages` & `npm run check`: `@gui3/containers` active source `0.1.0` validated alongside `2026-12-01-r5` selected `0.1.0-alpha.5` (`634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926`) and shared `@gui3/containers@0.1.0-alpha.3` (`fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e`).
- `npm test`: `12/12` passed (`package-workflow.test.mjs` + `doctor.test.mjs`).
- `npm run verify:release:test`: `12/12` passed (frozen `r5` four-asset edition verifier regression).
- `python3 -m unittest discover -s tools/repository/container-release -p 'test_*.py' -v`: `19/19` passed with `npm 10.8.2` on `PATH`. *(Tooling note: `container-release.py` itself uses `npm pack` without `--json` and succeeded under both `npm 10.8.2` and `npm 12.2.2`; `tools/repository/container-release/fixtures.py` line 52 indexes `json.loads(npm pack --json)[0]`, which expects the npm 10 array shape rather than npm 12's object shape and is logged as a non-blocking test-helper follow-up alongside wiring `test_container_release.py` into `.github/workflows/check.yml`.)*
- `uv run --with pymilvus --with google-genai python3 -m unittest discover -s tests`: `243/243` passed (including `test_iteration_records.py` `14/14`).

## Scope boundaries and open M5 gates

- **Qualified scope:** Standalone React workbenches on `@gui3/containers@0.1.0` (`@gui3/tokens@0.4.0`, `@gui3/ux-core@0.1.0`, `@gui3/primitives@0.1.0-alpha.2`, `react@19.2.0`, `react-dom@19.2.0`) and offline design inspection/template authoring with `ui-container-atlas@0.9.0`.
- **Shared-host constraint:** Workbenches combining `@gui3/charts`, `@gui3/tree`, `@gui3/table` or `@gui3/forms` continue to require `@gui3/containers@0.1.0-alpha.3` ([compatibility source](../../../compatibility/gui3-containers-0.1.0-alpha.3/), [shared guide](../../../latest-standard/gui3-containers/n07-containers-shared-workbench-compatibility-guide-0.1.0-alpha.3.md)).
- **Open M5 gates (`approvedPin: null`):** Native Code-OSS primary and auxiliary window host verification, integrated N08 Tree + N09 Forms fixtures under the N13 harness, manual screen-reader/assistive-technology sign-off, approved visual baselines, and named-device resize performance traces remain open under [N07 implementation plan](../../../plans-specs/gui3-containers/N07-containers-implementation-plan.md).

## Reproducing this qualification

```sh
# 1. Root checks and repository suites
npm run doctor && npm run packages && npm run check && npm test && npm run verify:release:test
python3 -m unittest discover -s tools/repository/container-release -p 'test_*.py' -v
uv run --with pymilvus --with google-genai python3 -m unittest discover -s tests

# 2. Clean producer builds (see control/iterations/0028/outputs/01.md and 02.md) followed by assembly & verification:
python3 tools/repository/container-release/container-release.py assemble \
  --repo . --revision "$tested_sha" \
  --package "$n07_dir/vendor/gui3-containers-0.1.0.tgz" \
  --page capture-workbench="$n07_dir/demo/dist/n07-container-atlas.html" \
  --page activity-bar="$n07_dir/nested-activity-atlas/dist/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0.html" \
  --atlas-dir "$atlas_dir/dist/downloads" \
  --peers "$n07_peers/vendor" --peers "$n07_peers/lint-toolchain/vendor" \
  --out "$release_dir"
(cd "$release_dir/assets" && sha256sum -c GUI3-Containers-0.1.0.sha256)
python3 tools/repository/container-release/container-release.py verify \
  --assets "$release_dir/assets" --revision "$tested_sha" \
  --receipt "$release_dir/receipt.json" --rebuild

# 3. Offline Chromium + Firefox verification suites
(
  cd "$n07_dir/qa"
  BROWSERS=chromium,firefox node verify.mjs
  BROWSERS=chromium,firefox node verify-atlas.mjs "$runtime_extract/workbench/GUI3-Containers-0.1.0-capture-workbench.html"
  BROWSERS=chromium,firefox node verify-nested-activity.mjs "$runtime_extract/workbench/GUI3-Containers-0.1.0-activity-bar.html" "$runtime_extract/vendor/gui3-containers-0.1.0.tgz"
  BROWSERS=chromium,firefox node verify-disclosure.mjs "$runtime_extract/workbench/GUI3-Containers-0.1.0-capture-workbench.html" "$release_dir/assets/ui-container-atlas-v0.9.0.html" "$atlas_html_extract/html/pages/atlas-templates.capture-properties" --tarball "$release_dir/assets/gui3-containers-0.1.0.tgz"
)
```
