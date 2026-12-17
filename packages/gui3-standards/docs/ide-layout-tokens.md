# IDE layout tokens

The IDE layout is a mode of the Workbench Base atlas (`atlases/apps/atlas-00-workbench-1150-shell`, Pages route `atlases/workbench-1150/`). It rebuilds a reviewed IDE screenshot (labeled Activity Bar, Explorer, editor, Inspector, Terminal) on the stock 1.150 shell, and this sheet lists every size, corner, color and type value it uses. Each value is a `--gui3-*` role or an N03 geometry token; the layout adds none of its own.

## Views

Add the query to the atlas address. Every view also takes `&theme=light-2026`, and Quick Open (Ctrl+P) lists them under **IDE Layout**.

| View | Query | What it shows |
| --- | --- | --- |
| Default | `?layout=ide` | Explorer, three editor tabs, Inspector and Terminal |
| Split Panel | `?layout=ide&view=panel-split` | Terminal and Problems side by side in the Panel, with a sash between them |
| Two editor groups | `?layout=ide&view=groups` | `auth_service.sv` and `state_machine.sv` in two groups |
| Collapsed Side Bar | `?layout=ide&view=collapsed` | The Primary Side Bar hidden; the Activity Bar stays |
| Nested Activity Bar | `?layout=ide&view=nested` | The screenshot's second icon row, as the view strip of the shipped `@gui3/containers` NestedActivityBar under each Side Bar title |
| Light | `?layout=ide&theme=light-2026` | Any view in Light 2026 |

## What changed from the screenshot

The screenshot mixes three products' chrome. The layout keeps its content and follows the GUI3 conventions where they differ:

- **One vertical rail:** the labeled Activity Bar is the only rail. The default view drops the second icon row above the Explorer; the Nested view keeps it as the N07 view strip under the Side Bar title, with the Activity Bar as its primary rail (workbench standard, "Nest views under an Activity Bar item").
- **Activity Bar items:** the logo tile, Agents and More are not added (workbench standard, "Label the Activity Bar"). Graph lives in Source Control's Graph view, and the avatar is the Accounts icon.
- **Selected item:** only the 32 px icon chip fills, not the whole 56 px tile.
- **Explorer header:** the "Project ▾" button becomes the standard EXPLORER title with the workspace folder pane under it.
- **Tree rows:** 22 px, square and full width, instead of about 27 px rounded and inset.
- **Inspector:** one label column for every row (labels left, values right of it), values at 13 px mono, units as separate muted text, and the JSON as plain code text without a card.
- **Status Bar:** the cursor reads Ln 12, Col 24, the line the editor highlights.

## Geometry

| Part | Size | Source |
| --- | --- | --- |
| Title Bar, editor tabs, Panel tab strip | 35 px high | `layout.title-bar-height`, `layout.view-title-height` |
| Activity Bar, labeled | 64 px rail; 56 × 56 px item; 32 px icon chip; 20 px icon; 12 px label on a 16 px line | workbench standard |
| Primary Side Bar (Explorer) | 320 px wide | `layout.sidebar-width` |
| View strip (Nested view) | 35 px row; 28 × 28 px buttons; 16 px icons; 2 px gap and inset | `layout.view-title-height`, `density.control-height`, `icon.icon-size`, `layout.space-1` |
| Secondary Side Bar (Inspector) | 280 px wide | `layout.inspector-width` |
| Inspector label column | 112 px | `layout.label-column-width` |
| Pane headers, tree rows, breadcrumbs, code lines | 22 px high | `layout.pane-header-height` |
| Status Bar | 22 px high | `layout.status-bar-height` |
| Panel | opens at 160 px high; the sash resizes it | |
| Borders | 1 px | `layout.border-width` |
| Focus ring | 2 px | `layout.focus-width` |

## Spacing

| Token | Value | Used for |
| --- | --- | --- |
| `layout.space-1` | 2 px | Icon to text in tight rows |
| `layout.space-2` | 4 px | Code top inset, terminal line inset |
| `layout.space-3` | 6 px | Toolbar gaps |
| `layout.space-4` | 8 px | Inspector row gaps, sparkline gap, tree indent |
| `layout.space-5` | 12 px | Inspector section inset |
| `layout.space-6` | 16 px | Line-number gutter to code, Panel text inset |
| `layout.space-8` | 24 px | Largest gap; nothing wider |

## Corners

| Value | Used for |
| --- | --- |
| 0 | Bars, rows, editor, Panel, Side Bars |
| 4 px (`layout.radius-control`) | Buttons, inputs, pane-header hover |
| 6 px | Activity Bar icon chip |
| 8 px (`layout.radius-widget`) | Hovers, menus, notifications |
| 12 px | Quick Open |

Shadows appear only on overlays (menus, hovers, Quick Open); bars and panes have none.

## Type

| Token | Value | Used for |
| --- | --- | --- |
| `type.font-ui` | Inter, Segoe UI, Arial, sans-serif | Everything outside code |
| `type.font-mono` | SFMono-Regular, Consolas, Liberation Mono, monospace | Code, Terminal, Inspector values |
| `type.font-size` | 13 px | Body text, tree rows, code, Inspector values |
| `type.font-size-small` | 12 px | Labels, tabs, Status Bar, JSON |
| — | 11 px | Secondary text and badges |
| `type.line-height` | 18 px | UI text |
| Weights | 400 and 600 | 600 only for section and pane headers |

