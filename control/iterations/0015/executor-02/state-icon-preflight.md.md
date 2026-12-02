# GUI3 Iteration 0015 — Executor 02 · State & Icon Preflight Receipt

- **Executor Slot & Model**: Executor 02 · Gemini Carbon B ([Assignment](gui3-iteration-0015-executor-02-gemini-carbon-b-state-search-pinning-and-sourced-icon.md))  
- **Recipient**: Executor 04 · GPT Sol 6.2 ([04 output](../executor-04)) via [02 output](.)  
- **Evidence Stage**: Preflight (`state-icon-preflight`)  
- **Target Candidate**: `@gui3/atlas-framework@0.1.0-alpha.2` over released `r5` commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` (tree `a388390d65d9bb4f3720c91554321b701d8497e8`)  
- **Runtime & Browser Environment**: Linux x86\_64 sandbox, Node.js `v18.20.4`, npm `9.2.0`, Git `2.39.5`, Python `3.11.2`, Headless Chromium `156.0.8078.73` (`playwright-core@1.58.2`, `axe-core@4.11.0`, offline network blocked)  
- **Provider & Cache Telemetry**: `unmeasured`

## 1\. Input revisions

| Input artifact | Drive link | Bytes | SHA-256 | Verification status |
| :---- | :---- | ----: | :---- | :---- |
| Planner Start kit (`GUI3-Iteration-0015-Atlas-Design-Review.zip`) | [Start kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0015-Atlas-Design-Review.zip) | 6,697,448 | `8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831` | MATCH (`node verify-members.mjs`: 41/41 members matched; offline `npm ci` \+ `npm run build` reproduced `START-HERE.html` `1,121,315` B, SHA-256 `403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d`) |
| Reassembled `r5` Git bundle (`gui3-r5.bundle` from 4 parts) | [r5 parts](../../0013/shared-input-r5-full-git-bundle-in-four-parts-for-independent-repl) | 22,312,256 | `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32` | MATCH (`release/repo-2026-12-01-r5` \-\> commit `6db2fa4720dd21761ae8a3631e52c732efa4282a`, tree `a388390d65d9bb4f3720c91554321b701d8497e8`) |
| Released 11-state registry (`UIUX-Case-Registry.json` / `casebook/registry.json`) | [UIUX-Case-Registry.json](../../../../latest-standard/gui3-atlas-framework/UIUX-Case-Registry.json) | 12,638 | `f9ac029269483b710657c19237b92b9a7c0641b95294fd706d6b2bf15b23ac41` | MATCH across Start kit and `r5` `packages/gui3-atlas-framework/casebook/registry.json` |
| GUI3 Icon Atlas 6.5.2 Font ZIP (`gui3-app-icon-atlas-v6.5.2-font.zip`) | [Icon font](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.2-font.zip) | 1,058,689 | `841f83194c7e7db17c3b7955488a2161dd763babe4756763d5ac7bca65f61cc2` | MATCH (`custom-icons.woff2` `107,884` B, SHA-256 `11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895`) |
| GUI3 Icon Atlas 6.5.2 Source ZIP (`gui3-app-icon-atlas-v6.5.2-source.zip`) | [Icon source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.2-source.zip) | 1,779,844 | `ab82c6d293929e6c7fb98e09da33ed60c6c24c0d71b7993b62f4b05a1a4b8b63` | MATCH (`public/fonts/custom-icons.woff2` and `packages/vscode-gui3-icons/custom-icons.woff2` both `107,884` B, SHA-256 `11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895` — byte-identical to Font ZIP) |
| Atlas Developer Kit (`GUI3-Atlas-Framework-Developer-Kit.zip`) | [Atlas developer kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Framework-Developer-Kit.zip) | 979,445 | `49fbc71a16e6ec5a9bf679b43600e8d4f3dc13270d98ea8ea427b260d8775431` | MATCH (all 3 specimen TSX files match `r5` and Start kit byte-for-byte) |

## 2\. Observed results

### Filed preflight artifacts in `02 output`

| File | Drive link | Bytes | SHA-256 | Purpose |
| :---- | :---- | ----: | :---- | :---- |
| `interaction-contract.json` | [interaction-contract.json](interaction-contract.json) | 30,501 | `af0dcebe90f1f10ba2187b57349b56708ef49d2c8d9e37e7560cfffed253e131` | Typed state-browser, pin transition, TSX source, and 6.5.2 semantic icon contract |
| `state-icon-preflight.test.mjs` | [state-icon-preflight.test.mjs](state-icon-preflight.test.mjs) | 13,525 | `299811640292ed3d2115fa5c12cd5214644f80efc69d069ef92786af60038dff` | Zero-dependency runnable `node:test` preflight verifier with positive and deliberate-fault checks |

### All 11 canonical case/state keys (`UIUX-Case-Registry.json`)

| \# | Key (`caseId/stateId`) | State title | Case title | Route hash | Static page | Key fixture data |
| ----: | :---- | :---- | :---- | :---- | :---- | :---- |
| 0 | `register-draft/stored` | Stored byte | Register draft | `#case=register-draft&state=stored` | `pages/register-draft--stored.html` | `registerId: 0`, `stored: "09"`, `draft: "09"`, `dirty: false` |
| 1 | `register-draft/pending` | Preserved draft | Register draft | `#case=register-draft&state=pending` | `pages/register-draft--pending.html` | `registerId: 0`, `stored: "09"`, `draft: "A5"`, `dirty: true` |
| 2 | `register-draft/applied` | Committed byte | Register draft | `#case=register-draft&state=applied` | `pages/register-draft--applied.html` | `registerId: 0`, `stored: "A5"`, `draft: "A5"`, `dirty: false` |
| 3 | `dialog-return/ready` | Queue ready | Dialog focus return | `#case=dialog-return&state=ready` | `pages/dialog-return--ready.html` | `totalRuns: 3`, `completedRuns: 2`, `runningRuns: 1`, `open: false` |
| 4 | `dialog-return/confirm` | Confirmation open | Dialog focus return | `#case=dialog-return&state=confirm` | `pages/dialog-return--confirm.html` | `totalRuns: 3`, `completedRuns: 2`, `runningRuns: 1`, `open: true` |
| 5 | `dialog-return/cleared` | Completed runs cleared | Dialog focus return | `#case=dialog-return&state=cleared` | `pages/dialog-return--cleared.html` | `totalRuns: 1`, `completedRuns: 0`, `runningRuns: 1`, `open: false` |
| 6 | `track-settings/closed` | Initial scale | Track settings | `#case=track-settings&state=closed` | `pages/track-settings--closed.html` | `committed: 20`, `draft: "20"`, `expanded: false`, `invalid: false` |
| 7 | `track-settings/open` | Open editor | Track settings | `#case=track-settings&state=open` | `pages/track-settings--open.html` | `committed: 20`, `draft: "20"`, `expanded: true`, `invalid: false` |
| 8 | `track-settings/invalid` | Invalid draft | Track settings | `#case=track-settings&state=invalid` | `pages/track-settings--invalid.html` | `committed: 20`, `draft: "0"`, `expanded: true`, `invalid: true` |
| 9 | `track-settings/committed` | Applied scale | Track settings | `#case=track-settings&state=committed` | `pages/track-settings--committed.html` | `committed: 40`, `draft: "40"`, `expanded: false`, `invalid: false` |
| 10 | `track-settings/cancelled` | Cancelled edit | Track settings | `#case=track-settings&state=cancelled` | `pages/track-settings--cancelled.html` | `committed: 40`, `draft: "40"`, `expanded: false`, `invalid: false` |

