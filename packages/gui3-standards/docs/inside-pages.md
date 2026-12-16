# Inside-page desktop standard

An inside page is what a GUI3 feature draws after the shell: the content of an editor tab, a side bar view, a panel or an atlas studio. The [workbench view standard](workbench-standard.md) decides where a feature lives. This page decides how its content looks and behaves once it is there.

Build inside pages as a desktop application, not as a web page. A user who works in a register map, a waveform or an inspector for hours needs dense rows, small exact controls, a label column, menus and keys. Big padded buttons, hero headings, cards and the default utility-CSS spacing scale belong to marketing pages and phone layouts, and they push the data off the screen.

The rules below adapt the storytold Craft apps (PhotoCraft, GridCraft and the shared `craft-libs` design system). Those apps are pure-Rust desktop editors with one size system for every panel and dialog. [What GUI3 took and what it left](#what-gui3-did-not-take) is listed at the end.

## Turn on the dense page density

Set `data-gui3-density="dense"` on the `.gui3-root` that holds the page. Dense changes only the content-density roles, so the title bar, Activity Bar, tabs and status bar keep their own settings. Page code reads the same `--gui3-*` variables at every density and never writes the numbers itself (GUI3-LAW-004).

| Role (`--gui3-…`) | Dense | Compact (default) | Comfortable | Touch | Dense source |
| --- | ---: | ---: | ---: | ---: | --- |
| `control-height`: field, select, button | 24 | 28 | 32 | 44 | Craft compact `size.control.md` |
| `table-row-height`: interactive list or table row | 24 | 32 | 36 | 44 | Craft compact `size.row.item` |
| `table-header-height` | 24 | 28 | 36 | 44 | one control height, as a Craft table header |
| `toolbar-height`: page toolbar | 32 | 40 | 44 | 52 | 24 px controls with a 4 px band above and below |
| `action-target-size`: icon button, row action | 24 | 24 | 32 | 44 | Craft `size.button`, WCAG 2.2 minimum target |
| `row-height`: tree row | 22 | 22 | 32 | 44 | unchanged; matches the native tree |

Dense is the default choice for a new inside page on a desktop with a mouse and keyboard. Keep Compact where a page already ships at Compact and its fixtures depend on it. Offer Comfortable and Touch as the user's choice, never as the page's look.

Two values stay fixed in every density: a read-only telemetry line uses `--gui3-data-line-height` (24), and a splitter's grab band is `--gui3-splitter-hit-size` (6).

## Page anatomy

A page has at most four regions, in this order. The editor tab already names the page, so the page draws no title block of its own.

| Region | Height or width | Holds | Rules |
| --- | --- | --- | --- |
| Page toolbar | `toolbar-height` | The commands and options of the active tool or dataset | One line. Icon buttons and short selects first, Search and Filter next, More at the end. It overflows into More; it never wraps to a second line ([table fit rules](workbench-standard.md#fit-a-table-into-a-split)). |
| Data plane | The rest of the page | Table, tree, canvas, waveform, document | Fills the room left. It scrolls inside itself and owns horizontal overflow. No outer page scroll. |
| Inspector | `inspector-width` (280), user-resizable | Properties of the current selection | On the reading end of the data plane, behind a splitter. Bound to the same selection ID. Collapses before the data plane shrinks below its least width. |
| Readout line | `data-line-height` (24) | Counts, the current value under the pointer, zoom, a background job's progress | Short text and a progress bar. Lengthy messages go to the Problems or Output panel. |

Leave out: a page heading above the toolbar, an introduction paragraph, a centred column with a maximum width, a card per record, a sticky footer of action buttons, and a floating action button.

## Spacing and type

Spacing uses the 4 px base of the space scale. Pick the role by what the gap separates.

| Gap | Token | Value |
| --- | --- | --- |
| Inside a control, or between a glyph and its label | `space-1` | 2 |
| Between icon toggles of one group, between a label and its unit | `space-2` | 4 |
| Between rows of a list of fields; between two groups of a toolbar | `space-4` | 8 (row pitch 24 + 8 = 32) |
| Panel and inspector inset on both sides; between two controls sharing one row; after a section | `space-5` | 12 |
| Dialog body inset | `space-6` | 16 |

Nothing inside a page needs `space-8` (24) or more except the gap around an empty-state message.

| Text | Token | Notes |
| --- | --- | --- |
| Labels, table cells, menu rows, toolbar text, readouts | `font-size-small` (12) | The working size of a dense page. |
| Paragraphs, messages, a document's own text | `font-size` (13), `line-height` (18) | |
| Section titles, the inspector's target name | `font-size` (13), semibold | Sentence case. No heading larger than the body. |
| Numbers, addresses, identifiers, timecodes | `font-mono`, `font-size-small` | Tabular figures (`font-variant-numeric: tabular-nums`), right-aligned in a column, unit in its own column. |

Do not write a text size below 12 px. The atlases use 9, 10 and 11 px literals today; a caption that must be smaller needs a caption role in N03 first. Craft uses a 10.5 pt caption and an 11.5 pt label; GUI3 has no such role yet.

## Controls

| Control | Size | Rules |
| --- | --- | --- |
| Push button | `control-height` high, as wide as its label plus `space-3` on each side | `radius-control` corners. One primary (accent) button per page or dialog at most, for the commit action. A text button is for an action that opens something ("New Guide…", "Export…"). Never full width in a toolbar or a page. |
| Icon button | `action-target-size` square, `icon-size` (16) glyph | Tooltip and accessible name from the same translated string. |
| Icon toggle | Same as an icon button, pressed state drawn in the accent | On/off state is an icon toggle, not a text button and not a switch. Related toggles sit in a group with `space-2` between them. |
| Segmented control | `control-height` | One value out of two to five. Icon segments show the label as tooltip and name. |
| Select | `control-height`, trailing chevron | Shows the picked entry. The list takes the field's width. Arrow keys step through the enabled entries without opening it. |
| Number field | `control-height`, 72 px wide by default | Mono, tabular, unit after it. Accepts arithmetic ("+5", "*2"). Arrow keys step, Shift steps ×10. |
| Slider | Always beside a number field on the same value | A slider alone cannot enter an exact value ([input precision](pro-desktop-checklist.md#input-precision)). |
| Checkbox | 16 px box inside a `control-height` row | For a setting, not for a mode that changes the page. |
| Badge or chip | Only for state that changes (Modified, Failed, 3 errors) | Units, file types and constant metadata are plain text ([badges](pro-desktop-checklist.md#density-badges)). |

Disabled controls keep their place and size, so the layout does not jump when they turn on. A read-only value is a muted "Label: value" line that the user can select and copy, not a disabled field.

## Inspector and form layout

Craft draws every panel and dialog with one rule set, so rows line up everywhere. GUI3 adopts it for inspectors, panels and dialogs.

1. **One label column per section.** Labels sit at the start of the row in a column as wide as the section's widest label, bounded so it leaves room for the control. A longer translation elides with "…", and the full text shows on keyboard focus as well as hover. A label never overflows into its control.
2. **Inspector scheme in panels, form scheme in dialogs.** Panel labels have no colon and their controls fill the row to the inset. Dialog labels end with a colon and right-align against their fields.
3. **Every control has a visible label** (a word, a short word, or a glyph such as W, H, X, Y). The accessible name starts with the visible label. A row may hide its label only when it continues the row above.
4. **Controls fill the row.** One control runs from the control column to the inset; two controls split it into equal halves with `space-5` between them. A swatch or an icon toggle keeps its own size. No control in an inspector picks its own width.
5. **Sections** have a disclosure chevron and a semibold title, a 1 px rule above every section but the first, `space-4` after the title and `space-5` after the last row. The open state of each section is remembered.
6. **Row pitch** is one control height plus `space-4`: 32 px in Dense.

## Lists, trees and tables

- A list, tree or table is one Tab stop. Arrow keys move inside it; Home, End, Page Up and Page Down jump. Type-ahead is on where it does not steal tool keys.
- Interactive rows use `table-row-height`, tree rows `row-height`, passive read-only lines `data-line-height`. A row that gains an inline control or selection becomes an interactive row.
- Focus and selection are separate. The focused row has the focus ring; selected rows have the selection fill; an inactive selection keeps a quieter fill when the list loses focus.
- Enter runs the row's default action. F2 renames in place. Ctrl+] and Ctrl+[ (Cmd on macOS) move the focused row in a reorderable list. Delete asks only when it cannot be undone.
- The Menu key or Shift+F10 opens the row's context menu at the row, acting on the invoked row, not on a remembered selection ([command scope](pro-desktop-checklist.md#command-scope)).
- Columns have resize handles, sort on the header label, and a column menu with a numeric width for keyboard users. Numeric columns are right-aligned mono with tabular figures.
- An empty list says so in one muted line with the command that fills it.

## Menus, keys and focus

- Menus are at least `menu-min-width` (200 px) wide so shortcuts line up. Tooltips wrap at `tooltip-max-width` (320 px) and open after `tooltip-delay` (500 ms) on hover or keyboard focus ([overlay geometry](pro-desktop-checklist.md#page-overlay-geometry)).
- Menu rows are `control-height` high and show their shortcut at the reading end. A long menu moves up to fit the window and scrolls only when it is taller than the window.
- Every page command is reachable from a menu or the toolbar, and from the command palette (Ctrl+K). Show its shortcut in both. A command never exists only as a key or only on hover.
- Tab visits every control in a page and only the fields in a dialog. Ctrl+Tab and Ctrl+Shift+Tab move between the page's tabs.
- Escape closes the innermost popup first, then cancels the running gesture, then returns focus to the data plane. During a drag or while typing, Escape restores the value held before the gesture.
- A drag, a typing run or a slider move is one undo step.
- The focus ring (`focus-width`, 2 px) shows for keyboard focus only and is never clipped by a sticky header.
- A pointer press on a splitter or a panel tab leaves keyboard focus where it was, so the document's keys keep working. A splitter reached by Tab moves with the arrow keys.

## Dialogs

- A dialog moves by its title row only and remembers its place and size.
- Footer buttons are equal width, at least `dialog-button-min-width` (84 px), `control-height` high. The accepting button is last on macOS and Linux and first on Windows. Enter activates the accepting button, except in a dialog that deletes or overwrites, which opens on Cancel; Escape cancels.
- The body inset is `space-6` (16). Labels follow the form scheme above.
- A routine adjustment (show a column, change a unit) is a popover or an inline control, not a modal dialog ([modality](pro-desktop-checklist.md#overlay-modality)).
- A long-running job shows a modal progress dialog only when the window must not be used meanwhile; otherwise it shows progress in the readout line with a Cancel action.

## Page states and list editing

- The page toolbar and column headers stay in place while the page loads, is empty or fails. Loading is a 2 px progress line under the toolbar, an empty result says why in one line with one text command, and a failed source shows an inline error bar with Retry while loaded rows stay usable ([page states](pro-desktop-checklist.md#page-states)).
- An editable list is one tab stop. F2 renames in place, Delete removes, Ctrl+] and Ctrl+[ move the selected row, and each move is announced. Dragging stays a second route ([list editing](pro-desktop-checklist.md#page-list-editing)).
- A canvas ruler is `ruler-size` (18 px) thick, and an inspector label column is `label-column-width` (112 px) unless its widest label needs more.
- Canvas tool keys (V, H, M) and its zoom keys (=, -, 0) act only while focus is inside the canvas page. Ctrl+=, Ctrl+- and Ctrl+0 stay with the workbench.

## See every page in the atlas

[Atlas 19 Inside Pages](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/atlases/inside-pages/) (`atlases/dist/Atlas-Gui3-Inside-Pages.html`) shows 23 working inside pages in six Activity Bar families: layout, data, forms, commands, overlays and feedback. Each page opens as an editor tab. The Page notes view lists the rules and checklist IDs the page demonstrates, switches the page between Dense, Default, Comfortable and Touch, and reports the measured control, row and toolbar heights. The Tokens panel tab lists every geometry token the pages read.

## What GUI3 did not take

| From storytold | Why GUI3 leaves it |
| --- | --- |
| The Rust and egui implementation, the `craft-*` crates | GUI3 ships React and CSS under the sovereign `@gui3/*` namespace. Only the rules and measurements were adopted. |
| Pill-shaped push buttons (`radius.button: full` in both Craft size sets) | GUI3 keeps the 4 px control radius (Code-OSS cornerRadius-small) for buttons, which reads as a desktop control next to fields. |
| Craft's 20 px small controls (`size.control.sm`) | Below the 24 px WCAG 2.2 target without a spacing exception. GUI3's smallest interactive target stays 24 px. |
| Text sizes 10.5 and 11.5 pt | N03 has no such role. Adding one is a separate token change. |
| The Lucide and Phosphor icon sets, Inter and JetBrains Mono | `@gui3/icons` is the single icon authority (GUI3-LAW-003); GUI3 uses the host's UI and editor fonts. |
| Photoshop and Excel layout grammar: the Essentials dock order, colon-ended options-bar labels, document tabs reading "name @ 12.5% (RGB/8)", the ribbon and key tips | These follow one reference application each. GUI3's reference is the engineering workbench. |
| The Comfortable size set as the user default | GUI3 keeps Comfortable and Touch as user choices and makes Dense the default for new pages. |

## Review a page

Use the [Inside pages group](pro-desktop-checklist.md#inside-pages) of the professional desktop checklist. Check at a 960 px and a 320 px pane, in a light, a dark and a high-contrast theme, with keyboard only, and with a long translated label.

## Sources

- [Craft compact size set](https://github.com/storytold/craft-libs/blob/main/crates/theme/sizes/compact.json) and [comfortable size set](https://github.com/storytold/craft-libs/blob/main/crates/theme/sizes/comfortable.json): control, row, bar, space and type values.
- [Craft framework, sections 5 and 7 and Appendix A](https://github.com/storytold/craft-libs/blob/main/docs/craft-framework.md): typography roles, dimension scale, keyboard conventions, size roles.
- [Craft component index](https://github.com/storytold/craft-libs/blob/main/docs/components-index.md): the panel, inspector, list, table, menu, dialog and status-bar components the rules above describe.
- [Craft docking](https://github.com/storytold/craft-libs/blob/main/docs/ui-docking.md) and [dialogs](https://github.com/storytold/craft-libs/blob/main/docs/ui-dialogs.md): splitter focus, panel tabs, dialog movement and button order.
- [PhotoCraft UI design system, "Rules" and "Panel and dialog layout"](https://github.com/storytold/photocraft/blob/main/docs/ui-design.md): the label column, inspector and form schemes, facts as text, icon toggles, disabled controls keeping their place.
- [GridCraft UI parity](https://github.com/storytold/gridcraft/blob/main/docs/ui-parity.md): status-bar readouts, dialogs that move by their title, menu and keyboard coverage.
