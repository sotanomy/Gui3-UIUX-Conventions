# GUI3 Iteration 0015 — Executor 02 · Interactions & Sourced Icons Handoff (02 → 04)

- **Executor Slot & Model**: Executor 02 · Gemini Carbon B ([Assignment](gui3-iteration-0015-executor-02-gemini-carbon-b-state-search-pinning-and-sourced-icon.md))  
- **Addressed To**: Executor 04 · GPT Sol 6.2 ([04 output](../executor-04)) and Coordinating Planner ([Blueprint](../../gui3-execution-plan-iteration-0015-atlas-framework-find-pin-and-compare-convention-st.md))  
- **Evidence Stage**: Staged owner patch & acceptance handoff (02-interactions)  
- **Released Base**: release/repo-2026-12-01-r5 · commit 6db2fa4720dd21761ae8a3631e52c732efa4282a · tree a388390d65d9bb4f3720c91554321b701d8497e8  
- **Target Dev Package**: @gui3/atlas-framework@0.1.0-alpha.2  
- **Test Host & Runtime**: Linux x86\_64, Node.js v18.20.4, npm 9.2.0, Git 2.39.5, Headless Chromium 156.0.8078.73 (playwright-core@1.58.2, axe-core@4.11.0, offline network blocked)  
- **Provider & Cache Telemetry**: unmeasured

## 1\. Input revisions

| Input | Location | Bytes | SHA-256 | Revision / Identity |
| :---- | :---- | ----: | :---- | :---- |
| Released r5 Git bundle (reassembled from 4 parts) | [r5 parts](../../0013/shared-input-r5-full-git-bundle-in-four-parts-for-independent-repl) | 22,312,256 | e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32 | release/repo-2026-12-01-r5 · commit 6db2fa4720dd21761ae8a3631e52c732efa4282a · tree a388390d65d9bb4f3720c91554321b701d8497e8 |
| Planner Start kit (GUI3-Iteration-0015-Atlas-Design-Review.zip) | [Start kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0015-Atlas-Design-Review.zip) | 6,697,448 | 8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831 | 41/41 members verified; START-HERE.html 1,121,315 B (403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d) |
| Released 11-state registry (UIUX-Case-Registry.json) | [UIUX-Case-Registry.json](../../../../latest-standard/gui3-atlas-framework/UIUX-Case-Registry.json) | 12,638 | f9ac029269483b710657c19237b92b9a7c0641b95294fd706d6b2bf15b23ac41 | schemaVersion: 1, 3 cases (register-draft, dialog-return, track-settings), 11 states |
| GUI3 Icon Atlas 6.5.2 Font ZIP | [Icon font](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.2-font.zip) | 1,058,689 | 841f83194c7e7db17c3b7955488a2161dd763babe4756763d5ac7bca65f61cc2 | custom-icons.woff2 107,884 B (11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895) |
| GUI3 Icon Atlas 6.5.2 Source ZIP | [Icon source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.2-source.zip) | 1,779,844 | ab82c6d293929e6c7fb98e09da33ed60c6c24c0d71b7993b62f4b05a1a4b8b63 | WOFF2 byte-for-byte identical to Font ZIP (11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895) |
| Atlas Developer Kit | [Atlas developer kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Atlas-Framework-Developer-Kit.zip) | 979,445 | 49fbc71a16e6ec5a9bf679b43600e8d4f3dc13270d98ea8ea427b260d8775431 | @gui3/atlas-framework@0.1.0-alpha.1 (586562476e5bc697260705d6d72266336146de9b8f0f2bba7ca4419ea925950c, 128,165 B) |
| N07 Standalone Containers | [N07 package](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.5.tgz) | 24,793 | 634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926 | @gui3/containers@0.1.0-alpha.5 (with @gui3/tokens@0.4.0, @gui3/ux-core@0.1.0, @gui3/primitives@0.1.0-alpha.2) |

## 2\. Observed results

### Filed deliverables in 02 output ([1YLoxS30eZuAHQSqz0pwa9ta2G2Rwbv-1](.))

