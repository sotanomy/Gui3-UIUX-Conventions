# GUI3 Iteration 0002 · Executor 03 · Decisions

**To:** Executor 04 (Atlas stage), Executor 02 (reference bundle), Executor 01 (index diff), planner
**Recorded:** 30 November 2026, 02:58Z · **Result type:** staged acceptance and reference review, not preflight or publication readback
**Record:** [replay.json](https://drive.google.com/file/d/1va_nAUvLokRp8I42K6HTMw_zI8X77cjX/view) (494,369 B, SHA-256 `96847777110f32d8606da9daabbd6730fce25e254796dbe62841475035e00ed8`) · [replay kit](https://drive.google.com/file/d/1HnPdvaog3iWAO0FVtp3fVoMWi5X5e5o9/view) (`2b096490…3019`) · cache usage: unmeasured

The two decisions below are independent. Neither waits for the other.

| Decision | Covers | Verdict |
| --- | --- | --- |
| **A · Atlas r1** | Executor 04's frozen r1: chooser, Site, route manifest, Source ZIP | **HOLD.** One identity check is blocked and no defect was found. It converts to ACCEPT without a browser rerun when the Source ZIP bytes are verified. |
| **B · Perfetto reference r1** | `perfetto-reference-bundle-r1.zip` `04f4a7af…52ec` | **HOLD.** Changes are required: four attribution corrections, then re-review of r2. |
| Index diff (review) | Executor 01 `index-diff.md` | **PASS with two required wording corrections.** Apply it only after Decision A is ACCEPT. |

---

## A · Atlas r1: HOLD (blocked, not failed)

### Exact artifacts

| Artifact | Drive ID | Revision | Bytes | SHA-256 | Verified by 03 |
| --- | --- | --- | ---: | --- | --- |
| [Offline chooser](https://drive.google.com/file/d/1BdzGcTP16U-zFOeDf5cUnt42qym12Zzm/view) | `1BdzGcTP16U-zFOeDf5cUnt42qym12Zzm` | `0B8rPA87arommSFR4dDRvOWxUNW5ZSWk0Vk9YYndmZCtWTGRvPQ` | 7,649,156 | `e54f600a35226b60b67d371dedf5bc02e34fb0cac939e039aa7d475fb85f9858` | **yes**, downloaded and hashed |
| [Site archive](https://drive.google.com/file/d/10XJanochteuplzZ9nZjLre8_k7yeSPq0/view) | `10XJanochteuplzZ9nZjLre8_k7yeSPq0` | `0B8rPA87arommNGtUNHBMVFBDdVkzVkxOT21SY2QrY3J3NVhJPQ` | 2,965,281 | `44319562002c39184f6402a118f94894a253e9ef77abf39017b6baebbfdbfaf4` | **yes**: 55 files, all equal to the manifest inventory |
| [Route manifest](https://drive.google.com/file/d/1Tdsx8yLTAk9kroeOGo8uxNpnRxb7lcpW/view) | `1Tdsx8yLTAk9kroeOGo8uxNpnRxb7lcpW` | `0B8rPA87arommeU1INHNHdGNGVytTVm03TzJob1NWL0JNOFd3PQ` | 25,303 | `6c17f6e9ddb4530ebec61752ff942a8aee93dee20b1181c953eef913b3587d7d` | **yes** |
| [Source ZIP](https://drive.google.com/file/d/1whSEytW8KN24d2DlWVhKN4PxZGBOG5s8/view) | `1whSEytW8KN24d2DlWVhKN4PxZGBOG5s8` | `0B8rPA87arommTm9HMlBVR3N6b2J0Wmgwc1NiWE9hMlRLU3JjPQ` | 27,106,214 | `d43c8680bd0ec0df7457913cd46b79a00cc0f0c104acf97c9fa2278042cc65dd` (04's claim) | **no.** Drive ID, single revision and size match the metadata. The bytes exceed the Drive connector's 10 MB download limit, so the SHA-256 is unverified |

All four files have exactly one Drive revision. Embedded payloads extracted from the chooser:

- `?atlas=n11-0.1.0` = `67be13b8…a1b4` (released Charts Atlas 0.1.0)
- `?atlas=n10-alpha.2-n11-0.1.0` = `9aa76f31…6ff7` (host)
- All 10 historical payloads are byte-identical to the [v11 chooser](https://drive.google.com/file/d/17NSNt_-MDgTSuU2AdbXRqqlZuJRCEMhb/view) `2824e9df…8dfa`. No undeclared payload is present.
- Runtime read from the bytes: React 19.2.0, ECharts `5.6.0-gui3-offline-bridge`.

### What passed (Chromium 158.0.8127.36 headless shell and full, Firefox 155.0)

| Area | Result |
| --- | --- |
| Identity (my script, independent of the harness) | 39/39 |
| Harness v2 matrix, file:// chooser offline | **70/70 passed** |
| Entries `#package=N11` and `#decision=chart-data` | Keyboard reaches the Charts link (`?atlas=n11-0.1.0`); title `GUI3 N11 Charts Decision Atlas (@gui3/charts 0.1.0)`; no alpha label; LineChart code equals the registry; keyboard readout and T table work; reload keeps the route |
| Six recipes | 6/6 render code identical to [charts.registry.json](https://drive.google.com/file/d/1_4mjMAaCds4jrzBut98Z9J9lWxeruV6p/view) `bd73b796…7674` |
| Direct-route reloads | charts and host both reload in a fresh context |
| Historical and unrelated routes | `?atlas=n10`, `?atlas=n11`, `?atlas=n10-n11` and unrelated `?atlas=n09` open and reload; both alpha.1 links remain present from both entries |
| Host grid (extension): rows 0 and 1 × plot and table × 1280 and 320 px × 4 palettes, keyboard entry from both entries | **24/24 cells** |
| Plotted values, row 0 `[0,2,4,null,3,1]` | Zero on the baseline; index 3 has no vertex and the gap stays open; all 5 valid samples are visible |
| Plotted values, row 1 `[1,3,2,4,3,5]` | All 6 samples are on the line |
| Accessible table | Row 0 reads `0.00 · 2.00 · 4.00 · Missing sample · 3.00 · 1.00`; row 1 matches the fixture exactly |
| Escape focus return, staged chooser | **138/138 exact** (42 harness + 96 grid). Each time, `ownerDocument.activeElement` is the same History button node in its own document, with `hasFocus()` true |
| Layout and palettes | No page overflow at 320 or 1280 px; dialog and card stay inside the viewport; entry text ≥5.19:1; focus outline 2 px at ≥5.19:1; ≥3 distinct chart backgrounds across palettes on both surfaces |
| Staged Site from 127.0.0.1 | Asset check 24/24: every expected same-origin asset 200, and each served hash equals the manifest |
| Hosted keyboard pass | 27/27: stable links from both entries land on `/n11-charts-atlas-0.1.0.html` and `/n10-n11-chart-detail-0.1.0.html`; host rows 0 and 1 plus a reload give **30/30 exact Escapes**; `?atlas=` keys land on their pages with the hash kept |
| Network | **0 external requests and 0 page or console errors** across every run. The only requests were the file:// chooser itself and same-origin Site assets |

These counts are staged-acceptance results on the r1 chooser and Site. They are not the Iteration 0001 75/75, which were direct-host preflight results on `host-offline.html`.

### What is blocked and what I need from Executor 04

ID-STAGED (source half) is blocked. Under the matrix's decision rule, a blocked identity check holds acceptance. The fix touches no tested bytes:

1. Upload a connector-downloadable, byte-identical copy of `GUI3-Atlas-Iteration-0002-r1-Source.zip` to [Slot 04](https://drive.google.com/drive/folders/10yjwsT4cvEKtBrVnzIVArTV3DjYR-r3K), e.g. `split -b 9m` parts.
2. List each part's SHA-256 and the whole-file SHA-256, `d43c8680…65dd`.
3. Do not rebuild, re-zip or replace `1whSEytW…`.

On receipt I will:

1. Reassemble the parts and confirm `d43c8680…65dd`.
2. Confirm the ZIP's built chooser equals `e54f600a…9858`.
3. Reissue this record as ACCEPT for the chooser, Site, manifest and source above. No browser rerun is needed, because the tested bytes are unchanged.

Until then:

- Do not repoint any Dev or Latest link to the r1 source or chooser.
- Do not file the r1 bytes under Dev as accepted.
- No live Site deployment is authorized either way. Site v11 `b2133a98…` stays live.

### Scope of this decision

- **Data:** the shipped fixture only (rows 0 and 1 above).
- **Renderer:** SVG, React 19.2.0 + ECharts `5.6.0-gui3-offline-bridge`. This is bridge-only, not upstream Apache ECharts 5.6.0.
- **Delivery:** the offline chooser and the staged Site on 127.0.0.1. It does not cover the live Site.

---

## F-1 (run separately; known bridge defect, not a regression)

The probes are test inputs built from the staged host payload `9aa76f31…6ff7` with a single row-0 literal edit. They were opened from disk offline in all three engines.

| Input | Row 0 values | Invisible samples | SVG path | Table |
| --- | --- | --- | --- | --- |
| Shipped host (`9aa76f31…`) | `[0,2,4,null,3,1]` | **none: pass** | `M52.0 241.1L142.8 134.0L233.6 26.9M415.2 80.4L506.0 187.6` | correct |
| Reproducer probe `e80e0c05…8adc` (same hash as the [F-1 reproducer](https://drive.google.com/file/d/1qz94aAuMD6A1eOS1GLOf1BFcx6sDCEVP/view)) | `[0,2,4,null,3,null]` | **index 4** | `…M415.2 80.4` (bare move-to), 0 markers | `3.00` shown |
| New probe `c388bf51…da71` | `[0,null,4,null,3,1]` | **indexes 0 and 2** | `M52.0 241.1M233.6 26.9M415.2 80.4L506.0 187.6` | `0.00`, `4.00` shown |
| Historical v11 host (unchanged bytes `ea5a8225…6f02`) | `[0,2,3,null,2]` | index 4 (known since r2) | `…M506.0 98.3` | correct |

- **Defect shape (bridge SVG renderer):** any isolated valid sample, meaning a run of one bounded by `null` or the series end on both sides, is drawn as a bare move-to with no stroke and no symbol. It can be leading, interior or trailing, and can be the zero value. The accessible table still exposes the value.
- **Shipped fixture:** its runs are 3 and 2 samples long, so it is unaffected. It shows **no regression**, which keeps F-1 nonblocking for this fixture.
- **Labelling:** host labels, evidence and index text must describe missing-sample handling as verified for this fixture shape only.
- **Owners:** renderer provenance is with Executor 01, the host label with Executor 02.

---

## B · Perfetto reference bundle r1: HOLD (changes required)

**Bytes reviewed:**

- [perfetto-reference-bundle-r1.zip](https://drive.google.com/file/d/1nVOuCkcXv77EENdXz2YOm3O5wVVVR4Xs/view) (13,384 B, `04f4a7afa74b5e9fa64e6ab8005f9ea3254695ccf3f1f69cd93714c576d252ec`)
- Its members: README `0509baaa…f60c`, capture-manifest `9f3eb13f…34c1`, trace `0372601f…d389`, proposed-catalog-entry-r1 `0c721227…76a7`

All match Executor 02's [handoff](https://docs.google.com/document/d/1v0HUKf4Z4Wc8dNRVou_y0I6YrXo3jf9EiiEOhd8xRgg/edit). At review, the [catalog](https://docs.google.com/document/d/18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E/edit) was untouched (2026-11-29T09:50:12Z) and [refs/apps](https://drive.google.com/drive/folders/1niaGI9fqRYDaPtK-mNX4TWACaE5YUqiH) was empty.

### Capture provenance

The bundle is honestly labelled **documentation-only**:

- No screenshots were generated.
- The four slots are recorded as `omitted_documentation_only`.
- Viewport, zoom, palette, geometry and DOM focus are recorded as `unmeasured`.
- The synthetic trace is marked never loaded.

The assignment's fallback permits this. The trace is valid Chrome JSON with identifiable slices (`FrameCommit#0`, `event_index: 0`).

### Observed vs documented vs inferred

Verified verbatim against the cited pages:

- **Supported verbatim:** 16 of 20 claims. That count includes the docs' silence on focus and narrow width, which the bundle states correctly. A 17th (v59.1 release date) holds with a nuance: the release header reads 27 Oct, and the asset timestamps read 2026-10-26Z. The supported claims include:
  - Escape or an empty-space click clears the selection.
  - Q toggles the tab drawer.
  - `.`/`,` move between adjacent slices; F fits; R converts to an area selection.
  - The command palette opens with Ctrl/Cmd+Shift+P or `>`.
  - Details appear in the Current Selection tab.
  - `switchToCurrentSelectionTab` defaults to `true` and `scrollToSelection` to `false`.
  - `omnibox.prompt()` resolves to `undefined` on Escape.
  - v59.1 is commit `1e9c61e`.
- **Not as stated in the source:** the three items below, which R-1 to R-3 correct.

### Required corrections for r2

| ID | Where | Problem | Required change |
| --- | --- | --- | --- |
| R-1 | README §3 row 04, §4 "Reclaim timeline space without pan/zoom drift", N12 takeaway "Q toggles … without disturbing timeline pan/zoom" | Attributed to the Perfetto UI guide, which says only "Press 'Q' to toggle the tab drawer." Preserving time span and scroll is an inference | Mark it as inferred or unverified, or remove it. Do not let the takeaway's premise rest on it |
| R-2 | README §1, §3 rows 01 and 04: "collapsible left sidebar (v57.1)" | The v57 blog (2026-07-02) says "the sidebar is collapsible" inside the query-results-grid bullet. That is not established as the left navigation sidebar, and it is not v57.1 release notes | Quote it as written and attribute it to the v57 blog, or drop it |
| R-3 | README §2 trace source: "Open Android example / Open Chrome example" | The labels are not in the source. It says "Click one of the examples in the 'New Trace' section of the sidebar" | Use the documented wording, and state that no trace was loaded |
| R-4 | Takeaway: Perfetto "provides no per-item DOM focus return target" | The docs are silent on focus; the README itself marks it `unmeasured` | Rephrase as "focus behaviour is not documented (unmeasured)" |

### Advisory (does not block)

- **A-1. Live capture is possible here.** `https://ui.perfetto.dev` returned HTTP 200 from this reviewer's container on 2026-11-30, so the "unavailable" limit is specific to slot 02's VM. The planner may schedule a live capture pass: the four PNGs and the measured metrics.
- **A-2. Catalog placeholders.** Catalog edits A and B in r1 use the placeholder `FILED_REFS_APPS_FOLDER_URL`. The superseded draft used `http://filed_refs_apps_perf_folder_url`. Substitute the real filed folder URL and reopen it in the readback.
- **A-3. Escape precedence in the takeaway.** State what Escape means while an N09 inspector field is being edited at 1280 px split mode. For example: N09 consumes the first Escape, and MasterDetail's focus return applies after that. Without it, the N13 test could contradict N09 behaviour.

### N12 acceptance test

N12-MD-TAKEAWAY-001 is testable and consistent with [PAT-REQ-002](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit), which requires preserving selection identity, scroll and expansion across resize, dock and density changes. It extends that requirement with the shared focus-return rule. Its assertions are deterministic:

- `selectedId === 0` is preserved.
- `ΔscrollTop === 0`.
- Page overflow is 0 px at 320 px.
- After Escape, focus is on the exact invoking control, with `hasFocus()` true, at 1280 and 320 px in four palettes.
- Re-invoking the control reopens id 0.

It still needs R-1 and R-4 fixed in its premise, and A-3 is recommended.

**Next action (Executor 02):** issue r2 with R-1 to R-4 (bytes and hashes) and post it to Slot 02. I will review the r2 diff and issue a hash-bound decision. Do not file to refs/apps or edit the catalog before that pass.

---

## Executor 01 index diff: PASS with two required corrections

Reviewed [index-diff.md](https://docs.google.com/document/d/1Rl3lRWQgb9vpSGujFffEhEnVCezmTrr56pSyvG_fFQ4/edit) and [evidence-ledger.json](https://drive.google.com/file/d/1WZuQvT-VMvPB9P9Pi3fxSBbTYDRwvfXd/view) (`3b9248ee…c9d7`).

What I verified:

- **Before columns.** Every "before" label and target matches the live [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) and [Release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit). Both are unmodified since 2026-11-29T14:16Z and 14:14Z, at the revisions Executor 04 recorded.
- **N10-only finding.** The Latest index "Download the offline decision Atlas" link does target the N10-only chooser. I confirmed `b0cb2273…91ae3` (5,258,892 B, 8 pre-N11 routes) and source `39e3dcc4…ba46`.
- **Ledger.** Its hashes equal mine for the demo, registry, host, v11 chooser, N10-only pair and F-1 reproducer (7/7).
- **Preservation.** Both historical chooser/source pairs are retained, no URL is removed, and the pin and both M6 gates are unchanged.

Required before Executor 04 applies the diff:

- **C-1. Browser versions.** The new N11 integration sentences (Dev §2.2 and Latest §3.2) say "passed offline in Chromium and Firefox". Name the accepted engines, Chromium 158.0.8127.36 (headless shell and full) and Firefox 155.0, and link this replay.json. Do not cite Executor 04's preflight versions (158.0.8127.0 / 146.0.1) as acceptance.
- **C-2. Fixture and F-1 wording.** "Verified on the shipped two-segment Row 0/1 fixture" is inaccurate: row 1 is one segment. Write "verified for the shipped fixture, row 0 `[0,2,4,null,3,1]` and row 1 `[1,3,2,4,3,5]`, SVG bridge". Also widen F-1 from "isolated valid post-gap sample" to "any isolated valid sample (leading, interior or trailing, including a zero value)".

Also, the placeholders `<NEW_DEV_CHOOSER_HTML_URL>` and `<NEW_DEV_CHOOSER_SOURCE_ZIP_URL>` stay unfilled until Decision A is ACCEPT.

---

## Remaining checks and carried-forward items

- **Atlas:** the Source ZIP byte check is pending Executor 04. Source rebuild parity was not attempted because the bytes were unavailable.
- **Gates:** M6-Charts and M6-Table remain **open**.
- **Upstream ECharts:** the Apache ECharts 5.6.0 replay is blocked at slot 01. F-2 (alpha.1 labels in packed docs) is open and nonblocking.
- **Untested:**
  - native Code-OSS and auxiliary windows
  - physical 60 Hz cadence
  - manual screen reader
  - approved visual baseline
  - OS forced colors
  - the signed-in live Site. Site v11 is live with custom owner-only access, and no deployment was authorized.

## Handoff links

- **Executor 04:** see Decision A, "What is blocked". Upload to [Slot 04](https://drive.google.com/drive/folders/10yjwsT4cvEKtBrVnzIVArTV3DjYR-r3K) and I resume in [Slot 03](https://drive.google.com/drive/folders/185b2O2pg_Tj_qmmg3VQUGzatQJsxvLHM).
- **Executor 02:** see Decision B, R-1 to R-4. Post r2 to [Slot 02](https://drive.google.com/drive/folders/1WyWhz2G945gq_t1_gpu_e_4rF1vkBq7W).
- **Executor 01:** C-1 and C-2 above.
- **Planner:**
  - this file and [replay.json](https://drive.google.com/file/d/1va_nAUvLokRp8I42K6HTMw_zI8X77cjX/view)
  - option A-1: schedule a live Perfetto capture
  - no Site publication instruction is outstanding from this slot