### Exact search hit, register ID `0`, and `pin A → select B → unpin`

1. **Exact search hit (`"Preserved draft"`)**: Returns `1` match (`score: 950`, exact `stateTitle`), resolving to `register-draft/pending` (`#case=register-draft&state=pending`), where `Object.is(data.registerId, 0) === true` (`CTRL` at `0x00`, `stored: "09"`, `draft: "A5"`, `dirty: true`).  
2. **Pin A (`register-draft/pending`, `"Preserved draft"`)**: Captures immutable key `"register-draft/pending"`. Inspector header switches to `Pinned inspector` (`ICON_ID.PINNED`), showing `"Preserved draft"`, expected result `"CTRL retains draft A5 and the bit display still shows 09. Apply byte is available."`, focus `"Draft byte → CTRL register button"`, `registerId: 0`, and `demo/RegisterCase.tsx`. Mutable live edits (`C4`) remain isolated to the active specimen.  
3. **Select B (`dialog-return/ready`, `"Queue ready"`) while A is pinned**: Active editor opens `"Queue ready"` (`#case=dialog-return&state=ready`, `demo/FocusCase.tsx`), while `data-testid="inspected"` in the inspector retains `"Preserved draft"`, its expected outcome, `registerId: 0`, and `demo/RegisterCase.tsx`.  
4. **Unpin (`Release pin`)**: Clears `pinnedKey` to `null` and immediately restores `State inspector` following the active state `"Queue ready"` (`dialog-return/ready`).

### Source TSX filenames, SHA-256 digests, and trailing newline check