| File | Drive link | Drive ID | Bytes | SHA-256 |
| :---- | :---- | :---- | ----: | :---- |
| 02-interactions.patch | [02-interactions.patch](02-interactions.patch) | 1dTow1WDmypuj5jqv3Q2T2dJOLHkJb1u8 | 880,942 | 55c0916c879a27e695b1a48181de930e6db46113dcff57240cb64463caa9c566 |
| interaction-contract.json | [interaction-contract.json](interaction-contract.json) | 1OKiUqPqV5PYvHIsyFxl2UzHAethnKHGi | 30,501 | af0dcebe90f1f10ba2187b57349b56708ef49d2c8d9e37e7560cfffed253e131 |
| state-icon-preflight.test.mjs | [state-icon-preflight.test.mjs](state-icon-preflight.test.mjs) | 1CRV1PlJPXWoWE2N0uqn6IaAy578\_91is | 13,525 | 299811640292ed3d2115fa5c12cd5214644f80efc69d069ef92786af60038dff |
| 02-browser-acceptance.json | [02-browser-acceptance.json](02-browser-acceptance.json) | 1mPelFgSy6SJNis6S8XWgbTkcQwrqgFqK | 599 | 3efa385a5b39a2dc33daba29bb0725e542c415fa2f2d787ed194d8fcde3d4b2d |
| 02-chromium-pinned-while-queue-ready.png | [02-chromium-pinned-while-queue-ready.png](02-chromium-pinned-while-queue-ready.png) | 1jmuulfDsW42OQC5QEGNEbPnSUMtGzhNo | 105,214 | 1d7d0a8b8c82814ecbbeb8499955614b96b839ef9dde04940b6537e326b3abff |

*(Companion Markdown receipts state-icon-preflight.md and 02-interactions-handoff.md are filed alongside the artifacts above in [02 output](.).)*

### Owned changed paths in 02-interactions.patch (20 added files, 0 outside owned subtrees)

All changed paths in 02-interactions.patch reside strictly under packages/gui3-atlas-framework/src/atlas-icons/, packages/gui3-atlas-framework/src/state-browser/, and packages/gui3-atlas-framework/test/state-browser/:

1. packages/gui3-atlas-framework/src/atlas-icons/Gui3Icon.tsx  
2. packages/gui3-atlas-framework/src/atlas-icons/THIRD-PARTY-NOTICES.md (1,358 B, SHA-256 71e0f97265850cbd7f275957c4ba8f567467b27d312cdfb210c973a565289b37)  
3. packages/gui3-atlas-framework/src/atlas-icons/atlas-icon-map.ts  
4. packages/gui3-atlas-framework/src/atlas-icons/custom-icons.css (481,793 B, SHA-256 7665a6c1b11eaa2dfe1b85aaa049d736fd075efc601ef893e45dacc6410dfbca)  
5. packages/gui3-atlas-framework/src/atlas-icons/custom-icons.woff2 (107,884 B, SHA-256 11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895)  
6. packages/gui3-atlas-framework/src/atlas-icons/icon-ids.ts (128,464 B, SHA-256 2b84280a46e50fa3a7ea7f328da00c8af26db01ac18e88c29d5b326c41c568b1)  
7. packages/gui3-atlas-framework/src/atlas-icons/icon.css (2,129 B, SHA-256 11f79a6f800413b589108ef2dd7f669f77c885da3f2969946403736b3ccdf9ad)  
8. packages/gui3-atlas-framework/src/atlas-icons/index.ts  
9. packages/gui3-atlas-framework/src/atlas-icons/n07-icon-bridge.css  
10. packages/gui3-atlas-framework/src/state-browser/components.tsx  
11. packages/gui3-atlas-framework/src/state-browser/index.ts  
12. packages/gui3-atlas-framework/src/state-browser/pin-model.ts  
13. packages/gui3-atlas-framework/src/state-browser/registry-model.ts  
14. packages/gui3-atlas-framework/src/state-browser/routing.ts  
15. packages/gui3-atlas-framework/src/state-browser/search.ts  
16. packages/gui3-atlas-framework/src/state-browser/source-copy.ts  
17. packages/gui3-atlas-framework/src/state-browser/state-browser.css  
18. packages/gui3-atlas-framework/src/state-browser/types.ts  
19. packages/gui3-atlas-framework/test/state-browser/browser-acceptance.mjs  
20. packages/gui3-atlas-framework/test/state-browser/state-browser.test.mjs

### Evidence mapped to Iteration 0015 acceptance IDs