No letter spacing anywhere.

## Colors

Every color is a theme role, so the layout follows the active theme. The values below are Dark 2026 and Light 2026 from `packages/gui3-atlas-framework/workbench-1150/tokens/themeTokens1150.ts`. The code colors were picked so each reads at 4.5:1 or better on the editor in both themes.

### Title Bar and Activity Bar

| Role | Used for | Dark 2026 | Light 2026 |
| --- | --- | --- | --- |
| `--gui3-wb-titleBar-activeBackground` | Title Bar | `#191A1B` | `#FAFAFD` |
| `--gui3-wb-titleBar-activeForeground` | Title Bar text | `#8C8C8C` | `#606060` |
| `--gui3-wb-activityBar-background` | Activity Bar | `#191A1B` | `#FAFAFD` |
| `--gui3-wb-activityBar-foreground` | Selected item icon and label | `#bfbfbf` | `#202020` |
| `--gui3-wb-activityBar-inactiveForeground` | Other items | `#8C8C8C` | `#606060` |
| `--gui3-wb-activityBarBadge-background` | Count badge | `#307E9F` | `#0069CC` |
| `--gui3-wb-activityBarBadge-foreground` | Count badge text | `#FFFFFF` | `#FFFFFF` |

### Side Bars

| Role | Used for | Dark 2026 | Light 2026 |
| --- | --- | --- | --- |
| `--gui3-wb-sideBar-background` | Explorer and Inspector | `#191A1B` | `#FAFAFD` |
| `--gui3-wb-sideBar-foreground` | Side Bar text | `#bfbfbf` | `#202020` |
| `--gui3-wb-sideBarSectionHeader-foreground` | Pane headers | `#bfbfbf` | `#202020` |
| `--gui3-wb-list-activeSelectionBackground` | Selected tree row | `#FFFFFF22` | `#00000025` |
| `--gui3-wb-list-activeSelectionForeground` | Selected tree row text | `#ededed` | `#202020` |
| `--gui3-wb-list-hoverBackground` | Hovered row | `#FFFFFF14` | `#00000014` |
| `--gui3-wb-descriptionForeground` | Inspector labels and units | `#8C8C8C` | `#606060` |

### Editor

| Role | Used for | Dark 2026 | Light 2026 |
| --- | --- | --- | --- |
| `--gui3-wb-editorGroupHeader-tabsBackground` | Tab strip | `#191A1B` | `#FAFAFD` |
| `--gui3-wb-tab-activeBackground` | Active tab | `#121314` | `#FFFFFF` |
| `--gui3-wb-tab-activeForeground` | Active tab text | `#bfbfbf` | `#202020` |
| `--gui3-wb-tab-inactiveBackground` | Other tabs | `#191A1B` | `#FAFAFD` |
| `--gui3-wb-tab-inactiveForeground` | Other tab text | `#8C8C8C` | `#606060` |
| `--gui3-wb-editorGroup-border` | Line between editor groups | `#2A2B2C` | `#E4E5E6` |
| `--gui3-wb-editor-background` | Code background | `#121314` | `#FFFFFF` |
| `--gui3-wb-editor-foreground` | Code text | `#BBBEBF` | `#202020` |
| `--gui3-wb-editor-lineHighlightBackground` | Current line | `#242526` | `#EAEAEA40` |
| `--gui3-wb-editorLineNumber-foreground` | Line numbers | `#858889` | `#606060` |
| `--gui3-wb-editorLineNumber-activeForeground` | Current line number | `#BBBEBF` | `#202020` |

### Code colors

| Role | Used for | Dark 2026 | Light 2026 |
| --- | --- | --- | --- |
| `--gui3-wb-charts-blue` | Keywords (module, input, logic), [INFO], sparklines | `#57A3F8` | `#1A5CFF` |
| `--gui3-wb-charts-purple` | Control flow (always_ff, if, begin) | `#AD80D7` | `#652D90` |
| `--gui3-wb-charts-yellow` | Types (names ending in _t) | `#E0B97F` | `#667309` |
| `--gui3-wb-charts-red` | Numbers and strings | `#EF8773` | `#ad0707` |
| `--gui3-wb-terminal-ansiGreen` | Comments, [SUCCESS] | `#0dbc79` | `#107c10` |

### Panel and Status Bar

| Role | Used for | Dark 2026 | Light 2026 |
| --- | --- | --- | --- |
| `--gui3-wb-panel-background` | Panel | `#191A1B` | `#FAFAFD` |
| `--gui3-wb-panel-border` | Panel top edge and the line between split views | `#2A2B2C` | `#F0F1F2` |
| `--gui3-wb-panelTitle-activeForeground` | Active Panel tab | `#bfbfbf` | `#202020` |
| `--gui3-wb-panelTitle-activeBorder` | Active Panel tab underline | `#3994BC` | `#000000` |
| `--gui3-wb-panelTitle-inactiveForeground` | Other Panel tabs | `#8C8C8C` | `#606060` |
| `--gui3-wb-terminal-foreground` | Terminal text | `#cccccc` | `#3b3b3b` |
| `--gui3-wb-statusBar-background` | Status Bar | `#191A1B` | `#FAFAFD` |
| `--gui3-wb-statusBar-foreground` | Status Bar text | `#8C8C8C` | `#606060` |
| `--gui3-wb-focusBorder` | Keyboard focus ring | `#3994BCB3` | `#0069CC` |