| Case ID | Source path | Bytes | SHA-256 | Trailing LF (`\n`) | CRLF (`\r\n`) |
| :---- | :---- | ----: | :---- | :---- | :---- |
| `register-draft` | `demo/RegisterCase.tsx` | 3,104 | `e7a5e53f302d3a8a2bd4e666353b22ce0c95e9bfe2eed676ba8d94ea5a9c650e` | `true` (`0x0A`) | `false` |
| `dialog-return` | `demo/FocusCase.tsx` | 2,434 | `2dede11b91e4fa4b0ca10844974b004897745a16576fe07ddc4aafa10eae5db5` | `true` (`0x0A`) | `false` |
| `track-settings` | `demo/track-settings/TrackSettings.tsx` | 4,781 | `1a26aef22cfbc2f90c7d521bb75bddf284013889cf2fc5139c0fce0bafebd2c0` | `true` (`0x0A`) | `false` |

### GUI3 Icon Atlas 6.5.2 semantic mapping & slot contract (`24 / 16 / 12 / 14 px`)

- **WOFF2 parity**: `custom-icons.woff2` (`107,884` B, SHA-256 `11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895`), `custom-icons.css` (`481,793` B, SHA-256 `7665a6c1b11eaa2dfe1b85aaa049d736fd075efc601ef893e45dacc6410dfbca`), `icon.css` (`2,129` B, SHA-256 `11f79a6f800413b589108ef2dd7f669f77c885da3f2969946403736b3ccdf9ad`), and `THIRD-PARTY-NOTICES.md` (`1,358` B, SHA-256 `71e0f97265850cbd7f275957c4ba8f567467b27d312cdfb210c973a565289b37`) match identically across Font and Source ZIPs.

| Action / Control | `ICON_ID` constant | Numeric ID | Canonical slug | Codepoint | Slot | Px (`N03` token) | Control accessible name |
| :---- | :---- | ----: | :---- | :---- | :---- | :---- | :---- |
| Activity rail · Conventions | `ICON_ID.FILES` | 137 | `files` | `0xEAF0` | `activity` | `24` (`--gui3-activity-icon-size`) | `Conventions` |
| Activity rail · Review | `ICON_ID.INSPECT` | 354 | `inspect` | `0xEBD1` | `activity` | `24` (`--gui3-activity-icon-size`) | `Review` |
| Titlebar · Find state & L2 Search view | `ICON_ID.SEARCH` | 13 | `search` | `0xEA6D` | `standard` | `16` (`--gui3-icon-size`) | `Find state` / `Find a state` |
| Searchbox clear control | `ICON_ID.CLOSE` | 22 | `close` | `0xEA76` | `compact` | `12` (`--gui3-icon-compact-size`) | `Clear filter query` |
| L2 Browse cases view | `ICON_ID.LIST_TREE` | 280 | `list-tree` | `0xEB86` | `standard` | `16` (`--gui3-icon-size`) | `Browse cases` |
| L2 Pinned state view | `ICON_ID.PINNED` | 306 | `pinned` | `0xEBA0` | `standard` | `16` (`--gui3-icon-size`) | `Pinned state` |
| L2 Visited states view | `ICON_ID.HISTORY` | 34 | `history` | `0xEA82` | `standard` | `16` (`--gui3-icon-size`) | `Visited states` |
| N07 view chooser (`.gui3-nested-more`) | `ICON_ID.CHEVRON_DOWN` | 80 | `chevron-down` | `0xEAB4` | `standard` | `16` (`--gui3-icon-size`) | `Choose {Group} view` |
| N07 overflow control (`.gui3-nested-overflow`) | `ICON_ID.ELLIPSIS` | 28 | `ellipsis` | `0xEA7C` | `standard` | `16` (`--gui3-icon-size`) | `More views` |
| Editor / Chooser Pin & Release pin | `ICON_ID.PIN` | 192 | `pin` | `0xEB2B` | `standard` | `16` (`--gui3-icon-size`) | `Pin state` / `Release pin` / `Pin {View}` |
| Editor Unpin & Pinned inspector | `ICON_ID.PINNED` | 306 | `pinned` | `0xEBA0` | `standard` | `16` (`--gui3-icon-size`) | `Unpin state` / `Unpin {View}` |
| Live specimen view tab | `ICON_ID.EYE` | 16 | `eye` | `0xEA70` | `standard` | `16` (`--gui3-icon-size`) | `Live specimen` |
| TSX source view tab | `ICON_ID.CODE` | 96 | `code` | `0xEAC4` | `standard` | `16` (`--gui3-icon-size`) | `TSX source` |
| Copy TSX command | `ICON_ID.COPY` | 349 | `copy` | `0xEBCC` | `standard` | `16` (`--gui3-icon-size`) | `Copy TSX` |
| Track settings trigger (`[data-part="trigger"]`) | `ICON_ID.SETTINGS_GEAR` | 228 | `settings-gear` | `0xEB51` | `standard` | `16` (`--gui3-icon-size`) | `Track settings` |
| Status bar registry summary | `ICON_ID.BOOK` | 64 | `book` | `0xEAA4` | `status` | `14` (`--gui3-icon-status-size`) | `3 cases · 11 states` |

