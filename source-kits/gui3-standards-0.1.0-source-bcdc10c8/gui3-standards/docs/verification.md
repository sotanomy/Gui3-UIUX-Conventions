# Verification for 0.1.0

The release was checked on 27 November 2026 using Node 24 and standalone Chromium 143. The comparison baseline is the Code-OSS 1.140.0 source. All geometry below is in CSS pixels.

| Check | Observed result |
| --- | --- |
| Supplied N00 graph | Strict validation passed for all 17 nodes, including runtime, peer and development edge checks. Both package manifests match the starter templates. |
| N01, N02 and N03 contract | 36 numeric N01 cases matched N03. Seven icon, toolbar and reflow values matched the atlas DTCG source. All eight command glyphs resolved in the N02 catalog. |
| Packed consumption | Both npm tarballs installed into a fresh offline consumer. N01’s JSON exports resolved. All 94 N03 public token names appeared in the installed CSS, with accessible registry and editable source exports. |
| N03 regeneration and package tests | Generated CSS, ESM, declarations and registry passed the freshness check. All six test cases passed, including contrast checks on the tested text pairs. |
| Browser theme and geometry | 48 combinations exercised four themes, three content densities, two rail modes and two tab modes. 1,920 geometry comparisons passed. Host overrides, sampled forced-color roles and reduced-motion timing were checked in the browser. |
| Interactive reference | All ten subjects and their selectable role measurements were exercised at viewport widths 1440, 768, 520 and 320. The generated HTML contains the distributed N03 stylesheet and opens offline. |
| Compact toolbar | The actual ribbon measured 320 × 40. Filtering four rows to two kept the header at the same vertical coordinate while opening, applying and dismissing. Escape returned focus to Filter. Search, sort, grouping, column visibility and reset worked. |
| Print guide | Three A4 landscape pages rendered. The source links and page bounds were checked in the PDF. |

Run `npm run check` in each source folder. See the N01 README for the cross-package and N02 checks. The source archive includes an optional browser regression test at `examples/workbench-reference/check-ribbon.py`.

The native GUI3 fork and auxiliary-window mount were outside this standalone run. Those checks and human acceptance of the project gates remain open.
