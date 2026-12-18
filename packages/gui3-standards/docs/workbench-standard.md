# GUI3 workbench view standard

The [`sotanomy/vscode-rich`](https://github.com/sotanomy/vscode-rich) (`1.152.0`) native TypeScript workbench anchors every GUI3 engineering studio and serves as the single source of truth for outer workbench chrome, `workbench.activityBar.showLabels`, `workbench.sideBar.richTitle`, dual React 19 / TypeScript `IHostBridge` surfaces and the 462 pure `--vscode-*` theme tokens. A user can move from a file tree to a register table or a waveform inspector without relearning navigation or losing the current selection. The editor owns the engineering task. Chrome gives the user a place to switch tasks, recover context and act on the selected object.

Review an implemented view using the [professional desktop checklist](pro-desktop-checklist.md). It includes concrete checks for button hierarchy, data density, split panes, focus, touch input and recovery from failed writes.

## Place a new feature

| User needs to… | Put it here | Ownership and behavior |
| --- | --- | --- |
| Switch to a family of views | Activity Bar | One recognizable icon and accessible container name. Activating it reveals its sidebar. A frequently used command belongs in its view toolbar. |
| Switch between the views of one family | View strip at the top of its sidebar | Only through the N07 `NestedActivityBar`, and only for a family with two or more views. See [Nest views under an Activity Bar item](#nest-views-under-an-activity-bar-item). |
| Find a resource or move within hierarchy | Primary sidebar | Container title, collapsible groups, then rows. The parent controls width; the list owns its scroll. Keep the active row visible when restoring the pane. |
| Read, compare or edit a working set | Editor or editor group | Keep the data plane as wide as possible. Allocate the tab strip once at shell level. A local toolbar acts on the active dataset. A split can show the same resource with different view state. |
| Inspect the current selection while working | Secondary sidebar or editor-local inspector | Bind the header and fields to the same selection ID as the central view. Preserve that selection on resize or dock changes. Give a pinned selection a visible identity and an unpin command. |
| Review logs, problems or run output | Bottom panel | Preserve pane height when reopening. Scroll within the output region. Keep lengthy diagnostics out of the Status Bar. |
| See current target, operation or connection | Status Bar | Short label and optional 14 px status icon. Give actionable entries a name and a keyboard route. Engineering notices pair their severity glyph with a visible label and a message. |
| Act on a row or group of rows | Row action or selection dock | Keep the hit target separate from its glyph. Reserve the action column’s space. Keep the last selected row reachable above the bulk-action dock. |

Use native view, editor-title, menu and status contributions when the host owns the corresponding surface. The standalone reference represents the whole shell for measurement. A feature mounted in a host receives only its content rectangle.

## Label the Activity Bar

A labeled Activity Bar shows one short word under each icon, the way ClickUp, Postman, Slack, Microsoft Teams and Zoho Workplace label their left rails. Each item still opens one family of views: clicking it swaps the Side Bar to that item's own list, as Slack's Activity opens the notification feed and Postman's Environments opens the variable sets.

| Part | Size | Token |
| --- | --- | --- |
| Rail width | 64 px | `--gui3-activity-labeled-width` |
| Item | 56 × 56 px square tile, the whole tile is the hit area | `--gui3-activity-labeled-item-width`, `--gui3-activity-labeled-item-height` |
| Icon chip | 32 × 32 px rounded square around the icon, medium corner radius | `--gui3-activity-labeled-chip-size` |
| Icon | 20 px | `--gui3-activity-labeled-icon-size` |
| Label | 12 px on a 16 px line, one line, ellipsis | `--gui3-wb-fontSize-label1`, `--gui3-activity-label-line-height` |

- **Label text:** one word of at most 8 characters that fits the tile without an ellipsis, taken from the item's own title (`railLabel`). Its accessible name keeps the visible word and adds the full title when the word is shorter (WCAG 2.5.3). A hover tooltip appears only when the label is shortened or the item has a badge.
- **Active item:** hover and selection fill the icon chip, not the whole tile, as Slack, Teams and ClickUp draw their labeled rails; the label sits under the chip in the active foreground. In high contrast the chip gets a solid (active) or dashed (hover) border instead. A badge sits at the chip's top-right corner.
- **Label colour:** an inactive label mixes the rail foreground 78% into the rail background (`--gui3-activity-label-inactive-foreground` overrides it), at least 6:1 in every 1150 theme. The inactive icon colour alone is below 4.5:1 in Dark+ and Light+, which text may not be.
- **Switch it on:** the rail's context menu (Show Labels), View > Appearance (Activity Bar Labels), the command palette (View: Toggle Activity Bar Labels) and Customize Layout. Labels and Compact are exclusive. An atlas sets its default with `activityLabels`, and `?labels=1` or `?labels=0` overrides it.
- **When to label by default:** when every item opens its own Side Bar list (`treeGroups` on the item, or `sidebarContainers`). Atlas 03 (four groupings of the container tree) and atlas 19 (page families) do. The other atlases keep the icon rail and offer the switch.
- **Stock containers:** in the bare workbench (atlas 00 shell) Source Control, Run and Debug and Remote Explorer read Source, Run and Remote.
- **Kept icon-only:** Accounts and Manage at the bottom of the rail, and the rail when it moves to the top or bottom of the window.
- **Not adopted:** a "More apps" overflow (Teams), AI and Docs entries (ClickUp), a workspace switcher above the rail (Slack) and wide labels beside the icon, which would take width from the 320 px Side Bar.

## Nest views under an Activity Bar item

A family can show its views one at a time instead of stacking them as collapsible panes. The `@gui3/containers` `NestedActivityBar` (N07) draws them as a horizontal view strip at the top of the family's sidebar: one icon button per pinned view, the selected view below it, and a chooser that lists every view with its shortcut and a pin. The IDE layout's Nested view (`?layout=ide&view=nested` in the Workbench Base atlas) shows it.

| Part | Size | Token |
| --- | --- | --- |
| Strip row | 35 px high, under the sidebar title | `--gui3-view-title-height` |
| View button | 28 × 28 px, the whole button is the hit area | `--gui3-control-height` |
| Icon | 16 px | `--gui3-icon-size` |
| Gap and inset | 2 px | `--gui3-space-1` |
| Selected view | inactive-selection fill and a 2 px line under the button | `--gui3-selection-inactive-bg`, `--gui3-activity-indicator-width` |

- **One vertical rail:** the window keeps a single Activity Bar. In a workbench, set `primaryRail="host"` and feed the active Activity Bar item to `state.activeGroupId`, so the host's rail picks the family and the strip picks the view. A standalone page with no host rail renders the component's own rail (`primaryRail="render"`) and then shows no other Activity Bar.
- **When to use it:** the family has two or more views that each need the sidebar's full height and that users switch between rather than read together, such as Files, Open Editors, Outline and Timeline, or Variables, Watch, Call Stack and Breakpoints.
- **When not to:** a family with one view opens that view directly, with no strip (Search and Plugins in the Nested view). Views that users read side by side stay stacked panes. Commands go in the view toolbar, never in the strip.
- **Use the component:** draw the strip only with `NestedActivityBar`, never a hand-made second icon row, so roving focus, the overflow chooser, pins and the saved per-family view come with it.
- **Not adopted:** a second vertical rail beside the Activity Bar, a view strip above the editor or in the Panel, and labels in the strip; each button's name is its tooltip and accessible name.

## Size the owned content

These are CSS-pixel defaults at 100% zoom. The compact column preserves the GUI3 atlas toolbar and table contract. The comfortable and touch columns are GUI3 choices for content that the feature controls. Native shell geometry has separate settings. [Code-OSS baselines](host-baseline.md) · [GUI3 project sources](icon-atlas.md)

| Feature-owned role | Compact | Comfortable | Touch | Measure |
| --- | ---: | ---: | ---: | --- |
| Single-line hierarchy row | 22 | 32 | 44 | Row pitch. Use 22 to match native desktop trees. |
| Single-line interactive table row | 32 | 36 | 44 | Row border box. Wrapped data may increase height. |
| Toolbar | 40 | 44 | 52 | Outer height including divider. |
| Search, input or toolbar control | 28 | 32 | 44 | Interactive outer box. |
| Standalone square action | 24 | 32 | 44 | Actual hit area. |
| Table column header | 28 | 36 | 44 | Header strip including its divider. |

For the content of an inside page on a desktop, the opt-in Dense density sets controls, table rows and headers to 24 px and the toolbar to 32 px. See the [inside-page desktop standard](inside-pages.md).

A plain telemetry line can use 24 px because it contains passive data. If the line gains a button, selection or inline editing, use the interactive row contract. Use UI type for labels, the host editor or offline mono stack for addresses and identifiers, tabular numerals for comparable values, and a distinct unit column when users scan or sort a measurement. Keep a missing value distinguishable from zero. Preserve the full text of truncated names on focus as well as hover.

At desktop scale the reference shell starts with a **320 px sidebar**. The native 170 px minimum is a shell constraint. Allocate more space when a particular view needs it. Preserve a user resize, measure the editor after a split, and let the primary data surface own horizontal overflow. At tablet widths, move the inspector into a user-invoked secondary view first and give the navigator an explicit reopen action. Reuse the same selection model when either region changes placement.

## Apply spacing, type and layers

These are standalone GUI3 defaults. Use the named role so hosted controls follow their current theme and downstream views can share the same geometry.

| Element | Default | Usage |
| --- | --- | --- |
| Sidebar / inspector | 320 / 280 px initially | The parent sets both allocations. The inspector can collapse while the selected entity remains available. |
| Divider / splitter | 1 px edge / 6 px desktop drag band | A narrow visual rule can have a wider hit area. Provide keyboard resizing or an equivalent layout control. |
| General text / secondary text | 13 / 12 px, 18 px default line box | Retain usable label widths when the host supplies a different UI font size. Use the editor family for fixed-width identifiers. |
| Fine spacing | 2, 4, 6, 8 px | Use the smaller gaps within a command or a related action group and 8 px where the group meets a neighboring field. |
| Panel insets / section separation | 12, 16, 24 px | Use 12 px for a dense inspector inset, 16 px between logical sections, and 24 px where a document needs more separation. |
| Control corner / widget corner | 4 / 8 px | Use the control role for inputs and text buttons and the widget role for an overlay surface. Both sit on the Code-OSS corner-radius ramp; see [Aesthetic rules](aesthetics.md). |
| Focus ring | 2 px | Keep it visible on the actual target. A tab or tree selection marker can persist as keyboard focus moves. |
| Motion | 80 ms fast or exit, 120 ms enter | Reduced-motion styles resolve these durations to zero. Restore focus independent of animation timing. |
| Overlay order | Content 0, sticky 1, popover 10, dialog 20, tooltip 30 | These numbers apply within a local stacking context. Native top-layer dialogs and popovers use browser stacking rules. |

See the generated registry for the corresponding identifiers, host aliases and four theme palettes. Keep measured canvas geometry in the same CSS-pixel coordinate system as hit testing. Scale only the backing canvas for device pixel ratio.

## Fit a table into a split

1. Measure the table pane's inline size. A 320 px editor inside a large window still receives the 320 px layout.
2. At 735 px or less, shorten the collection identity. At 530 px or less, use the enabled command glyphs and active counts. Keep Search, Filter and every enabled query command on one compact toolbar at 320 px. Collection or host actions live in More.
3. Open Filter, Sort or Display as an anchored overlay. Applying a rule may change the rows. The resting toolbar height and the table header’s top position stay fixed.
4. Keep selection independent of focus. Moving across cells preserves selection until a selection gesture occurs. A menu acts on its stated row or selection. Escape restores focus to the trigger. When a refresh removes that row, use the nearest remaining row or the named empty-state control.
5. In touch mode allow responsive overflow for secondary commands and preserve the enlarged targets. Document the reachable command set and keep the primary task visible. The single-row, all-query-controls requirement above is for the compact desktop profile.

The toolbar uses the icon atlas’s Search, Filter, Sort, Group, Display and More mappings. The table header can expose resize handles. Give resize, sort and the column menu distinct activation targets. Place the numeric width or a keyboard resizing action in the column menu for users who cannot drag. [GUI3 compact table contract](https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit)

## Theme, focus and input

- Read semantic `--gui3-*` properties from the nearest `.gui3-root`. In ordinary display modes N03 resolves each defined `--vscode-*` color ahead of the fallback. OS forced colors use system-defined roles. The named standalone presets are GitHub Light Default and One Dark Pro. GUI3 retains its High Contrast Light and High Contrast Dark fallbacks. The owning application chooses the profile. [Theme resolution and migration](appearance.md)
- Keep rest, hover, focus-visible, selected, inactive selection and disabled states distinct. In high contrast use an outline or border that remains visible when shadows disappear. Use the paired background and foreground roles for every selected surface.
- Reserve hover actions’ space while they are hidden. Reveal them on keyboard focus or row selection as appropriate. Mouse users can move from trigger to overlay without crossing a dismissing gap. A popup has a named trigger and an Escape path. A modal places and contains focus, then restores it.
- Keep compact glyph artwork at its optical size. Measure the button or row for pointer accessibility. A stack of clickable 22 px custom tree rows needs a supported larger target, equivalent control or a documented applicable exception. Use comfortable or touch size for a custom tree that must meet minimum target size without an exception. Test 200% zoom, coarse pointer and keyboard in the host.
- Preserve logical focus and order through docking, dynamic counts, pane collapse and refresh. Use native disclosure buttons and table semantics when possible. Only adopt ARIA tree/grid roles when their full navigation behavior exists. Guard custom Enter handlers during IME composition. Honor reduced motion for panel or popup transitions.

[W3C pointer target guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [GUI3 icon input fixtures](icon-atlas.md)

## Apply and inspect a draft

Keep keyboard focus, draft selection, applied resource and disabled command state separate. Information, success, warning and error notices each require a canonical icon, a visible severity word, and text describing the condition or outcome. In the capture fixture, a 32-sample warning still permits Apply. An invalid 2048-sample draft disables Apply and preserves the last applied capture. [Control-state matrix and worked sequence](control-states.md)

## Engineering icons in native workbench slots

Use `register-database` to identify the chip-engineering view container. A regular rail renders it at 24 px inside the 48 px item. Tree leaves and editor tabs use 16 px and can distinguish a SystemRDL document (`systemrdl-spec`) from an address map (`address-map-table`). In all three slots the numeric ID selects one final N02 path. Additional application state belongs to the row, tab or command. Keep download and atlas-summary content in its own view. [GUI3 6.5.0 artwork and placements](icon-atlas.md)

## Change review

Measure on the element that owns the requirement. For a rail icon collect the glyph box, the button box and its active marker. For a filter collect the grid header’s top coordinate before opening, while open and after applying. Check the same state in narrow and wide panes, a standalone fallback, an injected host theme, keyboard navigation and high contrast. Record environment, viewport and inputs. A standalone browser run verifies the specimen. Claim native host parity only after exercising the same case in the target Code-OSS fork.