- **A15-FIND (State search, specificity, IME, routes & ID 0)**:  
  - Indexed all 11 states from casebook/registry.json (register-draft/{stored,pending,applied}, dialog-return/{ready,confirm,cleared}, track-settings/{closed,open,invalid,committed,cancelled}) with deep-frozen fixture objects and exact preservation of numeric registerId: 0 (Object.is(data.registerId, 0\) \=== true, rendered as "0").  
  - Verified case title ("Dialog focus return" → 3 hits), case ID ("track-settings" → 5 hits), state title ("Preserved draft" → 1 exact hit register-draft/pending; "Queue ready" → 1 exact hit dialog-return/ready), state ID specificity ("open" ranks exact state ID track-settings/open ahead of "Confirmation open"), and source filename queries ("RegisterCase.tsx", "demo/FocusCase.tsx", "TrackSettings.tsx").  
  - Verified IME-safe Enter (isComposing: true and keyCode: 229 suppressed in both Node unit tests and Chromium KeyboardEvent dispatch; plain Enter opens \#case=register-draft\&state=pending), no-match (0 states) \+ Clear filter recovery (11 states \+ focus restored to searchbox), browser history.back() / history.forward(), valid fallback for stale routes (\#case=track-settings\&state=nonexistent-stale → track-settings/closed; \#case=stale-missing-case\&state=stale → register-draft/stored), and all 11 \#case=...\&state=... deep links.  
- **A15-PIN (Immutable pin model & active specimen isolation)**:  
  - Verified pin("register-draft/pending") ("Preserved draft") → mutating live draft to C4 in RegisterCase leaves pinned inspector fixture at draft: "A5", stored: "09", registerId: 0 → selecting "Queue ready" (dialog-return/ready) keeps "Preserved draft" expected result ("CTRL retains draft A5 and the bit display still shows 09\. Apply byte is available."), focus ("Draft byte → CTRL register button"), registerId: 0, and demo/RegisterCase.tsx intact in Pinned inspector ([screenshot](02-chromium-pinned-while-queue-ready.png)) → Release pin immediately resumes following "Queue ready".  
- **A15-SOURCE (Exact TSX source, trailing newline, clipboard & dirty draft survival)**:  
  - Verified exact UTF-8 byte counts, SHA-256 digests, and trailing LF (\\n, 0x0A, zero CRLF) across demo/RegisterCase.tsx (3,104 B e7a5e53f...), demo/FocusCase.tsx (2,434 B 2dede11b...), and demo/track-settings/TrackSettings.tsx (4,781 B 1a26aef2...).  
  - Verified live dirty draft C4 survives Live specimen → TSX source → Live specimen round-trip (hidden view preservation per active case/state key).  
  - Verified clipboard grant ("TSX copied", exact TSX string including trailing \\n) and clipboard denial fallback ("TSX selected. Use your system copy command." with selectionStart \=== 0 and selectionEnd \=== exact.length).  
  - Verified deliberate missing TSX (MISSING\_TSX\_SOURCE) and stripped trailing newline (MISSING\_TRAILING\_NEWLINE) fail verifySourceRegistry and copyExactTsxSource.  
- **A15-ICONS (GUI3 Icon Atlas 6.5.2 provenance, slots, N07 chooser/overflow & fallback)**:  
  - Verified byte-for-byte WOFF2 match (107,884 B, SHA-256 11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895) between Font and Source ZIPs, bundled alongside custom-icons.css, icon.css, n07-icon-bridge.css, icon-ids.ts, Gui3Icon.tsx, and THIRD-PARTY-NOTICES.md.  
  - Measured computed CSS glyph sizes in Chromium 156.0.8078.73 (document.fonts.check("16px AtlasCustomIcons") \=== true): activity \= 24px, standard \= 16px, compact \= 12px, status \= 14px.  
  - Verified N07 chooser (.gui3-nested-more → chevron-down 0xEAB4, Escape returns focus to .gui3-nested-more), chooser pin/unpin (.gui3-nested-pin → pin 0xEB2B / pinned 0xEBA0), overflow (\[data-atlas-overflow="true"\] → ellipsis 0xEA7C), runtime out-of-range iconId fallback (data-gui3-icon-fallback="true" to sentinel 0 without crash), 0 axe-core violations in Light and Dark themes across 1440, 960, and 320 CSS px, and deliberate bad-glyph failure (UNKNOWN\_ICON\_SLUG / INVALID\_ICON\_ID).

### Exact commands executed and exit codes

| Command | Working directory | Exit | Observed output |
| :---- | :---- | ----: | :---- |
| node verify-members.mjs | work/start-kit | 0 | 41 package members matched bytes and SHA-256. |
| npm ci \--offline \--ignore-scripts \--no-audit \--no-fund && npm run build | work/start-kit | 0 | Rebuilt START-HERE.html (1,121,315 B, SHA-256 403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d) |
| node reassemble-r5.mjs | work/r5-parts | 0 | Verified gui3-r5.bundle 22312256 bytes, SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32 |
| git apply \--check 02-interactions.patch && git apply 02-interactions.patch | Fresh clone of 6db2fa4720dd21761ae8a3631e52c732efa4282a | 0 | Cleanly created all 20 owned files; WOFF2 & notices SHA-256 matched verbatim |
| node \--test packages/gui3-atlas-framework/test/state-browser/state-browser.test.mjs | Fresh patched r5 clone | 0 | 8/8 subtests passed (0 failures), including deliberate negative controls |
| node packages/gui3-atlas-framework/test/state-browser/browser-acceptance.mjs | Fresh patched r5 clone | 0 | PASS Executor 02 Chromium acceptance (Chromium 156.0.8078.73, 11 routes, 1440/960/320 px, 24/16/12/14px slots, 0 axe violations, 0 remote requests, 0 page errors) |
| START\_KIT\_DIR=work/start-kit node \--test state-icon-preflight.test.mjs | output/ | 0 | 7/7 preflight contract & negative-control checks passed |
| FORCE\_BAD\_GLYPH=1 node \--test state-icon-preflight.test.mjs | output/ | 1 | Expected nonzero exit on deliberate bad glyph slug |
| FORCE\_MISSING\_TSX=1 node \--test state-icon-preflight.test.mjs | output/ | 1 | Expected nonzero exit on deliberate missing TSX source |
| npm run check && npm test && npm run verify:release:test | Fresh patched r5 clone | 0 | 13 packages checked; 5/5 repository tests passed; 12/12 release-checker tests passed |

### Proposed entry-point & manifest wiring notes for Executor 04

Because Executor 04 owns existing entry points, manifests, build scripts, and demo/ under packages/gui3-atlas-framework/, 02-interactions.patch leaves all existing r5 files untouched. When integrating 01-shell.patch and 02-interactions.patch for @gui3/atlas-framework@0.1.0-alpha.2:

1. **packages/gui3-atlas-framework/tsconfig.json**: Expand "include" from \["src/\*.ts", "src/\*.tsx"\] to \["src/\*\*/\*.ts", "src/\*\*/\*.tsx"\] so tsc \-p tsconfig.json emits dist/atlas-icons/\* and dist/state-browser/\* alongside dist/shell/\*. All imports in src/atlas-icons/ and src/state-browser/ already use NodeNext .js specifiers and @gui3/ux-core (BasePressable), requiring no side-effect CSS loader in Node ESM.  
2. **packages/gui3-atlas-framework/src/index.ts**: Re-export ./state-browser/index.js and ./atlas-icons/index.js (while retaining AtlasFrame and ConventionAtlas), or expose optional subpath exports (./state-browser, ./atlas-icons, ./atlas-icons/custom-icons.css, ./atlas-icons/custom-icons.woff2, ./atlas-icons/icon.css, ./atlas-icons/n07-icon-bridge.css, ./state-browser/state-browser.css) alongside the five preserved alpha.1 exports (., ./styles.css, ./registry, ./package.json, ./casebook).  
3. **Standalone demo & notices (demo/build.mjs)**: Use buildPortableAtlasIconCss(customIconsCss, woff2Base64) from src/atlas-icons/atlas-icon-map.ts to inline src/atlas-icons/custom-icons.woff2 (107,884 B) and append src/atlas-icons/THIRD-PARTY-NOTICES.md (1,358 B) to the bundled \#notices block.  
4. **Slot composition with Executor 01's shell**: useAtlasStateBrowser({ registry, sources }) provides the reactive state binding for \<StateExplorerPanel /\> (explorer / N07 renderPanel), \<StateSpecimenEditor /\> (editor), \<StateInspectorPanel /\> (inspector), \<FindStateActionButton /\> (titlebar), \<StateBrowserStatus /\> (statusbar), and createStateBrowserActivityGroups() (N07 groups).

## 3\. Open gates

1. **Owner Phase 0 layout decision & Executor 01 shell patch (A15-SHELL, A15-FOCUS)**: Production outer shell integration awaits the owner's layout record in 01 output and 01-shell.patch.  
2. **Executor 04 integrated candidate freeze (A15-OFFLINE)**: Full 0.1.0-alpha.2 tarball pack, clean offline consumer smoke test, static script-free casebook verification, and 04-integrated-freeze.json belong to Executor 04\.  
3. **Firefox engine & vscode.dev cross-product comparison**: Firefox is absent from this offline Debian container (Chromium 156.0.8078.73 verified locally); Executor 03 owns dual-engine Chromium \+ Firefox candidate replay, vscode.dev T1/T2 comparison, and 03-verdict.md \+ 03-matrix.csv against 04's freeze.

## 4\. Next action

Executor 04 (GPT Sol 6.2): download [02-interactions.patch](02-interactions.patch) (880,942 B, SHA-256 55c0916c879a27e695b1a48181de930e6db46113dcff57240cb64463caa9c566) and [interaction-contract.json](interaction-contract.json) (30,501 B, SHA-256 af0dcebe90f1f10ba2187b57349b56708ef49d2c8d9e37e7560cfffed253e131) from [02 output](.), verify their SHA-256 digests, apply 02-interactions.patch with 01-shell.patch onto clean r5 (6db2fa4720dd21761ae8a3631e52c732efa4282a), run node \--test packages/gui3-atlas-framework/test/state-browser/state-browser.test.mjs and node packages/gui3-atlas-framework/test/state-browser/browser-acceptance.mjs, and publish 04-integrated-freeze.json for Executor 03\.

## GOV-COV-001 incremental coverage delta

- **Baseline inherited**: release/repo-2026-12-01-r5 (6db2fa4720dd21761ae8a3631e52c732efa4282a) — existing @gui3/atlas-framework@0.1.0-alpha.1 test/demo.mjs and casebook/verify.mjs cases remain intact and unretired (0 retired cases).  
- **Added / extended cases (4 added, 0 changed, 0 retired)**:

| Case ID | Change | Owner | Consumer | Expected outcome | Deliberate fault caught | Replay command | Tested revision |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| A15-FIND | Added | Executor 02 (QA: 03\) | @gui3/atlas-framework@0.1.0-alpha.2 | Case, state, ID, and source filename queries rank specific state hits first ("Preserved draft" → register-draft/pending, registerId: 0); IME-safe Enter, no-match/clear, history back/forward, stale-route fallback, and all 11 deep links pass | Composing Enter (isComposing: true / keyCode: 229) blocked from premature navigation; stale case/state hashes deterministically recovered | node \--test packages/gui3-atlas-framework/test/state-browser/state-browser.test.mjs | 6db2fa4720dd21761ae8a3631e52c732efa4282a \+ 02-interactions.patch (55c0916c...) |
| A15-PIN | Added | Executor 02 (QA: 03\) | @gui3/atlas-framework@0.1.0-alpha.2 | Pinning "Preserved draft" retains its immutable expected result, focus transition, registerId: 0, and demo/RegisterCase.tsx while "Queue ready" runs live or active specimen edits (C4) occur; Release pin resumes following | Direct mutation of frozen registry fixture data throws TypeError | node packages/gui3-atlas-framework/test/state-browser/browser-acceptance.mjs | 6db2fa4720dd21761ae8a3631e52c732efa4282a \+ 02-interactions.patch (55c0916c...) |
| A15-SOURCE | Added | Executor 02 (QA: 03\) | @gui3/atlas-framework@0.1.0-alpha.2 | Exact TSX source bytes including trailing LF \\n copy on clipboard grant, select \[0, exact.length\] on denial, and preserve live dirty edits (C4) across Live ↔ TSX | Missing TSX (MISSING\_TSX\_SOURCE), stripped trailing \\n (MISSING\_TRAILING\_NEWLINE), CRLF, or SHA-256 drift fail verifySourceRegistry | node \--test packages/gui3-atlas-framework/test/state-browser/state-browser.test.mjs | 6db2fa4720dd21761ae8a3631e52c732efa4282a \+ 02-interactions.patch (55c0916c...) |
| A15-ICONS | Added | Executor 02 (QA: 03\) | @gui3/atlas-framework@0.1.0-alpha.2 | Local 6.5.2 WOFF2 (11afe091...), CSS, notices, Gui3Icon, ICON\_ID, 24/16/12/14 px slots, control-owned accessible names, N07 chooser/overflow glyphs, and runtime out-of-range fallback pass | Bad glyph slug (UNKNOWN\_ICON\_SLUG), invalid IconId (INVALID\_ICON\_ID), relative font URL leak, or WOFF2 digest mismatch fail verifyAtlasIcons | node packages/gui3-atlas-framework/test/state-browser/browser-acceptance.mjs | 6db2fa4720dd21761ae8a3631e52c732efa4282a \+ 02-interactions.patch (55c0916c...) |