### Exact preflight commands, exits, and deliberate negative controls

1. `cd work/start-kit && node verify-members.mjs` → **exit `0`** (`41 package members matched bytes and SHA-256.`).  
2. `START_KIT_DIR=work/start-kit node --test state-icon-preflight.test.mjs` → **exit `0`** (`7/7` tests passed, including built-in negative-control assertions for `UNKNOWN_ICON_SLUG`, `MISSING_TSX_SOURCE`, and `INVALID_TSX_NEWLINE`).  
3. `FORCE_BAD_GLYPH=1 node --test state-icon-preflight.test.mjs` → **exit `1`** (deliberate bad glyph slug `bad-nonexistent-glyph` rejected with `UNKNOWN_ADAPTER_GLYPH:.gui3-nested-more:bad-nonexistent-glyph`).  
4. `FORCE_MISSING_TSX=1 node --test state-icon-preflight.test.mjs` → **exit `1`** (deliberate missing `dialog-return` TSX rejected with `MISSING_TSX_SOURCE:dialog-return`).

## 3\. Open gates

1. **Executor 04 package integration (`A15-OFFLINE`)**: Integrate `01-shell.patch` and `02-interactions.patch` onto `r5` (`6db2fa4720dd21761ae8a3631e52c732efa4282a`) once the owner's Phase 0 layout decision is recorded, wire public/demo entry points, and produce `04-integrated-freeze.json`.  
2. **Dual-browser Firefox replay & independent review (`03`)**: Firefox is not installed in this offline Linux container; Chromium `156.0.8078.73` passed locally, while Executor 03 owns independent Chromium \+ Firefox replay and the `vscode.dev` benchmark on 04's integrated freeze.

## 4\. Next action

Executor 04: consume `interaction-contract.json` (`af0dcebe90f1f10ba2187b57349b56708ef49d2c8d9e37e7560cfffed253e131`) for early binding, and apply `02-interactions.patch` (`55c0916c879a27e695b1a48181de930e6db46113dcff57240cb64463caa9c566`) documented in the companion `02-interactions-handoff.md` inside [02 output](.).

## GOV-COV-001 registration summary

| Case ID | Status | Owner | Consumer | Tested revision | Expected result |
| :---- | :---- | :---- | :---- | :---- | :---- |
| `A15-FIND` | Added | Executor 02 (reviewed by 03\) | `@gui3/atlas-framework@0.1.0-alpha.2` | `r5` `6db2fa4720dd21761ae8a3631e52c732efa4282a` \+ `02-interactions.patch` | `"Preserved draft"`, case/state/ID/source queries, IME-safe Enter, no-match/clear, `registerId: 0`, stale-route fallback, and all 11 deep links resolve deterministically |
| `A15-PIN` | Added | Executor 02 (reviewed by 03\) | `@gui3/atlas-framework@0.1.0-alpha.2` | `r5` `6db2fa4720dd21761ae8a3631e52c732efa4282a` \+ `02-interactions.patch` | Pinning `"Preserved draft"` retains its immutable expected result, focus, `registerId: 0`, and source path while `"Queue ready"` runs live or active specimen drafts mutate; unpin resumes following |
| `A15-SOURCE` | Added | Executor 02 (reviewed by 03\) | `@gui3/atlas-framework@0.1.0-alpha.2` | `r5` `6db2fa4720dd21761ae8a3631e52c732efa4282a` \+ `02-interactions.patch` | Exact TSX source with trailing LF newline copies on clipboard grant, selects full `[0, length]` on clipboard denial, survives `Live ↔ TSX` dirty edits (`C4`), and fails verification when missing or truncated |
| `A15-ICONS` | Added | Executor 02 (reviewed by 03\) | `@gui3/atlas-framework@0.1.0-alpha.2` | `r5` `6db2fa4720dd21761ae8a3631e52c732efa4282a` \+ `02-interactions.patch` | Local 6.5.2 WOFF2 (`11afe091...`), CSS, notices, `Gui3Icon`, `ICON_ID`, `24/16/12/14` px slots, control-supplied accessible names, N07 chooser/overflow adapters, runtime fallback, and bad-glyph failure check |
