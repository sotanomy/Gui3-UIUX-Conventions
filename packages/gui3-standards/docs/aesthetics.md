# Aesthetic rules

A GUI3 view should look as if it shipped with VS Code. [`sotanomy/vscode-rich`](https://github.com/sotanomy/vscode-rich) (`1.152.0`) is the single source of truth for the workbench chrome, Hardpoint seams, the 462 pure upstream `--vscode-*` colour tokens (`tokens.manifest.json`, zero custom tokens), `@vscode/codicons` and VS Code's size registry (`baseSizes.ts`). Other design systems fill only what VS Code leaves open, and their values are translated onto VS Code's before use. Each rule below names the VS Code value it follows, the outside source that agrees or adds to it, and how to check it.

The review items are the [Aesthetics group of the desktop checklist](pro-desktop-checklist.md#aesthetics-source-order). `npm run aesthetics` checks the literal values in atlas sources, and the browser suite checks the labeled Activity Bar's shape.

## Which source wins

| Topic | VS Code says | Other sources | GUI3 rule |
| --- | --- | --- | --- |
| Spacing | Size registry: 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40 px | Fluent 2: a 4 px base with 2, 6 and 10 px for fine work. Apple HIG: group related items, separate groups. | The VS Code ramp. Gaps inside a group are smaller than gaps between groups. |
| Corner radius | xSmall 2, small 4, medium 6, large 8, xLarge 12 px, and a circle | Fluent 2: 4 px by default, 12 px popovers, no rounding on edge-to-edge bars. Apple HIG: concentric corners. | The VS Code ramp. Fluent's 12 px popover becomes VS Code's 8 px; edge-to-edge bars stay at 0, as in both. Strict concentric corners are not adopted, because VS Code does not use them; an inner radius is simply never larger than its container's. |
| Type | 13 px body, 12 px labels and tabs, 11 px secondary, 18 and 26 px headings; weights 400 and 600 | Material 3 and Fluent 2 add more steps and weights. | The VS Code registry and two weights. No letter spacing. Capitals only for 11 px pane headers. |
| Navigation rail | 48 px rail, 24 px icons, a 2 px active marker | Material 3: an 80 dp rail, a 56 × 32 dp pill indicator around the icon only, the label under it. | Icon-only rail as VS Code. The labeled rail takes Material's idea that only the icon carries the highlight, on VS Code's values: a 64 px rail, a 56 × 56 px tile, a square 32 px chip at 6 px radius. |
| Colour | Theme colour roles, one accent | Radix: a 12-step scale from backgrounds through borders and solids to text. | Theme roles only. Radix's order of steps is the model; the values come from the VS Code theme. |
| Depth | Shadow tokens on overlays; borders between parts | Fluent 2 and Material 3 elevate cards and surfaces. | Shadows only on overlays, through tokens. In-flow surfaces are separated by a 1 px border or a background step. |
| Materials | Solid themed surfaces | Apple HIG Liquid Glass: translucent layered material. | Not adopted. |

## Spacing rhythm

- Use only the Code-OSS spacing ramp, through `--gui3-space-*` (2, 4, 6, 8, 12, 16 and 24 px) or `--gui3-wb-spacing-*`. A 1 px offset may only compensate for a border.
- Make proximity show structure: 4–6 px between controls in one group, 8 px from a group to the next field, 12 px panel insets, 16 px between sections and 24 px where a document needs more room.
- **Check:** `npm run aesthetics` reports any literal padding, margin or gap off the ramp.

## Corner radius

| Surface | Radius | Code-OSS token |
| --- | --- | --- |
| Pane, bar, row, tab, anything that touches an edge | 0 | — |
| Small inline mark | 2 px | cornerRadius-xSmall |
| Input, select, text button (`--gui3-radius-control`) | 4 px | cornerRadius-small |
| Icon action, icon chip, menu item | 6 px | cornerRadius-medium |
| Menu, dropdown, hover, dialog, card (`--gui3-radius-widget`) | 8 px | cornerRadius-large |
| Quick Input | 12 px | cornerRadius-xLarge |
| Count badge, avatar | circle | cornerRadius-circle |

An inner radius is never larger than the radius of the surface that holds it. **Check:** `npm run aesthetics` reports a literal radius off the ramp.

## Type

- Sizes come from the Code-OSS registry: 13 px body, 12 px labels and tabs, 11 px secondary text, and 18 or 26 px only for a page heading.
- Two weights: 400 and 600. Emphasis that needs more than 600 needs a different structure instead.
- Keep the font's own letter spacing. Capitals are only for an 11 px pane or section header.
- **Check:** `npm run aesthetics` reports any other weight and any letter spacing.

## Icon and label

- **Inline**, as in a tree row, menu item or button: the 16 px icon comes first, 4–6 px before a 12 or 13 px label, centred on the label's line box within 1 px. The row's highlight spans the row.
- **Stacked**, as in the labeled Activity Bar: the icon sits over the label on one vertical axis inside a square tile, never a wide one. Only a square chip around the icon fills on hover and selection. The labeled Activity Bar is the reference: a 56 × 56 px tile on the 64 px rail, a 32 px chip at 6 px radius, a 20 px icon and one 12 px label on a 16 px line under it. The rules are in [Label the Activity Bar](workbench-standard.md#label-the-activity-bar).
- One icon family (`@gui3/icons`, `currentColor`) and one icon size within a group.
- **Check:** the separated-atlas browser suite measures every labeled Activity Bar tile and chip and fails when either is not square.

## Proportion

- Let the content set the shape. An icon-only target is square: 24, 32 or 44 px by density. A text control is as wide as its label plus padding. A row spans its container.
- Nothing wraps a single glyph at more than 2:1.

## Alignment

- One start edge per region; indent only to show hierarchy.
- Toolbar controls and their icons share one vertical centre.
- Left-align text. Right-align numbers that are compared, with tabular figures. Centre a lone icon in its box.

## Colour and emphasis

- Theme roles only (`--gui3-*` mapped to `--vscode-*`). The laws check rejects raw colours in atlas source.
- Keep most surfaces neutral. At most one control per view takes the accent fill.
- Colour carries state and meaning: selection, focus, severity and links.

## Elevation

- A drop shadow belongs to an overlay, menu, hover, dialog or notification, and comes from an elevation token (`--gui3-elevation-*`, `--vscode-widget-shadow`).
- In-flow surfaces are separated by a 1 px theme border or a background step, so the view still reads with shadows turned off.
- An inset line or a `0 0 0` ring for selection or focus is a marker, not a shadow.
- **Check:** `npm run aesthetics` reports a literal drop shadow.

## What the audit covers

`tools/conventions/aesthetics.mjs` reads every CSS, TS and TSX file in the atlas apps, the atlas framework and the component packages the atlases render. Token references pass; literal spacing, radius, weight, letter spacing and shadows are checked against the ramps above. `npm test` runs it.

The Code-OSS shell replica (`packages/gui3-atlas-framework/core/workbench.css` and `workbench-1150`) is exempt. It reproduces VS Code's own pixels, such as 7 px modern tab corners and the 700 weight of a pane header, and `verify:workbench` measures it against Code-OSS, so there VS Code itself is the rule.

## Sources

- [sotanomy/vscode-rich 1.152.0 · Workbench Hardpoint seams and 462-token manifest (Source of Truth)](https://github.com/sotanomy/vscode-rich)
- [Code-OSS 1.140 size registry (baseSizes.ts)](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/platform/theme/common/sizes/baseSizes.ts)
- [VS Code extension UX · Activity Bar](https://code.visualstudio.com/api/ux-guidelines/activity-bar)
- [VS Code extension UX · Webviews](https://code.visualstudio.com/api/ux-guidelines/webviews)
- [Fluent 2 · Layout](https://fluent2.microsoft.design/layout)
- [Fluent 2 · Shapes](https://fluent2.microsoft.design/shapes)
- [Material 3 · Navigation rail](https://github.com/material-components/material-components-android/blob/master/docs/components/NavigationRail.md)
- [Apple Human Interface Guidelines · Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Radix Colors · Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
