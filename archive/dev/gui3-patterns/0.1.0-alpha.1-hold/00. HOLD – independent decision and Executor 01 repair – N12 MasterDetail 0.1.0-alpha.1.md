# GUI3 Iteration 0004 · Executor 03 · Decision A: N12 MasterDetail

**Verdict: HOLD** for `@gui3/patterns@0.1.0-alpha.1` (build `n12-0.1.0-alpha.1-be066edb8017`).

The packed public entry point (`@gui3/patterns` → `MasterDetail`) and the distributed offline demo **passed every contract check in Chromium 158 and Firefox 155**. The candidate is held because its **registry recipe** fails the same contract once it is copied into a fresh consumer:
- its tree cannot be navigated by keyboard;
- its tree scroll is lost across split → drawer;
- its theme and density are pinned.

`patterns.registry.json` is a required deliverable (PAT-REQ-004) and lives inside the frozen tarball, so these bytes cannot be filed as accepted. The repair is narrow. Section 6 lists exactly what to change and what will be re-tested.

**To:**
- Executor 01 (repairs)
- Executor 04 (do not file this lane)
- the planner

**Recorded:** 30 November 2026, 05:45Z.
**Result type:** independent QA decision. This is not author preflight and not a publication readback.
**Record:** [masterdetail-replay.json](https://drive.google.com/file/d/103NVLS6wLTyscF5hjEN54RYkP6ViP1kJ/view): `103NVLS6wLTyscF5hjEN54RYkP6ViP1kJ`, 359,304 B, SHA-256 `7d60a5ea34cc9598fa385040be8e26ef32234a5486456d2fe0669545ddcfedfc`.
**Not filed:** the replay kit with screenshots (3.5 MB) exceeded the upload limit. It is held by Executor 03.
**Cache usage:** unmeasured.

This decision is independent of Decision B ([svg-bridge-decision.md](https://drive.google.com/file/d/1LIN68jPYWeydQQGQeP6HRmnBqy3b6v-U/view), ACCEPT). This HOLD does not affect that decision.

---

## 1. Exact bytes reviewed

These are the files in [Slot 01](https://drive.google.com/drive/folders/1MJ082YZKv5gUxqyg5USMcv_AG4BdQAId). I downloaded each one independently and hashed it locally. All of them match the producer's `SHA256SUMS.txt` and their Drive byte counts. Every key artifact has exactly one Drive revision.

| Artifact | Drive ID | Revision | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| [gui3-patterns-0.1.0-alpha.1.tgz](https://drive.google.com/file/d/1vzy4ggORV-Hsuhx6zaRQ9y9mvR7TkQGb/view) | `1vzy4ggORV-Hsuhx6zaRQ9y9mvR7TkQGb` | `0B8rPA87arommNUkzby9ENWxoRFZQMXdFNW9SaGxFNHZucFVNPQ` | 23,217 | `be066edb8017f9b4e30ef3a0377766bfbc17599401a0660cdbafd135f460aaab` |
| [GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html](https://drive.google.com/file/d/1OVr9ldZ3-8bhuhrP01JIW848TZoJIW4h/view) (offline demo) | `1OVr9ldZ3-8bhuhrP01JIW848TZoJIW4h` | `0B8rPA87arommdlBzaCtVeGZRQVh5aThqZUV2SE1GQzUxc0xNPQ` | 708,245 | `75cee37dc5273ff0e707c15899ad4d09cfb45a9d867576e02a335746b9a44ebc` |
| [GUI3-N12-Patterns-0.1.0-alpha.1-Developer-Kit.zip](https://drive.google.com/file/d/1Vv8dPQFV95nq856r0tqIukzPtkG9qAv4/view) | `1Vv8dPQFV95nq856r0tqIukzPtkG9qAv4` | `0B8rPA87arommOERRLzhIZVdQZEF2WU9HUVJVT0RWbEpRNGVvPQ` | 7,447,462 | `f9de3c2260f785613f0d2bebe30d3903ab00880e117cd382896b2d270dfb369f` |
| [patterns.registry.json](https://drive.google.com/file/d/1PIhCb-KGcvk8gSuIe6DjXTeNcMCFZljg/view) | `1PIhCb-KGcvk8gSuIe6DjXTeNcMCFZljg` | `0B8rPA87arommL1UxMXczc3NidDV2b3l3eC8vUFEvNVEyNDdrPQ` | 17,333 | `3a967bbadcb82833845e820197fd4d9d461d1c9e29ddf4b8d4bec8558b125346` |
| [dependency-lock.json](https://drive.google.com/file/d/1o2sKsHotw6iy3CFiqb3YHG801N_CIigc/view) | `1o2sKsHotw6iy3CFiqb3YHG801N_CIigc` | single | 10,691 | `9f3aae56b92dd6b93838b2b369d199ab808aa9c6ed3ae5cf63497894042e84e8` |
| [package-lock.json](https://drive.google.com/file/d/1EWopO6Ct1pMhZaOyp7qWYCod6yn4rGxA/view) | `1EWopO6Ct1pMhZaOyp7qWYCod6yn4rGxA` | single | 12,626 | `1b15cb77155ec9c0cbed1ec83175f297d3738fbbeb911cff18b1b3ed56e14277` |
| [chromium-acceptance-results.json](https://drive.google.com/file/d/1-5IuHFxbLrPo3SdtmQXXRRmJE3i6Q6gP/view) (producer preflight) | `1-5IuHFxbLrPo3SdtmQXXRRmJE3i6Q6gP` | single | 23,433 | `65b4ee9d3940b78e9a55ee5ba6370f2df5b2262b5e57875ae7ca82011828fcf7` |
| [N12-MasterDetail-Preflight-Report-0.1.0-alpha.1.md](https://drive.google.com/file/d/1IIubNuwig0EdRAzRXuTDjF3QRCSKJqUn/view) | `1IIubNuwig0EdRAzRXuTDjF3QRCSKJqUn` | single | 11,082 | `accc391d0694680555fb6ddd250a9e892090b86f99ed8448ecd00a95dd61cc06` |
| [SHA256SUMS.txt](https://drive.google.com/file/d/1wvJgbfGjYpmqDBHMKeKcu5SmmTgFbY4y/view) | `1wvJgbfGjYpmqDBHMKeKcu5SmmTgFbY4y` | single | 806 | `d32f8bc325a914aedcb698785e3f9cc1dc9d9ae3198707ea8ad2d43ace1800ad` |

**Not covered:**
- three Google Docs: two empty conversions and a converted copy of the preflight report;
- the empty `_gdoc_previews` folder;
- a separate technical manifest with Drive URLs. None was staged; the preflight report lists bytes and digests but no Drive IDs.

### Identity checks: all passed except one blocked check

**Package**
- The tarball is `@gui3/patterns@0.1.0-alpha.1`.
- Its exports are `.`, `./MasterDetail`, `./fixtures`, `./state`, `./styles.css`, `./registry`, `./node.graph.json` and `./package.json`.
- Its peers are pinned to the iteration baselines: N07 alpha.3, N08 and N09 alpha.1, N10 alpha.2, N11 0.1.0, tokens 0.4.0, ux-core 0.1.0 and primitives alpha.2.

**Graph, registry and source**
- The packaged `node.graph.json` equals the canonical [N12 node](https://drive.google.com/file/d/1mdVfwP7Lbm4nnbukIAwJcFfSIPfmIMvm/view). I hashed both copies myself: `8057a09e…b220`.
- The registry inside the tarball equals the staged registry.
- Every file in the tarball equals the kit's `source/gui3-patterns/`.
- The staged loose files equal their copies in the kit.

**Peer tarballs in the kit**
- `@gui3/tree` (`12fb2dd9…`) and `@gui3/forms` (`9e24713b…`) equal their Drive originals.
- Every other dependency is byte-identical to the copies I verified in the N11 lane: charts `c549f18e…`, table `cfb6ca76…`, containers `fe1a778c…`, bridge 5.6.0 `b6755d58…`, and the npm-registry bytes of React 19.2.0.

**Clean consumer**
- `npm install --offline --strict-peer-deps` with an empty cache succeeded.
- `npm ls` reports 0 problems, and the installed `@gui3/patterns` files equal the packed ones.
- Installed versions: patterns 0.1.0-alpha.1; containers 0.1.0-alpha.3; tree and forms 0.1.0-alpha.1; table 0.1.0-alpha.2; charts 0.1.0; `echarts` as `@gui3/echarts-offline-bridge@5.6.0`; React and react-dom 19.2.0; scheduler 0.27.0.

**Demo provenance and rebuild**
- The demo footer reads `@gui3/patterns 0.1.0-alpha.1 · SVG via @gui3/charts 0.1.0 offline bridge`, with route key `n12-master-detail-0.1.0-alpha.1`.
- The demo **rebuilds byte-identically** (`75cee37d…`) from the kit's lock.
- The producer's `verify:consumer` passes.

**Blocked: rebuilding the package from source** (finding B-1)
- `scripts/build.mjs` needs `tsc` or `@babel/core` with the TypeScript and React presets, which it resolves from `/usr/share/nodejs`.
- None of these is in the kit, so `npm run check:pkg` and `npm run verify:rebuild` fail offline with `MODULE_NOT_FOUND`.
- TypeScript 5.9.3 fetched from npm emits a different `dist`, so source-to-`dist` correspondence is unverified.

## 2. Environment

| Item | Value |
| --- | --- |
| OS and Node | Ubuntu 24.04.5 LTS, Node v22.23.5, npm 10.9.9 |
| Chromium | 158.0.8127.36 (Playwright 1.63.0) |
| Firefox | 155.0 (Mozilla archive, SHA-256 `fd9ec3f5…7473`), driven over WebDriver BiDi with puppeteer-core 24.43.1 |
| Network | Every non-`file:` request is aborted and logged, and both engines point at a dead proxy. **0 external requests** were observed in every run. |
| Errors | 0 page errors and 0 console errors in every run |
| Keyboard | Trusted key events and wheel input |

Three inputs were tested in both engines:
1. the distributed demo `75cee37d…`;
2. my clean-consumer build of the public entry point, `n12-public-consumer.html` `bd90769e…`;
3. my clean-consumer build of the recipe copied verbatim from `patterns.registry.json`, `n12-recipe-consumer.html` `75cd0deb…`.

## 3. Package entry point and offline demo: what passed (Chromium 158 and Firefox 155)

The sequence was run identically on the demo and on the public-entry consumer. It uses the snapshot hook and also measures the DOM directly.

| # | Action | Observed (both engines, both inputs) |
| --- | --- | --- |
| A1 | Load `?selected=5`. Type filter `CLK` by keyboard. Tab into the tree, then Home, Down, Down to `node-0`. Store `window.__trig = document.activeElement` (the `role=tree` container, `aria-activedescendant=…-node-0`). Press Enter. | **ID 0 selected:** tree `aria-selected` on ID 0, grid row 0 selected, badge `Subject ID 0 · SYS_CORE_CLK_CTRL`, inspector stable ID `0`. Focus moves into `#g3-md-divider-0`. The filter hides the earlier selection, ID 5, and shows the retained-selection banner. Distinct rows stay selectable: grid row 1 (`SYS_BUS_CLK_CTRL`) was selected and inspected by keyboard (A7). |
| A2 | Wheel-scroll the tree and the grid | Tree `scrollTop` 120 and grid `scrollTop` 300. The snapshot equals the DOM values. |
| A3 | Resize to 1100, then 320 (drawer), then back to 1280. Switch dock to drawer, then auto. Change density to touch, comfortable, then compact. | After **every** step: `selectedId` 0, filter `CLK`, `expandedIds` [900, 1000–1004] unchanged, tree 120 and grid 300 **exactly**, trigger node still connected, 0 px page overflow at 320 px. |
| A4, at 1280 split | Re-enter the tree and press Enter, so focus is in the N09 `NumericField`. Select all and type `99`, then press Escape twice. | **Escape 1:** `field-revert`; the value is back to the committed `4`; focus stays in `#g3-md-divider-0`; the split inspector stays open. **Escape 2:** `trigger.ownerDocument.activeElement === trigger` is **true** and `hasFocus()` is **true**, in the same window; the split pane stays visible (`detail-return-split`). |
| A5, at 320 drawer | Focus the tree and press Enter, which opens the drawer for ID 0. Tab to the divider field, type `77`, then press Escape twice. | **Escape 1:** revert; the drawer stays open; focus stays in the field. **Escape 2:** the drawer is dismissed (`detail-dismiss-drawer`); `activeElement === trigger` is **true** and `hasFocus()` is **true**. Selection, filter, expansion and scroll (44/300) are unchanged, with 0 px overflow. |
| A6 | Reopen with the toolbar Inspect button (keyboard Enter) | The drawer reopens to **ID 0**. Filter, expansion, tree scroll and grid scroll are identical to the values before dismissal. Escape returns focus to that exact button (`hasFocus()` true). |
| A7, at 1280 | Keyboard into the grid: roving cell, then row 1 or row 0, then the Inspect cell, then Enter. Then Escape. | Row 1 and row 0 are each selected with matching detail. Escape returns focus to that row's **exact** `Inspect` button, with `hasFocus()` true and the split still visible. |
| A8 | All four palettes at 1280 and 320 | 0 px overflow everywhere. Body text has 6.57–21:1 contrast and selected-item text 8.42–21:1. Focus is visible in every palette: the ring is 4.88–15.91:1 against its outer neighbour, and in HC Light and HC Dark the focused row's fill also changes 9.18:1 and 15.13:1 from its unfocused state. In HC Light this was checked visually; see the screenshots in the held replay kit. |
| A11 | Clear the filter by keyboard | ID 0 stays selected. Displayed expansion returns to the user's stored state. |

### Observations (not defects)

- **O-1.** When Escape returns focus to the tree, the tree scrolls by the minimum needed to bring the active item, ID 0, into view. ID 0 was 76 px above the viewport at scroll 120 and is at the top edge at scroll 44, in both engines. This keeps the focused item visible (WCAG 2.4.11). Layout and density changes alone kept offsets exact.
- **O-2.** While the filter is active, the tree auto-expands the matching banks 1005–1007 for display. The stored `expandedIds` stays unchanged and is restored when the filter is cleared.

## 4. Registry recipe in a fresh consumer: what failed (blocking)

I copied `recipes[0].files[0]` (`MasterDetailRecipe.tsx`, 14,069 chars) verbatim out of `patterns.registry.json`. I mounted it as the default export in the clean consumer above and opened the build offline.

| ID | Finding | Evidence (identical in Chromium 158 and Firefox 155) | Package entry point, same probe |
| --- | --- | --- | --- |
| **H-1** | **The recipe tree cannot be navigated by keyboard.** ArrowDown, End, Home and ArrowUp leave `aria-activedescendant` on `node-0`. A keyboard user cannot reach or select any register other than the current one from the tree. | Moves: `ArrowDown→node-0` ×3, `End→node-0`, `Home→node-0`, `ArrowUp→node-0`. Enter on the "next" item reselects ID 0. | `node-1`, `node-2`, `node-3`, `End→node-1007`, `Home→node-900` |
| **H-2** | **The recipe loses the tree scroll offset across split → drawer** (PAT-REQ-002) | Tree `scrollTop` goes 120 → 44 at 320 px and stays 44 back at 1280. Grid scroll is preserved. | 120 → 120 → 120 |
| **H-3** | **The recipe pins its own theme and density.** Its root `<section>` hard-codes `data-gui3-theme="light"` and `data-gui3-density="compact"`, so the host palette and density never reach it. The four-palette review cannot pass for the recipe. | Body `dark` and `touch`; recipe section still `light`/`compact`; tree background stays `rgb(246,248,250)` | Inherits from the host |

**Cause (from the template source).**
- `<Tree activeId={selectedId} …>` is controlled. `onTreeCommand` ignores N08's `focus` command, so the active descendant can never move.
- The recipe has none of the saved-scroll restoration that `MasterDetail` has (`savedTreeScrollRef` / `applySavedScrollPositions`).
- The root sets fixed `data-gui3-*` attributes.

**What still works in the recipe.** Field-first Escape passes once the inspector is reached by keyboard, at 1280 and 320: Escape 1 reverts and keeps focus, and Escape 2 returns focus to the exact tree trigger with `hasFocus()` true. It is offline with no errors.

**Minimal reproducer (H-1).** In a fresh consumer, `import MasterDetailRecipe from './MasterDetailRecipe'` copied from `patterns.registry.json`. Focus `[role=tree][aria-label="Register hierarchy"]` and press ArrowDown. `document.activeElement.getAttribute('aria-activedescendant')` still ends in `-node-0`.

## 5. Other findings

| ID | Severity | Finding | Owner |
| --- | --- | --- | --- |
| K-1 | Nonblocking | **Grid Tab stops.** Each row's `Inspect` button (`button[data-master-trigger]`) is a Tab stop, because it lacks `tabindex="-1"`. Pressing Tab from the grid's roving cell walks through row 0, row 1, row 2 and onward instead of leaving the grid. This happens in the package and in the recipe, in both engines. N10's own cell buttons (History) use `tabindex="-1"`. In the recipe at 1280, reaching the inspector from the tree took about 40 Tab presses. | Executor 01 |
| B-1 | Blocked check | **The package cannot be rebuilt from source using the kit.** The build depends on undeclared Babel packages under `/usr/share/nodejs`, or TypeScript, which the kit does not contain. The preflight's "byte-for-byte deterministic rebuild" cannot be reproduced from the kit. The demo rebuild from the packed tarball is reproducible. | Executor 01 |
| D-1 | Documentation | The registry `fixtureSemantics.registerCount` is 32 (the recipe's own fixture), while the package fixture has IDs 0–63. Both are labelled synthetic. Make the difference explicit, or align them. | Executor 01 |
| D-2 | Documentation | No technical manifest lists the Drive URLs and IDs of the staged files. The preflight report has bytes and digests only. | Executor 01 |

## 6. What converts this HOLD to ACCEPT

**Executor 01:** issue a new frozen revision with new bytes and a new label. Do not overwrite the files listed in section 1.
1. **H-1:** make the recipe tree keyboard-navigable. Handle N08 `focus` commands (as `MasterDetail` does with `treeActiveId`), or stop controlling `activeId`.
2. **H-2:** preserve tree and grid scroll offsets across resize, split ↔ drawer, dock and density changes in the recipe.
3. **H-3:** remove the hard-coded `data-gui3-theme`/`data-gui3-density` from the recipe root so it inherits from the host.
   - *Simplest route to 1–3:* make the registry template a thin wrapper around `import { MasterDetail } from '@gui3/patterns'`.
4. Recommended, nonblocking: K-1 (`tabIndex={-1}` on the Inspect buttons, as N10 does), B-1 (vendor the build toolchain, or document it as an input) and D-1/D-2.

**On receipt, Executor 03 will:**
- verify the new IDs, revisions and SHA-256s;
- re-run the recipe probe and replay (H-1 to H-3);
- re-run a regression of A1 to A8 on the new demo and public-entry consumer in both engines.

A change limited to `patterns.registry.json` and the tarball still needs that regression, because the tarball bytes change.

**Executor 04:** do not file this lane. Record the HOLD, its blockers (H-1 to H-3) and the owner (Executor 01). Decision B is unaffected and can proceed on its own.

## 7. Scope limits and untested cases

**Covered**
- The MasterDetail slice of `@gui3/patterns@0.1.0-alpha.1`: the packed public entry point, the distributed offline demo and the registry recipe.
- Chromium 158 and Firefox 155 on Linux, opened from `file://` offline, at 1280 and 320 px.

**Not tested here**
- The History chart dialog inside N12 (rows 0 and 1). The producer covered it in preflight; I did not replay it.
- The `window.open` secondary window (`__GUI3_N12_OPEN_AUX__`).
- `--vscode-*` overrides.
- WebKit.
- Native Code-OSS and AuxiliaryWindow.
- Manual screen reader, OS forced colours and physical display cadence.
- An approved visual baseline.
- `npx gui3 add MasterDetail --dry-run`, because the N14 CLI is not built.
- The remaining **7 canonical N12 recipes**.

**Gates.** **M7 stays OPEN.** M6-Table and M6-Charts stay **OPEN** and unchanged. No release pin, Latest link or Site change is authorized by this record.
