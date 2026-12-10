# Blender · Spreadsheet editor

**Card** `blender/spreadsheet-editor` · Wave 2 · [Card Issue #81](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/81) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Blender 4.5.0 (`BLENDER_VERSION 405`, patch `0`, cycle `release`), `blender/blender` at [`8cb6b388974a817afedf1317ce26f0c75aa5f181`](https://github.com/blender/blender/tree/8cb6b388974a817afedf1317ce26f0c75aa5f181) |
| Upstream name | The Spreadsheet space, `SPACE_SPREADSHEET` with type name `"Spreadsheet"`, whose `SpaceSpreadsheet` data is created by `spreadsheet_create` in `source/blender/editors/space_spreadsheet/space_spreadsheet.cc` and whose region types are registered by `register_spacetype`. |
| Parent container | A screen area (`ScrArea`) whose editor type is set to Spreadsheet. Blender's screen subdivides the window into non-overlapping areas, and the area belongs to the screen layout, not to this editor. |
| Child content | Five regions in one editor: a header and a footer, the **dataset region** on the left (`RGN_TYPE_TOOLS`, 150 px plus scroll bar width, data set panels registered by `spreadsheet_data_set_region_panels_register`), the **properties region** on the right (`RGN_TYPE_UI`, sidebar width, row filter panels with "Filters" as the default category), initially hidden, and the **main region** (`RGN_TYPE_WINDOW`) holding the table. The footer reports row and column counts. |
| Aliases | Spreadsheet (editor type). View menu toggles `show_region_toolbar` (dataset region) and `show_region_ui` (properties region). Keymaps "Spreadsheet Generic" and "View2D Buttons List". The left region type is commented `channels` in registration and `Dataset Region` in creation. |
| Nearest excluded surfaces | The surrounding screen area, its splitting and joining, and other editors. The cell values themselves: geometry, instances and attribute data from the evaluated object or a geometry nodes Viewer, supplied by a data source. Column widths and header-edge drag in the table are table behavior inside the main region. |

`spreadsheet_create` appends the regions in a fixed order. The header goes to the top, or to the bottom when the user preference puts headers at the bottom, and the footer goes to the opposite edge. The properties region starts with `RGN_FLAG_HIDDEN`. [`spreadsheet_create` L52-L101](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L52-L101) · [`register_spacetype` L771-L861](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L771-L861) · [Version L20-L24](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/blenkernel/BKE_blender_version.h#L20-L24)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Change an area's editor type to Spreadsheet | A new `SpaceSpreadsheet` is created with the geometry table ID type and filtering enabled, plus header, footer, dataset, hidden properties and main regions. `spreadsheet_init` adds the runtime state, and the area keeps its place in the screen. | Not traced. Region event handling follows the pointer, and keyboard focus was not checked. | [`spreadsheet_create` L52-L101](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L52-L101) · [`spreadsheet_init` L119-L125](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L119-L125) |
| Toggle the dataset or properties region from the View menu | The left dataset region or the right properties region is shown or hidden. How the area then divides its width is generic region layout and was not traced. The properties region opens on the "Filters" category and draws the registered row filter panels. | Not traced. | [View menu L54-L62](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/scripts/startup/bl_ui/space_spreadsheet.py#L54-L62) · [`spreadsheet_sidebar_init` L702-L710](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L702-L710) · [Right and dataset region types L832-L858](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L832-L858) |
| Scroll the table | The main region is a `View2D` list view with right and bottom scroll bars (`V2D_SCROLL_VERTICAL_HIDE` and `V2D_SCROLL_HORIZONTAL_HIDE` set), a locked 1.0 zoom and a strict total extent. It handles the View2D list keymap and the spreadsheet keymap. | Not traced. | [`spreadsheet_main_region_init` L182-L203](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L182-L203) |
| Change the data shown (active object, frame, filters) | Each main region draw updates the context, gets the data source, finds or creates the table for the active table ID, filters the rows and draws them. It then stores the row and column counts and tags the footer and properties regions for redraw. The footer shows "Rows: N", or "Rows: visible / total" when filters hide rows, and "Columns: N". The dataset region redraws on frame changes. | Not traced. | [`spreadsheet_main_region_draw` L437-L520](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L437-L520) · [Footer L632-L668](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L632-L668) · [Dataset listener and draw L674-L700](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L674-L700) |
| Hover a column header in the table | The cursor becomes a horizontal resize arrow over a header edge, a hand over a header, and the default elsewhere. | Not traced. | [`spreadsheet_cursor` L754-L769](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L754-L769) |

## Evidence

`spreadsheet_create`, `source/blender/editors/space_spreadsheet/space_spreadsheet.cc`, lines 76–98 at `8cb6b38`:

```cpp
{
  /* Dataset Region */
  ARegion *region = BKE_area_region_new();
  BLI_addtail(&spreadsheet_space->regionbase, region);
  region->regiontype = RGN_TYPE_TOOLS;
  region->alignment = RGN_ALIGN_LEFT;
}

{
  /* Properties region. */
  ARegion *region = BKE_area_region_new();
  BLI_addtail(&spreadsheet_space->regionbase, region);
  region->regiontype = RGN_TYPE_UI;
  region->alignment = RGN_ALIGN_RIGHT;
  region->flag = RGN_FLAG_HIDDEN;
}

{
  /* Main window. */
  ARegion *region = BKE_area_region_new();
  BLI_addtail(&spreadsheet_space->regionbase, region);
  region->regiontype = RGN_TYPE_WINDOW;
}
```

Source excerpt (outer indentation removed). SPDX-FileCopyrightText: 2023 Blender Authors, SPDX-License-Identifier: GPL-2.0-or-later. Quoted briefly for research and attribution. [Excerpt](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L76-L98) · [File license header](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/space_spreadsheet/space_spreadsheet.cc#L1-L3) · [COPYING](https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/COPYING)

The editor owns its region list. The area that holds it does not know about the dataset, properties or table regions, and the regions do not own the data they show. The main region asks a data source for it on each draw and only keeps table layout state and counts.

**Evidence limits.** This card is source inspection of one pinned revision. Blender 4.5.0 was not built or launched, so no rendered region sizes, hidden-region tabs, scroll bars or screenshot were recorded. Region toggles were read from the View menu. Default keyboard shortcuts for those toggles and keyboard focus between regions belong to Blender's generic screen code, which was not traced. The dataset panels, row filter panels, data sources and table drawing were read only as far as this file calls them. A runtime follow-up should open a Spreadsheet in an area beside a geometry nodes Viewer, toggle both side regions from the View menu, add a row filter and confirm the "Rows: visible / total" footer, and capture the editor under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A data editor can declare its own fixed set of regions: a navigation list on the left, a collapsible filter sidebar on the right that starts hidden, a scrolling table and a counts footer. It can fill any area of a tiled layout without the area knowing about those regions, and it reads its data fresh on each draw.

**Candidate family.** Editor-local region set inside a tiled area: a left list, a right inspector or filters, a main view and header or footer bars. Peers: other Blender editors that register the same region kinds, the Code-OSS Primary Side Bar and Panel (`code-oss/primary-sidebar`, `code-oss/panel`), Wave 2 inspector cards such as `grafana/explore-query-inspector` are candidates to compare.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#81](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/81) |
| Canonical path | `ideas/refs/apps/08-3d-cad--blender-4x--non-overlapping-subdivision-window-geometry-nodes-spreadsheet-screenshots/containers/spreadsheet-editor/README.md` |
| Claim | Slot 02 · session `7edce1dbfa184fc7990fd401804bc24a` · [queue commit `a88c13e`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/a88c13ee237f573e2da6ba62a6370a423af209bc) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
