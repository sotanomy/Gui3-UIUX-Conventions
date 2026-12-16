# Studio density and control placement

Use Code‑OSS for workbench chrome and the GUI3 icon catalog for artwork. For the controls a GUI3 tool owns, choose a size by the job it performs. A register grid needs short, repeatable rows. A numeric inspector needs enough room for a value and its unit. A command that changes the active tool needs a stable, discoverable location.

## Measurements from published design systems

| Published role | Measurement | How to apply it |
| --- | --- | --- |
| Spectrum small compact table row, desktop | 24 CSS px | A comparison point for tightly set data. GUI3 uses 24 px for a read-only telemetry line and 32 px for a compact interactive table row. |
| Spectrum medium compact table row, desktop | 32 CSS px | A reference for a row with editable fields or additional controls. Spectrum also uses 32 px for its default small desktop table row. |
| Spectrum high-density panel inset | 12 px | A reference for panel-level padding. Measure nested rows from their own container once. |
| PhotoCraft Pro compact UI type | 12 px | A reference for supplementary labels. Share the host UI family and scale so a user’s font preferences carry through. |

The measurements above describe specific source components. GUI3’s package defines the shipping dimensions for each role. For example, the two Spectrum row heights do not define the height of a native Explorer row, and the Spectrum desktop table values have separate mobile counterparts. [Spectrum table tokens](https://opensource.adobe.com/spectrum-design-data/tokens/table/) · [Spectrum container guidance](https://spectrum.adobe.com/foundations/layout-and-structure/containers) · [PhotoCraft design system](https://github.com/storytold/photocraft/blob/main/docs/ui-design.md)

## Applying the patterns to an engineering view

| Where | GUI3 behavior | Acceptance example |
| --- | --- | --- |
| Toolbar | Use the existing icon for each command. Group related actions, close the space between them in compact mode, and route lower priority actions into a labeled overflow control. Preserve readable type and glyph sizes. | Narrow a pane until the toolbar overflows. Its primary action and overflow launcher stay on the same line. Every moved command still has an accessible name and a keyboard route. |
| Data grid | Reserve separate width for numeric data, units, and per-row actions. Align numeric values consistently and retain digit width as values change. Keep focus, row selection and active commands visually distinct. | Select a row, focus a cell, and reveal its contextual action. Adjacent numeric columns stay aligned before and after the action appears. |
| Inspector | Put fields sharing one operation into a section with aligned labels and controls. Bound the label column; show the full accessible name when a long label elides. | Narrow the inspector and try a long localized label. It cannot cover the value, unit or action. Full text is available on keyboard focus as well as hover. |
| Docked tool | Keep the selected item and tool state independent of where the pane is hosted. Let the host supply sidebars, tabs and focus routing in an extension. | Move the tool between a secondary sidebar and an editor tab in a build that supports both. The same item remains selected and its inspector still refers to that item. |
| Coarse pointer | Give interactive targets extra room independently of the painted glyph. Put each hover-only action on a focusable or directly invokable path. | With touch emulation, select a row and activate its action without triggering the adjacent row. Test actual target rectangles and any relied-upon spacing or equivalent-control exception. |

Adobe documents compact action groups and a collapse mode that moves actions into a menu as available width decreases. PhotoCraft documents theme-owned widget colors, reusable field/section primitives, bounded translated labels and multi-theme visual checks. Claude Code’s VS Code extension documents docking in either sidebar or the editor and adopting host chat font settings. The table above applies those patterns to GUI3. [Spectrum action groups](https://react-spectrum.adobe.com/v3/ActionGroup.html) · [PhotoCraft design system](https://github.com/storytold/photocraft/blob/main/docs/ui-design.md#rules) · [Claude Code in VS Code](https://code.claude.com/docs/en/vs-code#choose-where-claude-lives)

WCAG 2.2 SC 2.5.8 specifies a minimum pointer target of 24 × 24 CSS px with defined exceptions. Adjacent 22 px full-width clickable rows on a 22 px pitch do not satisfy the spacing exception simply because they are wide. A 16 px glyph may sit inside a larger button. Test the interactive element’s bounding box. The 44 × 44 threshold belongs to the separate enhanced criterion. [W3C target size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

## Desktop review references

Microsoft’s compact desktop spacing guidance supports denser keyboard-and-mouse views. Fluent recommends reserving primary emphasis for the single most important action in a layout. VS Code scopes view and context-menu actions to their resources. GUI3 applies these patterns through its own size roles and the [professional desktop checklist](pro-desktop-checklist.md). [Windows compact sizing](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/compact-sizing) · [Fluent buttons](https://fluent2.microsoft.design/components/web/react/core/button/usage) · [VS Code views](https://code.visualstudio.com/api/ux-guidelines/views)

## Implementing a change with Ponytail

1. Identify the actual consumer and its owner. A new numeric control in the inspector belongs to the inspector. Changes to the Activity Bar belong to the shell. Check existing call sites and exports before adding a token.
2. Reuse the existing role and GUI3 artwork if they express the same purpose. Use host-provided controls or platform CSS where the surface already supports them. Record a new role only when an actual consumer needs a distinct behavior.
3. Modify the authoritative value once. Exercise the publicly supported import and verify the rendered result. When generation or selection logic changes, leave a small regression check that fails on the original defect.
4. Review the narrowest supported width, a long label, keyboard focus, touch access and the available themes. Record any environment that still requires a host-level check.

Ponytail’s guidance concerns implementation scope, reuse and verification. It supplies no icon drawing grid or workbench dimensions. [Ponytail engineering guidance](https://github.com/DietrichGebert/ponytail/blob/main/AGENTS.md)

The [inside-page desktop standard](inside-pages.md) adopts the Craft framework's compact size set and keyboard conventions and PhotoCraft's panel and dialog layout rules for the content of GUI3 pages. It lists what GUI3 left out and why. [Craft framework](https://github.com/storytold/craft-libs/blob/main/docs/craft-framework.md) · [Craft compact sizes](https://github.com/storytold/craft-libs/blob/main/crates/theme/sizes/compact.json) · [PhotoCraft panel and dialog layout](https://github.com/storytold/photocraft/blob/main/docs/ui-design.md)
