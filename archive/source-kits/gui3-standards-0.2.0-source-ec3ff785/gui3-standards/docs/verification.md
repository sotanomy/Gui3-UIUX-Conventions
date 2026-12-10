# Release verification · 0.2.0

The package and browser checks below ran on 27 November 2026 with Node 24.22.3, npm 11.19.1 and standalone Chromium 143.0.7499.0. The comparison sources were the supplied N00 graph, Code-OSS 1.140.0, GUI3 App Icon Atlas 6.3.0 and the compact table contract. Measurements of rendered geometry use CSS pixels.

## Packages and source contracts

| Check | Observed result |
| --- | --- |
| Graph and source parity | The 17-node graph passed strict validation. Both installed manifests matched their graph identities and edges. All 20 N01 geometry metrics and their 36 numeric mode cases matched N03. Seven atlas measurements and eight canonical glyphs matched N02. |
| Offline install and imports | Both 0.2.0 npm archives installed into a fresh consumer with an empty cache and an unreachable registry. Public imports resolved. All 94 names across eight groups agreed in CSS, ESM, TypeScript declarations, the registry and editable DTCG sources. The 0.1.0 public names and standalone defaults were preserved. |
| CSS size | The emitted `dist/tokens.css` measured **17,154 bytes raw** and **2,350 bytes with gzip level 9** using Node zlib. The plan limits are 20,000 and 4,000 bytes, respectively. The measurement covers stylesheet bytes. Target-machine rendering time requires a separate profile. |
| Invalid changes | Thirteen isolated mutations were rejected. Cases covered spurious dependencies, invalid axes, reversed density, incorrect provenance or glyphs, stale CSS, unsupported DTCG units and invalid host fallback metadata. |

## Rendered geometry and accessibility

| Check | Observed result |
| --- | --- |
| Independent geometry axes | Four fallback themes × three content densities × two rail settings × two tab settings gave 48 profiles. Each of the 20 N01 metrics matched in the feature root and in an independently configured body-level portal root, for **1,920 computed-value comparisons**. |
| Inheritance and scoping | All **55 individual host-variable bindings** passed precedence checks, including ordered fallbacks and the small/status font aliases. A shadow root and a separate iframe document each resolved their installed scope. A probe outside the GUI3 root inherited no GUI3 role. |
| Text contrast | Forty declared opaque text–surface pairs across four standalone palettes gave **160 comparisons**. The minimum was **4.510561:1** for Light+ status foreground on status background (`#ffffff` on `#007acc`), above the 4.5:1 floor. Custom host themes and component states need their own rendered checks. |
| System preferences | With forced colors active, seven sampled roles resolved to their system colors in all four themes. Reduced motion set all three timing roles to 0 ms. |
| Pane width and filter/sort | The actual compact toolbar stayed on one 40 px row at widths **320, 529, 530, 531, 734, 735, 736 and 1,020**. Search and five commands fit at each width. The title shortened through 735 px and labels collapsed through 530 px. For four interactions at each width, all **32 Filter/Sort cycles** preserved the table header’s top coordinate on open, apply and dismiss. Active counts and Escape focus restoration passed. |
| Other toolbar actions | At 320 px, comfortable and touch toolbars measured 44 and 52 px. Search, grouping, column visibility and reset worked on the four-signal fixture. A narrow viewport preserved outer document width. |
| Print guide | The tagged PDF rendered on three A4 landscape pages. All text was within page bounds. Both toolbar drawings measured 320 × 40 px and all ten source links were present. |

## Repeat the package and toolbar checks

1. Run `npm run check` in each source folder. In the N03 folder, `npm run check:pack` also checks the tarball through its public entry points.
2. From N01, run `node scripts/check.mjs ../gui3-tokens/tokens/geometry.dtcg.json`. Append the local N02 atlas source directory to compare the glyphs and atlas measurements.
3. From N01, run `node examples/workbench-reference/build.mjs`, then `python examples/workbench-reference/check-ribbon.py` with Python Playwright and Chromium installed. The browser test accepts `--chromium PATH` for an existing executable.

## Open checks

| Owner | Evidence still needed |
| --- | --- |
| N15/N16 host integration | Exercise docking, focus return, theme and density changes in a real auxiliary Electron window. Close one split and verify disposal, retained selection and the lifetime of the other split. Review the native fork diff against the contribution-directory policy. |
| Downstream consumers | Record each deployed view’s zero-shift measurements and keyboard results with localized labels, its actual theme overrides and its expected data volume. N04 owns enforcement by the downstream lint package. |
| Performance and product owners | Profile the production view on the target machine with representative data. Record project decisions for the M0 and M2 gates against the reviewed version. Browser and package evidence can support those decisions. |

The [N01 conformance matrix](conformance.md) maps each requirement to its owner. The [N01 standards plan](https://docs.google.com/document/d/1UEafUTq-jz0zLRmpVitMIPSH-Gcc5GqQMvdEgwY_JeM/edit) and [N03 tokens plan](https://docs.google.com/document/d/1dpFdbsIZ-p-CmT51RNIjpWRs88HqjvKamzUwU4oojks/edit) define the requested release criteria.
