# N01 release verification · 0.3.0

This verification covers the 27 November 2026 N01 development delivery against the supplied N00 graph, N02 atlas 6.5.0 and N03 0.3.0. The portable page and PDF used standalone Chromium 143.0.7499.0. Package checks used Node 24.22.3 and npm 11.19.1.

| Check run for 0.3.0 | Observed result |
| --- | --- |
| N00 identity and graph | The 17-node graph passed strict validation. The N01 manifest matched the starter’s N01 template, including zero dependency edges and gate M0. |
| Compatibility with N01 0.2.0 | The two contracts have identical `metrics`, `metricUsage` and `tableToolbar` records. All 20 roles and 36 default/variant measurements agreed with N03 0.3.0. |
| Source pin and schema | The archived N02 ZIP matched the SHA-256 in `iconAtlas.sourceArchiveSha256`. The v6.5.0 source check matched three DTCG dimensions, four fixture dimensions, font-family aliases, eight command glyphs and three engineering placements. It cross-checked each placement’s ID, codepoint, catalog license label, path hash and Iconify body. |
| Artwork comparison | Compared the v6.4.0 and v6.5.0 glyph manifests by slug. Across 1,300 records, 15 chip paths and their optical-ink metadata changed. IDs, codepoints, slugs and aliases matched. The `blank` record intentionally has no drawable SVG. |
| Rejected changes | All seven N01 unit tests passed. Seven additional mutations of the actual v6.5.0 source were rejected, covering stale release, grid value, status glyph size, nonzero overlay shift, stale composite, swapped DTCG codepoint and a hard-coded fill color. |
| Installable package | The packed N01 tarball installed in a fresh local consumer with an empty npm cache and offline mode. The two public JSON exports resolved and the installed source check worked against the supplied atlas and sibling geometry. |
| Standalone specimen | Its inline stylesheet matched all 17,201 bytes of N03’s generated CSS. The subset contains 30 exact source paths. The regular and compact rail glyphs measured 24/16 px; document/close glyphs measured 16/12 px; status and table glyphs measured 14/16 px. The ten surfaces were exercised in Chromium. |
| Responsive command bar | Tested pane widths of 320, 529, 530, 531, 734, 735, 736 and 1,020 CSS px. The 40 px Compact ribbon retained search and all five triggers. Across 32 Filter/Sort cycles, opening, applying and dismissing each popover produced a 0 px change to the table header’s vertical coordinate. Escape focus restoration, other commands and three content densities passed. |
| Printed guide | Four tagged A4 landscape pages, 230,410 bytes. The guide contains 12 exact source glyph bodies. Page text and diagrams were checked for clipping. Its 12 links are present. The authored rail cell and compact ribbon measured 48 × 48 and 320 × 40 CSS px. |

## Reproduce

1. From N01 run `npm run check`. Run `node scripts/check.mjs ../gui3-tokens/tokens/geometry.dtcg.json PATH_TO_N02` and `node scripts/check-atlas-regressions.mjs PATH_TO_N02` against the extracted 6.5.0 source.
2. From N01 run `node examples/workbench-reference/sync-atlas.mjs PATH_TO_N02` and `node examples/workbench-reference/build.mjs` after building the sibling N03 stylesheet. Open `examples/GUI3-Workbench-Reference.html` directly. Run `python examples/workbench-reference/check-ribbon.py` with Python Playwright and Chromium installed. Use `--chromium PATH` to choose an existing executable.
3. Pack with `npm pack` and install the resulting archive in a clean consumer. Read `@gui3/standards/workbench.json` and `@gui3/standards/node.graph.json` through the published exports.
4. Use `guide/README.md` to reproduce the PDF. The [conformance matrix](conformance.md) identifies each requirement and its owner.

N03 owns its current registry, theme, portal, contrast and host-binding reports. The 0.2.0 records described a 94-role registry and atlas 6.3.0. Those numbers describe that earlier release.

## Open checks

- N15/N16 own live Code-OSS docking, auxiliary Electron window focus/theme propagation, disposal of one of two concurrent editors and native host parity.
- Downstream views need their own checks at actual data volumes, widths, zoom, custom theme colors and localized label lengths. The new optical-ink fractions come from N02's catalog. Human small-icon recognition testing and production hardware performance are separate evaluations.
- M0 and M2 acceptance remain decisions for the project owners.
