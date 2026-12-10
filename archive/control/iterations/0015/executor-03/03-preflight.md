# Iteration 0015 · Executor 03 · Preflight: released baseline, vscode.dev baseline and independent acceptance matrix

**Status: baselines filed; candidate verdict pending.** 04 had not filed `04-integrated-freeze.json` at 2026-12-02T10:12Z. The released alpha.1 Atlas passes every regression check in Chromium 158 and Firefox 155 except one. Its copy-denial fallback loses the final newline in Chromium (finding F1). vscode.dev was measured for both tasks in Chromium. In Firefox, T2 was measured and T1 is blocked because vscode.dev cannot open local folders there. On the planner preview, which is used here only as a proxy, the pointer modality already meets the VS Code target and the keyboard modality misses it.

Addressed to: 04 (integration and freeze) and the planner. Assignment: [Executor 03](https://docs.google.com/document/d/1QPteQQ3DpmBwy00QH5bPCQVebczOtxuNDo7JNa0zkRg/edit) · [Phase 0 blueprint](https://docs.google.com/document/d/19jPej14a-Fi-eiM7rHxqrsn5gmlOQmbJsbvxqXKG4Rw/edit) · [Router v7](https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit) · [GOV-COV-001](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2)

## 1. Input revisions

Checked 2026-12-02 between 09:22Z and 10:12Z (UTC). Platform: Linux x86_64 6.18.44 (headless container), Node 22.23.5, npm 10.9.9.

| Input | Bytes | SHA-256 | Check |
| --- | ---: | --- | --- |
| [Start kit GUI3-Iteration-0015-Atlas-Design-Review.zip](https://drive.google.com/file/d/1frjewKgwhA3DvSb92BhqGq1cxImqVCp2/view) | 6,697,448 | `8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831` | matches assignment; `node verify-members.mjs` exit 0, 41 members |
| [Released offline Atlas GUI3-Atlas-Framework-Offline.zip](https://drive.google.com/file/d/1quh8OmGpvzPXZmA9GZKaU3PRJwHgQJgZ/view) | 209,211 | `acc891d1d2bb7be2a9dee723c61629b54567cf5ba964b905c5933dbe2fc37b50` | Drive copy byte-identical to kit `reference/` copy (`cmp`) |
| `reference/released/gui3-atlas-framework.html` | 290,974 | `4675482c50695f0a66376ab098b68384f1db5848912bb76f331815547a879d12` | equals 04 `baseline-routes.json` |
| `reference/released/atlas-casebook/` index + 11 pages | — | index `10a2636f…`; 11 pages | all 12 digests equal 04 `baseline-routes.json` |
| `START-HERE.html` (planner preview) | 1,121,315 | `403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d` | equals blueprint |
| `demo/RegisterCase.tsx` / `demo/FocusCase.tsx` / `demo/track-settings/TrackSettings.tsx` | 3,104 / 2,434 / 4,781 | `e7a5e53f…a9c650e` / `2dede11b…eae5db5` / `1a26aef2…afebd2c0` | equal 04 editable-source digests |
| `fixtures/UIUX-Case-Registry.json` (= casebook `registry.json`) | 12,638 | `f9ac029269483b710657c19237b92b9a7c0641b95294fd706d6b2bf15b23ac41` | 3 cases, 11 states |
| `vendor/gui3-atlas-framework-0.1.0-alpha.1.tgz` | 128,165 | `586562476e5bc697260705d6d72266336146de9b8f0f2bba7ca4419ea925950c` | equals blueprint |
| `review/benchmark.md` | 2,632 | `8d699896a8ab8ce17969644df8604ff4608d69606400603fbdf609d65cfbb8e3` | protocol followed (deviations in §2.6) |

Released source base: r5 commit `6db2fa4720dd21761ae8a3631e52c732efa4282a`, tree `a388390d65d9bb4f3720c91554321b701d8497e8`. 03 did not check it out or modify it; **changed paths: none**. All 03 files are review evidence authored outside a repository. Proposed candidate identity: `@gui3/atlas-framework@0.1.0-alpha.2` (not yet frozen).

| Toolchain | Version | Notes |
| --- | --- | --- |
| Playwright | 1.63.0 | planner used Playwright Core 1.58.2 |
| Chromium | Chrome for Testing 158.0.8127.36, headless | planner used 145.0.7632.6 |
| Firefox | 155.0 (Playwright build 1543), headless | planner used 146.0.1. Run from an isolated copy whose profile trusts the session egress-proxy CA through `certutil` (TLS verification stays on) |
| axe-core | 4.14.1 | default rules, violations only |
| vscode.dev | `stable/661626d0e72f97806550790a98fb87116c9db825` (from CDN path) | live service, fresh profile per trial |

## 2. Observed results

### 2.1 Cross-product tasks: median actions (all medians over 3 trials, every listed trial completed)

Start for every trial: 1440×900 viewport, document body focused, no query. T1 starts in the loaded workspace and its success check compares the source view against the exact RegisterCase.tsx bytes. T2 starts with the full FocusCase.tsx in view and a sentinel-seeded browser clipboard. Its success check compares the clipboard against the exact 2,434 bytes, including the final newline.

| Task · modality | vscode.dev Chromium | alpha.1 Chromium | preview Chromium | vscode.dev Firefox | alpha.1 Firefox | preview Firefox |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| T1 keyboard | **3** (Ctrl+P, type, Enter) | 14 (Tab×13, →) | 7 (Shift+Tab×6, Enter) | unmeasured | 14 | 6 |
| T1 pointer | **1** (click Explorer item) | 1 (React source tab) | 1 (TSX source) | unmeasured | 1 | 1 |
| T2 keyboard | **2** (Ctrl+A, Ctrl+C) | 11 (Shift+Tab×10, Enter) | 4 (Shift+Tab×3, Enter) | 2 | 10 | 3 |
| T2 pointer | **5** (menu › Selection › Select All, right-click › Copy) | 1 (Copy source) | 1 (Copy TSX) | 5 | 1 | 1 |

Median machine-elapsed time, first input to verified success, in seconds. Timing is reported separately, as the blueprint requires. These are scripted inputs measured on the machine, not human task times.

| Task · modality | vscode.dev Cr | alpha.1 Cr | preview Cr | vscode.dev Fx | alpha.1 Fx | preview Fx |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| T1 keyboard | 0.332 | 0.074 | 0.054 | — | 0.129 | 0.085 |
| T1 pointer | 0.203 | 0.086 | 0.055 | — | 0.122 | 0.106 |
| T2 keyboard | 0.063 | 0.048 | 0.029 | 0.096 | 0.057 | 0.032 |
| T2 pointer | 1.241* | 0.039 | 0.045 | 1.592* | 0.059 | 0.057 |

\* includes three fixed 300 ms dwells after each menu-opening click. VS Code ignores a mouse-up that lands immediately after a menu opens.

**vscode.dev onboarding (logged separately, not counted).** Chromium (median 13.3 s): Explorer "Open Folder", then the directory picker, then the workspace-trust dialog ("Do you trust the authors of the files in this folder?" → Yes). Headless Chromium cannot drive the native picker, so it was substituted by an OPFS directory handle holding the exact `demo/` bytes. As a result, the native dialog and Chromium's "view files" permission prompt are **unmeasured**. Firefox T2 setup (median 7.1 s): Welcome "Open File…", then the "Opening Local Folders is Unsupported" dialog, then "Open Files…". The file chooser was substituted with the exact FocusCase.tsx bytes, and the file opens as an untitled-style buffer.

**Firefox T1 blocker (exact).** Firefox 155.0 exposes `showDirectoryPicker=false`. Explorer "Open Folder" shows: *"Opening Local Folders is Unsupported. Your browser doesn't support opening local folders. You can either open single files or open a remote repository."* (buttons: Open Files… / Learn More / Open Remote…). T1 stays **unmeasured in Firefox**. No GitHub or remote copy of the corpus was made.

**What the target would say today (pre-registered rule, §2.6).** Paired with vscode.dev in Chromium, both the preview and alpha.1 **pass in the pointer modality**: T2 needs 4 fewer actions and T1 is level. Both **miss in the keyboard modality**: preview T1 is +4 and T2 is +2; alpha.1 T1 is +11 and T2 is +9. For the candidate to pass the keyboard modality from body focus, it needs T1 ≤ 3 and T2 ≤ 2, with at least one strictly lower. This is an early signal for 01, 02 and 04, not a verdict.

### 2.2 Atlas-specific journeys (own results, never mixed with T1/T2)

| Journey | alpha.1 (Cr / Fx) | preview (Cr / Fx) |
| --- | --- | --- |
| A1 search "Preserved draft" | **0 results** in both engines; search is case-level only ("Filter cases"). Attempt cost: keyboard 7, pointer 2; logged as unavailable | 1 result. Keyboard 4 (Tab, Enter, type, Enter) / pointer 3; 3/3 in each engine |
| A1 fallback navigation (alpha.1) | Specimen state selector: keyboard 15 / 14, pointer 2; 3/3 | — |
| A1 verification | Direct route `#case=register-draft&state=pending`: CTRL 0x00 pressed, bits `00001001` (09), draft **A5**, both engines | CTRL 0x00, 09, A5 after Find, both engines |
| A2 pin, hold, release | **absent** (no pin control) | Pin Preserved draft, open Queue ready (live), inspector holds Preserved draft's expected result, release follows Queue ready. Keyboard 12 / pointer 7; 3/3 in each engine |

### 2.3 Independent acceptance matrix on the baselines (`baseline-matrix.csv`, kind=check)

| Check (coverage case) | alpha.1 Cr | alpha.1 Fx | preview Cr | preview Fx |
| --- | --- | --- | --- | --- |
| M01 offline load (OFFLINE): 0 non-file requests, 0 page errors | PASS | PASS | PASS | PASS |
| M02 inventory 3 cases / 11 states (FIND) | PASS | PASS | PASS | PASS |
| M03 all 11 hash routes (OFFLINE) | PASS | PASS | PASS | PASS |
| M04 register ID 0 (SOURCE) | PASS | PASS | PASS | PASS |
| M05 Find "Preserved draft" (FIND) | BASELINE: 0 | BASELINE: 0 | PASS | PASS |
| M06 direct route A5 (FIND) | PASS | PASS | PASS | PASS |
| M07 browser Back/Forward (FIND) | PASS | PASS | PASS | PASS |
| M08 exact TSX, 3 files, final newline (SOURCE) | PASS | PASS | PASS | PASS |
| M09 copy success, instrumented (SOURCE) | PASS | PASS | PASS | PASS |
| M10 copy denial + real system Ctrl+C (SOURCE) | **FAIL (F1)** | PASS | PASS | PASS |
| M11 edited draft C4 survives source view (SOURCE) | PASS | PASS | PASS | PASS |
| M12 pin A while B live, release (PIN) | ABSENT | ABSENT | PASS | PASS |
| M13 dialog Escape returns focus (FOCUS) | PASS | PASS | PASS | PASS |
| M14 visible focus, Tab walk (FOCUS) | PASS (26 stops) | PASS (27) | PASS | PASS |
| M15 1440/960/320 × light/dark: overflow, rail, axe (SHELL) | 6× PASS, axe 0 | 6× PASS, axe 0 | 6× PASS, axe 0, rail 48/48/0 | 6× PASS |
| M16 320 px Find, Escape, reading order (SHELL) | BASELINE (F3) | BASELINE (F3) | PASS | PASS |
| M17 nested chooser + remembered child (SHELL) | ABSENT | ABSENT | PASS | PASS |
| M18 glyph provenance (ICONS) | PASS: inline SVG slugs `list-tree`, `search`, `inspect` | PASS | PASS: `codicon` + `AtlasCustomIcons` loaded locally, 0 remote | PASS |
| M19 casebook, scripts disabled (OFFLINE) | PASS: 11 pages + index, 0 requests, 0 errors, no `<script>` | PASS | n/a (preview has no casebook) | n/a |

Tallies: alpha.1 39 PASS, 4 BASELINE, 4 ABSENT, 1 FAIL. Preview 46/46 PASS. BASELINE marks a new-contract check whose observation was recorded but not graded on the released build.

### 2.4 Findings

- **F1 · alpha.1 · A15-SOURCE · regression trap.** Simulate a clipboard denial in Chromium 158. alpha.1 selects the `<pre>` text (DOM range 2,434 B), but the system Ctrl+C then yields **2,433 B without the final newline**. Firefox 155 yields the exact 2,434 B. The preview's textarea fallback is exact in both engines. M10 must pass on the candidate in Chromium. Evidence: trace `trace-alpha1-M10-copy-denial-chromium.zip`.
- **F2 · alpha.1 · A15-FIND.** There is no state-level search: "Preserved draft" returns 0 cases in both engines. The direct route and the Specimen-state fallback both reach A5.
- **F3 · alpha.1 · A15-SHELL/FOCUS (baseline only).** At 320 px, "Search cases" moves focus into "Filter cases", but Escape returns focus to **"Case explorer"**, not the opener. The inspector is not rendered at 320 px.
- **F4 · alpha.1 · minor.** Copy shows no status text. The preview announces "TSX copied".
- **F5 · preview · informational.** Activating Find moves focus to the search box in a `requestAnimationFrame` callback, measured at 4–15 ms (Cr) and 6–10 ms (Fx) over 10 runs each. Scripted typing faster than one frame lost characters in Chromium. That is not human-relevant; the runners now wait for the caret, which counts as a look, not an action.
- **F6 · on-screen source coverage at 1440×900.** vscode.dev shows lines 1–40 of 51, and all 51 at 1440×1200 (3/3 T1 trials per modality). alpha.1 shows about 42 of 51 (page-scrolled `<pre>`). The preview's 260 px textarea shows about 13 of 51. FocusCase.tsx (39 lines) fits fully in vscode.dev and alpha.1. This matters only if "complete text visible" is read literally (§3).
- **F7 · preview keyboard order.** The 11-state explorer precedes the editor, so forward-only Tab routes are long: T1 21 and T2 22 actions in both engines. The filed medians use the shorter Shift+Tab route (`forward-route-sensitivity.json`).
- **F8 · engine difference.** From the document start, Chromium's first Shift+Tab lands on BODY before wrapping, which adds 1 action. In a headed browser the reverse wrap also passes through browser UI, so reverse-route counts are optimistic there.

### 2.5 Cross-check with 04's preflight

All 13 released artifacts 03 extracted (live HTML, casebook index, 11 pages) match 04's `baseline-routes.json` byte digests. 04 recorded browser requests, page errors, routes, keyboard and theme as unmeasured. 03 measured them: 0 requests and 0 uncaught page errors on the alpha.1 default route, all 11 routes and the 11 script-disabled casebook pages, in both engines.

### 2.6 Protocol and deviations

- One fresh browser context per trial. vscode.dev uses a fresh profile with onboarding logged separately; the Atlas runs from `file://` with the context offline.
- **Start focus: document body**, with the sequential-navigation start point reset to the document start. This is identical for both products. vscode.dev keyboard paths use only chords, so the reset does not affect them.
- Action counting follows `benchmark.md`: a click, navigation key, chord or uninterrupted text entry is one action. A triple-click counts as 3. Waits for UI readiness are looks, not actions.
- Paths are the shortest expert paths found by script. Atlas keyboard routes are planned on throwaway pages, taking the shorter of Tab and Shift+Tab, then replayed identically in every trial.
- **Pre-registered comparison rule** (fixed before any candidate exists): evaluate per input modality in the common browser, Chromium. The target **passes** only if, in every measured modality, all paired trials complete, one task is ≥ 1 median action lower and the other is not higher. It **misses** otherwise. Firefox T1 is **unmeasured**.
- Superseded attempts are excluded from the medians and kept for transparency. They were harness races on VS Code menus and runs interrupted by a stopped process (`superseded/` in the evidence ZIP). None was a product failure.

## 3. Open gates

1. **Candidate verdict:** waiting for 04's `04-integrated-freeze.json`, candidate tarball, demo ZIP and source in [04 output](https://drive.google.com/drive/folders/1EUz8lYiW-r8EQNtEpfjEhiRWscARvwye). Last checked 10:12Z.
2. **VS Code target for the candidate:** remains open. Chromium baseline measured for both tasks; Firefox T1 unmeasured (blocker above).
3. **Planner confirmations requested before the candidate replay:**
   - (a) Start focus = body. The alternative is each product's natural post-open focus, which would change keyboard counts on both sides.
   - (b) "Complete source visible" means the full file presented in the source view, with on-screen coverage reported separately (F6).
   - (c) The per-modality rule in §2.6.
4. **Unmeasured:**
   - The native folder picker and the Chromium file-access permission prompt (both substituted).
   - Human task time (all times are scripted machine time).
   - Headed-browser behaviour.
   - High-contrast profiles (outside this assignment).
   - Provider and cache telemetry: **unmeasured** (not exposed).
5. **Unfiled evidence:** `03-preflight-evidence.zip` (12,378,231 B, `1cc2f22b80eee826be7fd55dacde92979267f2c6a8d71e5c9d89cdd7adf1d16c`) and `03-traces.zip` (9,579,744 B, `8838da67a027c33787ab7a85bc59f38138214be1ca4bc9abcf5b4fb7a1cb166c`). Both exceed the Drive connector's upload limit from this session and are held pending the owner's instruction. The CSVs and scripts filed below reproduce every number.

### GOV-COV-001 register (03 additions; 01 owns the final mapping)

| Case | Change | Owner (with 03) | Consumer | Expected | Tested revision · result |
| --- | --- | --- | --- | --- | --- |
| A15-SOURCE | **extend**: M10 adds a real system-copy readback after a simulated denial. Deliberate fault: alpha.1 in Chromium is the caught negative | 02 | engineers copying exact TSX | exact 2,434 B with final newline in both engines | alpha.1 `4675482c…`: Cr FAIL, Fx PASS; preview `403eaf77…`: PASS ×2 |
| A15-FIND | extend: M05 state search, M06 direct route, M07 history | 02 | Atlas readers | 1 result opens pending, then A5; Back/Forward restore | alpha.1: BASELINE 0 results, M06/M07 PASS; preview PASS |
| A15-PIN | M12 pin, hold, release | 02 | Atlas readers | held while B live; release follows | alpha.1 ABSENT; preview PASS |
| A15-SHELL / A15-FOCUS | M13–M17 (Escape return, visible focus, 3 widths × 2 themes with axe, 320 px order, nested chooser) | 01 | Atlas shell users | see `acceptance-matrix.csv` | alpha.1 PASS/BASELINE/ABSENT; preview PASS |
| A15-ICONS | M18 runtime glyph provenance | 02 | shell actions | local 6.5.2 glyphs, 0 remote | both PASS |
| A15-OFFLINE | M01, M03, M19 browser replay (complements 04's markup checks) | 04 | offline and packed consumers | 0 requests, 0 errors, 11 pages with JS off | alpha.1 PASS ×2 |
| **A15-CMP-T1 / A15-CMP-T2** (proposed new) | cross-product T1/T2 comparison against vscode.dev | 03 | planner, 04 | blueprint target under the §2.6 rule | baseline vscode.dev `stable/661626d0…`; candidate pending |

No case was retired.

## 4. Next action

When the freeze appears in 04 output:

1. Redownload every artifact. Match commit, tree, byte counts, SHA-256 and the npm identity `@gui3/atlas-framework@0.1.0-alpha.2` against `04-integrated-freeze.json` (check X00). Stop on any mismatch.
2. Install the packed tarball into a clean offline consumer (X01).
3. Add a `candidate` adapter and replay M01–M19 and T1/T2/A1/A2 with the same protocol and browsers.
4. Compare with `vscode-baseline.csv` under §2.6.
5. File `03-verdict.md` and `03-matrix.csv` with ACCEPT or HOLD on the exact bytes, addressed to 04 and the planner. State whether the VS Code target passed, missed or remained unmeasured.

## 5. Commands and exits

```
sha256sum GUI3-Iteration-0015-Atlas-Design-Review.zip            # 0, 8bd64e62…c46c831
unzip -q …Design-Review.zip && node verify-members.mjs           # 0, "41 package members matched bytes and SHA-256."
cmp reference/GUI3-Atlas-Framework-Offline.zip <Drive copy>       # 0, identical
(cd reference/released && unzip -q ../GUI3-Atlas-Framework-Offline.zip)   # 0
node atlas-matrix.mjs released <kit>/reference/released/gui3-atlas-framework.html <kit>/reference/released/atlas-casebook <kit>/demo out/atlas <ffbin> <axe>   # 0
node atlas-matrix.mjs preview  <kit>/START-HERE.html - <kit>/demo out/atlas <ffbin> <axe>                                   # 0
ONLY=T|A node atlas-tasks.mjs released|preview <html> <kit>/demo out/atlas-tasks <ffbin>                                     # 0 (×4)
node vsc-trials.mjs <kit>/demo out/vscode <ffbin> <ff-profile-template>   # parts 1–5 via CELLS/OUTNAME, final parts exit 0
node make-csv.mjs out out/vscode/vscode-trials.json out/atlas/*-matrix.json -- out/atlas-tasks/*-tasks-*.json                # 0
node record-traces.mjs <kit> out/traces                                                                                     # 0
```

The full replay script is `run-03.sh` inside `03-qa-scripts.zip`.

## 6. Files filed in [03 output](https://drive.google.com/drive/folders/1RSQLAnJPIIKn8xjmOgvGc_QUcfn0COL9)

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| [baseline-matrix.csv](https://drive.google.com/file/d/1wnyGENd-m6kj4MqiRec32TxU-M4Re6Io/view) | 86,269 | `2c54790e74ad0059a33fe4d2d77e12aa58e5ea09785570952156b02383584e6c` |
| [vscode-baseline.csv](https://drive.google.com/file/d/1QoTNSydZOSKoShVfoJR57p-tCZS3j1cH/view) | 23,183 | `be404e65a310c8734c25c67abce028d76374dc2b60a9da661bc9c7dc53ba0ee3` |
| [acceptance-matrix.csv](https://drive.google.com/file/d/1BBeycUojoNOH7Va3UtzxmEZTOofDRMOH/view) | 5,813 | `4710b4235a43bb69e9e3468de9ce4bfe8a4e1c600f25d1751f33d0a7c78da7d2` |
| [03-qa-scripts.zip](https://drive.google.com/file/d/1Q_J2VzPvlqqSJ6wu6EzyPYic8wFqdTRM/view) | 45,265 | `6760dc9fcd3bc944b6e4d18b06af19887947a95cfd8fe43cd5b671d4d8881281` |
| 03-preflight.md (this file) | see filing receipt | — |
