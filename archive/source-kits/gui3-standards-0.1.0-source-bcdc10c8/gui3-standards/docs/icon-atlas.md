# GUI3 App Icon Atlas integration

The v6.3.0 source archive ships canonical glyphs and Code-OSS slot fixtures. Its typed icon component, token file and sprite collection describe different parts of the same rendering contract. The following source paths are relative to the [v6.3.0 source archive](https://drive.google.com/file/d/1XrMAMlHJufIrxqwA4OnBQ9qhvo7PQjLG/view?usp=drivesdk).

| Surface | Glyph | Placement | Source |
| --- | --- | --- | --- |
| Vertical Activity Bar | 24 px | Center in the default 48 px rail cell | `src/templates/slot-density-inspector/parts.ts` |
| Editor tab | 16 px | Place before the document name | Same fixture |
| Tab close / compact slot | 12 px | Select the optical compact variant where available, e.g. `close-compact`. Give the close action its own pointer target. | Same fixture and its `states.ts` |
| Status Bar | 14 px | Pair with the status text and share its foreground | `tokens/gui3-icon-tokens.dtcg.json`, `gui3.icon.size.statusbar` |
| Toolbar | 16 px | 28 px control in a 40 px row, divider included | Same token file, `gui3.icon.toolbar` |
| Compact table row | 16 px for an action | 32 px single-line row. Wrapped content can grow. | [Compact React Table requirements v2.6.0](https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit?usp=drivesdk) |

The canonical drawing grid is 16 × 16. The atlas's converted Iconify collection exposes those glyphs with a 1200 × 1200 viewBox. Use the supplied viewBox and path intact. Its one-pixel master stroke corresponds to 75 font units. The typed component also accepts 20, 28 and 36 px for other contexts. These values do not define additional default workbench slot sizes.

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
| gui3-app-icon-atlas-v6.3.0-source.zip | `00c90d34699b5e898be5c3dde82166a6ac4c8e00cb8a4c45745180b440e11099` |
| gui3-graph-starter.zip | `ceca72271e21801d4e89a87b0cdfa566d4ec28a1bea4e1df8b56954af292b252` |
