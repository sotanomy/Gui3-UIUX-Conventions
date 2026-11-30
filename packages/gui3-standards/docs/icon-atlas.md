# GUI3 App Icon Atlas integration

The v6.5.0 source archive ships canonical glyphs and Code-OSS slot fixtures. Its typed icon component, token file and sprite collection describe different parts of the same rendering contract. The following source paths are relative to the [v6.5.0 source archive](https://drive.google.com/file/d/1pUss4WigBN1ZmEEG8g2r_OPljdsKVLKi/view?usp=drivesdk).

| Surface | Glyph | Placement | Source |
| --- | --- | --- | --- |
| Vertical Activity Bar | 24 px | Center in the default 48 px rail cell | `src/templates/slot-density-inspector/parts.ts` |
| Editor tab | 16 px | Place before the document name | Same fixture |
| Tab close / compact slot | 12 px | Select the optical compact variant where available, e.g. `close-compact`. Give the close action its own pointer target. | Same fixture and its `states.ts` |
| Status Bar | 14 px | Pair with the status text and share its foreground | `src/templates/slot-density-inspector/parts.ts`, `slot-status` |
| Toolbar | 16 px | 28 px control in a 40 px row, divider included | `gui3.icon.grid.toolbarRow` and `src/templates/codeoss-compact-40px-toolbar/metadata.ts` |
| Compact table row | 16 px for an action | 32 px single-line row. Wrapped content can grow. | [Compact React Table requirements v2.6.0](https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit?usp=drivesdk) |

The canonical drawing grid is 16 × 16. The atlas's converted Iconify collection exposes those glyphs with a 1200 × 1200 viewBox. Use the supplied viewBox and path intact. Its one-pixel master stroke corresponds to 75 font units. The typed component also accepts 20, 28 and 36 px for other contexts. These values do not define additional default workbench slot sizes.

## Changes from the 6.4.0 catalog

The two source manifests contain 1,300 canonical records with identical slugs, numeric IDs, aliases, codepoints and license labels. Fifteen of the 64 chip-engineering glyphs have new paths and optical-ink values. The current Iconify export contains 1,299 drawable bodies. The catalog’s `blank` record has an empty path. A matching slug or codepoint alone cannot identify the artwork revision.

| Workbench placement | Canonical ID | Atlas slugs and use |
| --- | --- | --- |
| Chip-engineering Activity Bar entry | 1236 · U+F6D0 | `register-database` opens the chip view container. Render at 24 px on the regular rail or 16 px in the host compact rail. A file tree can reuse the same artwork in a 16 px slot. |
| SystemRDL register specification | 1239 · U+F6D3 | `systemrdl-spec` identifies a register specification document in a 16 px tree or editor-tab slot. |
| Address map | 1238 · U+F6D2 | `address-map-table` identifies an address-map view or data object at 16 px. Keep the object name beside it. |

Each composite is one monochrome glyph. The Register Database master combines a full-size chip and a database cylinder in a cutout at the lower right. Its generator uses a 1.18-design-pixel halo in the 16-unit master to clear the underlying chip contours. The result already includes the secondary symbol and gap. Render that final path with `currentColor`, and apply focus, selection or a live count to the owning control. The catalog’s optical-ink fraction for this glyph changed from 0.294 to 0.251. This is the upstream path metadata, separate from the size of the interactive target. See `scripts/codicon_composite_kit.py` and `src/catalog/glyphs.json` in the archive.

The atlas places its summary/download view and chip-engineering view in separate Activity Bar destinations. A collection summary must not occupy a permanent strip above every editor. An extension that hosts the feature inside an existing sidebar or editor inherits the native rail.

### Adapting the 6.5.0 token export

| N01 role | Upstream evidence in 6.5.0 |
| --- | --- |
| Canonical glyph 16 px, compact glyph 12 px, resting toolbar 40 px | `gui3.icon.grid.standard`, `gui3.icon.grid.compact`, `gui3.icon.grid.toolbarRow` in `tokens/gui3-icon-tokens.dtcg.json` |
| Activity glyph 24 px on 48 px rail, status glyph 14 px | `slot-activity` and `slot-status` in `src/templates/slot-density-inspector/parts.ts` |
| Toolbar controls 28 px, filter header shift 0 px | `src/templates/codeoss-compact-40px-toolbar/metadata.ts`; the compact search and sort placements also appear in `parts.ts` |
| Icon font family | `gui3.icon.fontFamily.$value` declares `["AtlasCustomIcons","codicon"]`. N03 exposes the family as `--gui3-font-icon`. The consuming view must load N02’s matching font before rendering a PUA character. |

For a font glyph, read the actual character in `gui3.icon.glyph[slug].$value` or the explicit `$extensions.gui3.codepointHex`. Earlier normalized values such as `"0xF6D0"` have become one-character PUA strings. The optical field is now called `opticalInkDensity`. N01 verifies the new schema against the pinned archive and rejects the old source version.

## Choosing an icon

Resolve the semantic slug against the pinned N02 catalog. Use `src/catalog/glyphs.json` to look up its numeric ID, source family, credit and license. In portable React views pass the resolved ID to the icon adapter. In the Code-OSS host use the registered product-icon ID from the N02 contribution. For a dependency-free offline fixture select only the paths it displays from `public/fonts/iconify-atlas.json`. Preserve the attribution and use `currentColor`. N02 owns the atlas, its codepoints and the WOFF2 distribution.

The table control set maps Search → `search`, Filter → `filter`, Sort → `sort-precedence`, Group → `list-tree`, Display → `settings`, More → `ellipsis`, Inspect → `inspect`, and Copy → `copy`. Give the native button the action name and hide its child SVG from assistive technology. A disabled command, pending operation or selected destination must communicate its state to keyboard and screen-reader users. A non-interactive symbol that has independent meaning needs a text equivalent.

## Dense table control fixture

Use the table's **allocated inline size** for responsive behavior. At 735 px and below, shorten its collection identity. At 530 px and below, replace command labels with glyphs and retain active counts and accessible names. At a 320 px allocation, retain search and every enabled command in one 40 px row. Place query details inside a popover. Capture the table header's top coordinate before opening a filter and after opening/applying it. The expected change is 0 px. Larger touch controls belong in an explicitly separate interaction profile. [GUI3 compact table requirements](https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit?usp=drivesdk)

## Split actions, tabs and keyboard input

The `codicon-action-toolbar` fixture pairs a 16 px primary action with a dedicated 12 px `chevron-down-compact` split trigger. Keyboard users can activate either action. A menu can open with Enter or Space and close with Escape or an outside click. The `line-fill-dock-tabs` fixture uses paired line/fill glyphs for inactive and active dock tabs, with `aria-selected` and an additional selection cue. Use actual paired slugs where they exist.

The `ime-quickpick-palette` fixture defers custom Enter handling while an input method is composing, including Vietnamese and CJK. Keep focus in the modal on open, render the empty state in place, and restore focus to the invoking context on close. The graph's M3 hover-intent and safe-triangle behavior belong to the interaction package. Consumers must still reach every command using keyboard or click.

A native Code-OSS host passes theme and font variables through its shadow host and owns focus delegation. Each split editor instance has an independent mount. Two splits may display the same resource. The graph starter assigns GUI3 mount isolation and the `ownerDocument` portal boundary to the host bridge. [GUI3 fork plan, native hosts and split placement](https://docs.google.com/document/d/1itbKbRSZm4dpidD0KA96j2fTMiSQoRgz32pQ7SIBNMc/edit?usp=drivesdk)

## Fonts and portable views

The archive includes `public/fonts/custom-icons.woff2`, declared as `AtlasCustomIcons` and `codicon`. It uses Inter, Segoe UI, Arial and sans-serif as its UI fallback chain. Its code stack starts with SFMono-Regular, Consolas and Liberation Mono. A host can supply its own UI and editor fonts. The graph assigns offline font distribution to N02.

In the atlas's portable React convention, callers pass a flat readonly props interface and a typed command union. Numeric IDs represent hot-path entities. Subviews receive explicit props and slots and render static elements through keyed maps. Token variables carry visual changes into CSS. Local interaction state lives at the owning region. [Project React component standard](https://docs.google.com/document/d/1Q1isHmvnO0DWUsIUczr6DSvU8DF23mhtl_Kv3SX9P5o/edit?usp=drivesdk)

## Source identity

| Artifact | SHA-256 |
| --- | --- |
| gui3-app-icon-atlas-v6.5.0-source.zip | `4668a2ca8455b77898d51ac201d4bbf973a66d28446fedbd57ee354d162b8d63` |
| gui3-graph-starter.zip | `ceca72271e21801d4e89a87b0cdfa566d4ec28a1bea4e1df8b56954af292b252` |

The [6.5.0 Drive folder](https://drive.google.com/drive/folders/1sw13H8Z7mmgipXKlTmwJMtPaGPBvuGnh) contains the source archive, findings and upstream HTML atlas. The `iconAtlas.placements` records in `contracts/workbench.json` pin the three named path digests. The package’s subset credits identify the included Codicons and MIT chip glyphs.
