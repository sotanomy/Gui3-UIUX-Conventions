---
name: gui3-rules
description: Find and quote the GUI3 rule, checklist item, law, token or atlas that answers a desktop UI question, with its source. Use when someone asks what the GUI3 convention is for a control, size, spacing, color, layout, density, keyboard or focus behavior, or asks how or why GUI3 does something.
argument-hint: "<question, rule id or words>"
---

# GUI3 rules

The question or rule is: $ARGUMENTS

If that line is empty or still reads `$ARGUMENTS`, take the question or rule from what the user wrote after the command or in their message.

## The GUI3 tools

The measured checks run from a checkout of the GUI3 repository (https://github.com/sotanomy/Gui3-UIUX-Conventions). They need Node 22.13 or newer and nothing installed. Check these two folders in order; the first that exists is called TOOLS below:

1. `tools/conventions` in the workspace, when you are in the GUI3 repository
2. `$GUI3_CONVENTIONS_HOME/tools/conventions`, when the user set that variable to a checkout

If neither exists, or you can't run commands, work from the rules in this skill and say under "Not checked" that the measured checks did not run. Don't clone or install anything unless the user asks. Tell them once that a checkout and `GUI3_CONVENTIONS_HOME` turn the measured checks on.

With TOOLS, answer from the command's output, never from memory:

| The user wants | Run |
| --- | --- |
| the rule for a topic ("toolbar height", "empty state") | `node TOOLS/gui3-conventions.mjs find <words>` |
| one rule in full (`page-density`, `LAW-4`, `control-height`, atlas `19`) | `node TOOLS/gui3-conventions.mjs rule <id>` |
| an answer that needs several passages | `node TOOLS/gui3-conventions.mjs ask "<question>"` |
| the rules for a page not built yet | `node TOOLS/gui3-conventions.mjs suggest --describe "<page>"` |

Without TOOLS, answer from the digest below and the sources it names (in https://github.com/sotanomy/Gui3-UIUX-Conventions).

## How to answer

- Lead with the answer, then the reason from the rule. Give exact values with their token role ("24 px in Dense, `var(--gui3-control-height)`").
- Cite each rule by checklist item ID, law ID or source path. Mark anything you inferred rather than read. If the rules don't cover it, say so and name the closest rule; never invent a value, token or rule.
- GUI3 pages are desktop applications, not web pages: dense rows, small exact controls, a label column, menus and keys. Never suggest big padded buttons, hero headings, cards, a centred maximum-width column or utility-CSS spacing.
- For token roles and their values use the gui3-tokens skill; to review a UI use gui3-review.

## Inside pages

### Inside-page desktop standard

An inside page is what a GUI3 feature draws after the shell: the content of an editor tab, a side bar view, a panel or an atlas studio. The [workbench view standard](workbench-standard.md) decides where a feature lives. This page decides how its content looks and behaves once it is there.

Build inside pages as a desktop application, not as a web page. A user who works in a register map, a waveform or an inspector for hours needs dense rows, small exact controls, a label column, menus and keys. Big padded buttons, hero headings, cards and the default utility-CSS spacing scale belong to marketing pages and phone layouts, and they push the data off the screen.

The rules below adapt the storytold Craft apps (PhotoCraft, GridCraft and the shared `craft-libs` design system). Those apps are pure-Rust desktop editors with one size system for every panel and dialog. [What GUI3 took and what it left](#what-gui3-did-not-take) is listed at the end.

### Turn on the dense page density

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

### Page anatomy

A page has at most four regions, in this order. The editor tab already names the page, so the page draws no title block of its own.

| Region | Height or width | Holds | Rules |
| --- | --- | --- | --- |
| Page toolbar | `toolbar-height` | The commands and options of the active tool or dataset | One line. Icon buttons and short selects first, Search and Filter next, More at the end. It overflows into More; it never wraps to a second line ([table fit rules](workbench-standard.md#fit-a-table-into-a-split)). |
| Data plane | The rest of the page | Table, tree, canvas, waveform, document | Fills the room left. It scrolls inside itself and owns horizontal overflow. No outer page scroll. |
| Inspector | `inspector-width` (280), user-resizable | Properties of the current selection | On the reading end of the data plane, behind a splitter. Bound to the same selection ID. Collapses before the data plane shrinks below its least width. |
| Readout line | `data-line-height` (24) | Counts, the current value under the pointer, zoom, a background job's progress | Short text and a progress bar. Lengthy messages go to the Problems or Output panel. |

Leave out: a page heading above the toolbar, an introduction paragraph, a centred column with a maximum width, a card per record, a sticky footer of action buttons, and a floating action button.

### Spacing and type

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

### Controls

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

### Inspector and form layout

Craft draws every panel and dialog with one rule set, so rows line up everywhere. GUI3 adopts it for inspectors, panels and dialogs.

1. **One label column per section.** Labels sit at the start of the row in a column as wide as the section's widest label, bounded so it leaves room for the control. A longer translation elides with "…", and the full text shows on keyboard focus as well as hover. A label never overflows into its control.
2. **Inspector scheme in panels, form scheme in dialogs.** Panel labels have no colon and their controls fill the row to the inset. Dialog labels end with a colon and right-align against their fields.
3. **Every control has a visible label** (a word, a short word, or a glyph such as W, H, X, Y). The accessible name starts with the visible label. A row may hide its label only when it continues the row above.
4. **Controls fill the row.** One control runs from the control column to the inset; two controls split it into equal halves with `space-5` between them. A swatch or an icon toggle keeps its own size. No control in an inspector picks its own width.
5. **Sections** have a disclosure chevron and a semibold title, a 1 px rule above every section but the first, `space-4` after the title and `space-5` after the last row. The open state of each section is remembered.
6. **Row pitch** is one control height plus `space-4`: 32 px in Dense.

### Lists, trees and tables

- A list, tree or table is one Tab stop. Arrow keys move inside it; Home, End, Page Up and Page Down jump. Type-ahead is on where it does not steal tool keys.
- Interactive rows use `table-row-height`, tree rows `row-height`, passive read-only lines `data-line-height`. A row that gains an inline control or selection becomes an interactive row.
- Focus and selection are separate. The focused row has the focus ring; selected rows have the selection fill; an inactive selection keeps a quieter fill when the list loses focus.
- Enter runs the row's default action. F2 renames in place. Ctrl+] and Ctrl+[ (Cmd on macOS) move the focused row in a reorderable list. Delete asks only when it cannot be undone.
- The Menu key or Shift+F10 opens the row's context menu at the row, acting on the invoked row, not on a remembered selection ([command scope](pro-desktop-checklist.md#command-scope)).
- Columns have resize handles, sort on the header label, and a column menu with a numeric width for keyboard users. Numeric columns are right-aligned mono with tabular figures.
- An empty list says so in one muted line with the command that fills it.

### Menus, keys and focus

- Menus are at least `menu-min-width` (200 px) wide so shortcuts line up. Tooltips wrap at `tooltip-max-width` (320 px) and open after `tooltip-delay` (500 ms) on hover or keyboard focus ([overlay geometry](pro-desktop-checklist.md#page-overlay-geometry)).
- Menu rows are `control-height` high and show their shortcut at the reading end. A long menu moves up to fit the window and scrolls only when it is taller than the window.
- Every page command is reachable from a menu or the toolbar, and from the command palette (Ctrl+K). Show its shortcut in both. A command never exists only as a key or only on hover.
- Tab visits every control in a page and only the fields in a dialog. Ctrl+Tab and Ctrl+Shift+Tab move between the page's tabs.
- Escape closes the innermost popup first, then cancels the running gesture, then returns focus to the data plane. During a drag or while typing, Escape restores the value held before the gesture.
- A drag, a typing run or a slider move is one undo step.
- The focus ring (`focus-width`, 2 px) shows for keyboard focus only and is never clipped by a sticky header.
- A pointer press on a splitter or a panel tab leaves keyboard focus where it was, so the document's keys keep working. A splitter reached by Tab moves with the arrow keys.

### Dialogs

- A dialog moves by its title row only and remembers its place and size.
- Footer buttons are equal width, at least `dialog-button-min-width` (84 px), `control-height` high. The accepting button is last on macOS and Linux and first on Windows. Enter activates the accepting button, except in a dialog that deletes or overwrites, which opens on Cancel; Escape cancels.
- The body inset is `space-6` (16). Labels follow the form scheme above.
- A routine adjustment (show a column, change a unit) is a popover or an inline control, not a modal dialog ([modality](pro-desktop-checklist.md#overlay-modality)).
- A long-running job shows a modal progress dialog only when the window must not be used meanwhile; otherwise it shows progress in the readout line with a Cancel action.

### Page states and list editing

- The page toolbar and column headers stay in place while the page loads, is empty or fails. Loading is a 2 px progress line under the toolbar, an empty result says why in one line with one text command, and a failed source shows an inline error bar with Retry while loaded rows stay usable ([page states](pro-desktop-checklist.md#page-states)).
- An editable list is one tab stop. F2 renames in place, Delete removes, Ctrl+] and Ctrl+[ move the selected row, and each move is announced. Dragging stays a second route ([list editing](pro-desktop-checklist.md#page-list-editing)).
- A canvas ruler is `ruler-size` (18 px) thick, and an inspector label column is `label-column-width` (112 px) unless its widest label needs more.
- Canvas tool keys (V, H, M) and its zoom keys (=, -, 0) act only while focus is inside the canvas page. Ctrl+=, Ctrl+- and Ctrl+0 stay with the workbench.

### Review a page

Use the [Inside pages group](pro-desktop-checklist.md#inside-pages) of the professional desktop checklist. Check at a 960 px and a 320 px pane, in a light, a dark and a high-contrast theme, with keyboard only, and with a long translated label.

## Checklist items (prefer)

- `command-emphasis` Full-width buttons and floating actions: Size routine buttons to their label or glyph and group them in the active view’s toolbar. Emphasize the commit action when one exists. Put infrequent settings in More.
- `command-scope` Ambiguous command scope: Bind row actions to the invoked object ID. Name the target and count for bulk actions. Offer undo where feasible and identify the consequence of an irreversible action.
- `command-discovery` Hover-only actions and hidden menus: Expose a named row action or menu, reachable by keyboard and touch, and keep common actions near their data. A palette or shortcut can accelerate the same command.
- `density-row-purpose` One row height for every purpose: Use 22/32/44 px tree rows and 32/36/44 px interactive table rows in Compact/Comfortable/Touch. A 24 px static telemetry line works for read-only samples.
- `density-target` An icon-sized hit box: Keep canonical command artwork at 16 px. Give a standalone square action a 24/32/44 px target and a toolbar field 28/32/44 px by density. Use the source 12 px artwork for compact close/disclosure slots.
- `density-scroll-budget` Sticky page footers and banners: Use one view title, a compact toolbar and contextual help on demand. Give the scrolling data region enough end padding for any bulk-action dock.
- `density-badges` Decorative pills and badges: Use ordinary text and aligned columns for routine facts. Reserve badges for meaningful counts or categorical states and pair severity with text and a glyph.
- `layout-shell` A second workbench inside an editor: Contribute to the host-owned region. A standalone measurement shell uses a 48 × 48 px regular Activity Bar item with 24 px artwork, 35 px default tabs and a 22 px Status Bar.
- `layout-split-toolbar` The narrow pane inherits a wide-window toolbar: Measure the table pane. At 735 px or less shorten the collection name. At 530 px or less use named glyphs and active counts. At 320 px keep Search and all enabled query commands in one 40 px Compact row.
- `layout-data-alignment` Cards for every data record: Use aligned table columns, explicit units and tabular numerals for measurements. Keep full precision and identifiers available through a focusable detail or copy action.
- `layout-forms` Stacked tile forms: Use compact labeled property rows, align fields and units, and group related edits under one heading. Show validation beside the affected input and keep the commit action in its task region.
- `navigation-destinations` Hidden navigation and crowded rails: Keep frequent destinations visible where space permits. Use the Activity Bar for view families, the sidebar for resources and a scoped toolbar for operations. Name each destination and mark the current view.
- `navigation-hierarchy` A tree is navigated as dozens of tab stops: Use the host tree when available. For an ARIA tree, expose expanded state, enter once with Tab and support arrows, Home and End. For a short list of independent sections, use native disclosure buttons.
- `navigation-view-state` Selecting a resource resets the working context: Track dataset identity and editor-local selection, filter, scroll and draft state. Identify a pinned inspector by resource, then preserve that binding across a split or resize.
- `overlay-header-shift` Filters expand inline above the data: Anchor Filter and Sort to their triggers. Allow results to change below the header. Keep the compact resting toolbar at 40 px and the header displacement at 0 px.
- `overlay-modality` A modal interrupts each routine adjustment: Size a nonmodal flyout to its choices and available pane. Anchor it clear of the data being inspected and scroll long options within it. An exclusive decision can use a named modal with contained focus and a return path.
- `feedback-draft` Keyboard focus silently commits a configuration: Show keyboard focus, mark the selected draft and identify the current applied configuration separately. Disable Apply when invalid or unchanged. For device I/O, update Current at the acknowledgement boundary.
- `feedback-severity` Recurring toasts and color-only errors: Keep ongoing status near its source. Pair severity with an atlas glyph and written message. Associate an error with its input. Announce meaningful state transitions once through a live region.
- `feedback-telemetry` Missing or stale readings look live: Display value, unit, source age or last-update time and quality. Distinguish measured zero, missing, stale and disconnected. Preserve the latest usable reading with its timestamp when useful.
- `feedback-stream` Live output steals scroll and focus: Auto-follow live output only while follow mode is active. Preserve the inspected row and selection when new samples arrive. Offer a visible way to resume following.
- `feedback-commit` Duplicate commits and lost edits: Keep draft, pending and acknowledged states distinct. Prevent duplicate in-flight commits. On failure preserve the draft and explain how to retry or discard it. Protect unsaved work when leaving.
- `input-precision` Fine adjustments require precise dragging: Pair continuous manipulation with a keyboard-editable numeric value, its unit and valid range. Validate on the appropriate edit or commit boundary and preserve the requested value when explaining a correction.
- `input-shortcuts` Feature shortcuts steal editor input: Scope shortcuts to the active region, honor editable controls and composition events, and provide a visible command for the same operation. Preserve the host’s standard edit bindings.
- `resize-splitter` A one-pixel divider can only be dragged: Keep the 1 px visible divider and 6 px desktop drag band independent. Offer keyboard resizing and a click/tap size control that can produce equivalent sizes. Preserve the chosen width across reopen.
- `resize-data-plane` The whole workbench scrolls sideways: Give the table or waveform its own scroll region. Reflow instructions and fields, and offer a reachable way to reopen a collapsed navigator or inspector.
- `access-focus` Theme backgrounds erase the focused control: Give the actual keyboard target the 2 px GUI3 focus outline. Keep focus visible as overlays open or rows scroll, and follow the visual task order. Preserve meaningful state in forced colors.
- `access-discovery` Hover-only values and unlabeled icons: Use persistent labels and units. Give icon controls accessible names. Reveal full truncated values through a focusable inspector, copy command or accessible disclosure; keep tooltip help supplementary.
- `page-density` Web-page spacing inside an editor: Set data-gui3-density="dense" on the page root and size every control, row and toolbar from the --gui3-* density roles: 24 px controls, rows and headers, a 32 px page toolbar. Space with the 4 px scale and keep panel insets at 12 px.
- `page-anatomy` A web layout around the data: Use at most a 32 px page toolbar, a data plane that fills the rest, an inspector on the end side behind a splitter and a 24 px readout line. The editor tab names the page.
- `page-label-column` Ragged labels in an inspector: Give each section one label column as wide as its widest label. In panels, labels have no colon and controls fill the row to the inset; two controls split it with 12 px between them. In dialogs, labels end with a colon and right-align.
- `page-facts` Disabled fields that only show a value: Show a fact as a muted Label: value line that can be selected and copied. Keep disabled controls in place at their size.
- `page-toggles` Text buttons and switches for on/off state: Show on/off state as 24 × 24 icon toggles with a 16 px glyph, grouped with 4 px between them, each with a tooltip and an accessible name. Keep text buttons for actions that open something.
- `page-type-scale` Literal font sizes below the type scale: Use font-size-small (12) for labels, cells, menus and readouts and font-size (13) for text and section titles. Show numbers in the mono font with tabular figures, right-aligned. Add an N03 caption role before going below 12 px.
- `page-states` A blank page while it loads, is empty or fails: Keep the page toolbar and column headers in place for every state. Loading shows a 2 px progress line under the toolbar after a short delay, empty states say why in one line inside the data plane with one text command such as Clear filter, and a failed source shows an inline error bar with Retry while the rows that did load stay usable.
- `page-overlay-geometry` Menus, dialogs and tooltips sized by hand: Size overlays from the layout tokens: menus at least --gui3-menu-min-width (200 px) so shortcuts align, dialog footer buttons at least --gui3-dialog-button-min-width (84 px) so they share one width, tooltips up to --gui3-tooltip-max-width (320 px) before they wrap, and show a tooltip after --gui3-tooltip-delay (500 ms) on hover or keyboard focus. Inspector labels use --gui3-label-column-width (112 px) and canvas rulers --gui3-ruler-size (18 px).
- `page-list-editing` A list that only the mouse can edit: Give an editable list one tab stop with arrow-key selection, F2 to rename in place with Enter and Escape, Delete to remove, and Ctrl+] and Ctrl+[ (or Alt+Up and Alt+Down) to move the selected row. Keep the drag grip as a second route and announce each move in a status region.
- `aesthetics-source-order` Another design system's taste over VS Code's: Take every workbench seam, size, corner, weight and colour role from sotanomy/vscode-rich (1.152.0) first: its 462 pure --vscode-* colour tokens (tokens.manifest.json), its size registry (baseSizes.ts) and its component CSS. Use Fluent 2, Material 3, Apple HIG and Radix only for what VS Code leaves open, translated onto VS Code's values.
- `aesthetics-spacing-rhythm` Spacing off the VS Code ramp: Use the Code-OSS spacing ramp only: 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36 and 40 px, through --gui3-space-* or --gui3-wb-spacing-*. Keep gaps inside a group smaller than gaps between groups: 4–6 px within a control group, 8 px to the next field, 12–16 px between sections. A 1 px offset may only compensate for a border.
- `aesthetics-corner-radius` Mixed or oversized corner radii: Use the Code-OSS corner-radius ramp. 0 for panes, bars, rows, tabs and anything that touches an edge. 2 px (xSmall) for small inline marks. 4 px (small, --gui3-radius-control) for inputs and text buttons. 6 px (medium) for icon actions and icon chips. 8 px (large, --gui3-radius-widget) for menus, dropdowns, hovers and dialogs. 12 px (xLarge) only for Quick Input. A full circle only for count badges and avatars. An inner radius is never larger than its container's.
- `aesthetics-type` Extra weights, letter spacing and capitals: Use the Code-OSS type registry: 13 px body, 12 px labels and tabs, 11 px secondary, 18 and 26 px only for page headings. Use two weights, 400 and 600. Keep the font's own letter spacing. Use capitals only for an 11 px pane or section header, as VS Code does.
- `aesthetics-icon-label` A wide highlight around an icon and its label: Inline: the 16 px icon comes first, 4–6 px before a 12 or 13 px label, centred on the label's line box, and the row highlight spans the row. Stacked: the icon sits over the label on one vertical axis in a square tile, and only a square chip around the icon fills on hover and selection. The labeled Activity Bar follows this: a 56 × 56 px tile, a 32 px chip at 6 px radius, a 20 px icon and one 12 px label under it.
- `aesthetics-proportion` Shapes that ignore their content: Let the content set the shape. An icon-only target is square (24, 32 or 44 px by density). A text control is as wide as its label plus padding. A row spans its container. Nothing wraps a single glyph at more than 2:1. Icons in one group share one size and one family (@gui3/icons, currentColor).
- `aesthetics-alignment` Ragged edges and off-centre icons: Give each region one start edge and indent only to show hierarchy. Centre toolbar controls and their icons on one horizontal line. Left-align text, right-align comparable numbers with tabular figures, and centre a lone icon in its box.
- `aesthetics-emphasis` Colour used as decoration: Use theme roles only (--gui3-* mapped to --vscode-*). Keep most surfaces neutral, give at most one control per view the accent fill, and use colour for state and meaning: selection, focus, severity, links. Order a role's steps as Radix does, background, then hover and pressed fills, then border, then solid, then text, but take the values from the VS Code theme.
- `aesthetics-elevation` Shadows on in-flow surfaces: Separate in-flow surfaces with a 1 px theme border or a background step. Use a drop shadow only on an overlay, menu, hover, dialog or notification, and take it from an elevation token (--gui3-elevation-*, --vscode-widget-shadow). An inset line or a 0 0 0 ring for selection and focus is not a shadow.

## The ten laws

- GUI3-LAW-001 · One Code-OSS workbench shell
- GUI3-LAW-002 · Uniform 23-package blueprint
- GUI3-LAW-003 · Single icon authority
- GUI3-LAW-004 · Token and geometry purity
- GUI3-LAW-005 · ID 0 and focus return
- GUI3-LAW-006 · Visual and accessibility proof
- GUI3-LAW-007 · Coverage and deliberate faults
- GUI3-LAW-008 · Fork isolation and Drive PATCH-only sync
- GUI3-LAW-009 · Sovereign `@gui3/*` namespace
- GUI3-LAW-010 · Full-tree Pages: 38 routes, one workbench, sub-path safe
