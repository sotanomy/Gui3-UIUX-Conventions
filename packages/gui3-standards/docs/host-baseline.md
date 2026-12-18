# Code-OSS workbench baseline

GUI3 uses **[`sotanomy/vscode-rich`](https://github.com/sotanomy/vscode-rich) (`1.152.0`)** (`microsoft/vscode@1.152.0` + Hardpoint patches `0001` and `0002`, locked in `config/vscode-rich-source-of-truth.json`) as its authoritative workbench source of truth, preserving classic vertical Code-OSS geometry when reversible rich options are off. All measurements below are CSS pixels at 100% zoom. A 24 px glyph is the icon’s rendering box. A 48 px action is the selectable region surrounding it. Keep these as separate values when checking a screenshot or measuring a rendered component. [Pinned upstream commit](https://github.com/microsoft/vscode/commit/07f806f999227108933c2e30515b26eecc1fda74)

## Geometry

| Region | Classic measurement | Scope and implementation consequence | Upstream source |
| --- | --- | --- | --- |
| Vertical Activity Bar, normal | Rail 48 wide · item 48 high · glyph 24 | The full rail width belongs to the action. Centre the glyph. | [ActivitybarPart, lines 45–71](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L45-L71) |
| Vertical Activity Bar, explicit compact option | Rail 36 wide · item 28 high · glyph 16 | Select the three values together. A dense table in an editor can coexist with the normal rail. | [Sizing branch](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L104-L125) · [Microsoft verification plan](https://github.com/microsoft/vscode/issues/297002) |
| Selected Activity Bar item | 2 px leading marker | Keep the selected container recognizable as keyboard focus moves to a different action. | [Activity action CSS](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/media/activityaction.css#L79-L99) |
| Primary Sidebar width | Minimum 170 · computed preferred width at least 300 when available | The view supplies its optimal width. GUI3 can choose an initial studio width and preserve the user’s resized width. | [SidebarPart](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L46-L68) |
| Sidebar container title | 35 high | The part title above a collection of views, such as Explorer. | [PartLayout](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/part.ts#L216-L238) |
| Collapsible section header | 22 high by default | The disclosure row inside the sidebar, such as a file group. | [Pane header size](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/base/browser/ui/splitview/paneview.ts#L40-L47) |
| File Explorer and contributed tree rows | 22 high | Matches a conventional single-line native tree. Per-view tables, inspectors and custom editors have their own row contracts. | [ExplorerDelegate](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/contrib/files/browser/views/explorerViewer.ts#L78-L84) · [TreeRenderer](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/views/treeView.ts#L1245-L1247) |
| Tree indentation | 8 per level, base default | Tree options can override indentation. Use the host settings and widget when embedding a native tree. | [Tree renderer](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/base/browser/ui/tree/abstractTree.ts#L345-L351) |
| Editor tab strip | 35 high normal · 22 high compact | The editor’s tab-height preference is independent of Activity Bar sizing. | [EditorTabsControl](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorTabsControl.ts#L106-L114) · [Selection branch](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorTabsControl.ts#L624-L636) |
| Workbench labels and glyphs | UI text 13 with line-height 1.4 em · product glyph 16 | The host supplies platform UI fonts. Editor text uses its own font settings. | [Workbench type](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/media/style.css#L19-L50) · [Codicon defaults](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/media/style.css#L205-L211) |
| Status Bar | 22 high · text 12 | Useful for short workspace and active-editor facts. | [Status Bar CSS](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/statusbar/media/statusbarpart.css#L6-L13) |
| Custom window title | 35 with Command Center · 30 in the ordinary branch without Command Center | Native window controls, overlay bounds and zoom can change the rendered height. Do not infer this value from a sidebar title. | [Title sizing](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/titlebar/titlebarPart.ts#L234-L244) · [Command Center constant](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/platform/window/common/window.ts#L380) |

The same release contains floating-panel and modern-tab layout branches with their own padding and dimensions. The figures above select the classic layout. A port that enables an alternative branch should measure that host and record its configuration alongside the screenshot. [Activity Bar branches](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts#L47-L71) · [Editor tab branches](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/editor/editorTabsControl.ts#L624-L636)

## Choose the owner of each surface

| Deployment | Owner | GUI3 responsibility |
| --- | --- | --- |
| Extension in VS Code or the GUI3 fork | Host owns the Activity Bar, sidebar shell, tabs and Status Bar | Contribute a View Container for navigation, a Tree View for hierarchy, scoped commands for actions and status entries for context. The host handles layout, docking and theme changes. |
| Webview or custom editor | Host owns surrounding chrome. GUI3 owns the document inside the webview. | Render the engineering view, its local toolbar and inspector. Read the host’s CSS properties for the current theme. Put editor-level commands in the native editor title when appropriate. |
| Standalone studio preview or shell implemented inside the fork | GUI3 controls the regions it renders | Use the package’s shell tokens to reproduce the geometry above. Keep table, timeline, graph and inspector defaults explicitly documented as GUI3 decisions. |

[Workbench surface and command placement](https://code.visualstudio.com/api/ux-guidelines/overview) · [Native views](https://code.visualstudio.com/api/ux-guidelines/views) · [Webview editors, theming and title actions](https://code.visualstudio.com/api/extension-guides/webview)

## Bind semantics to the current host theme

The host publishes registered color IDs to webviews as CSS custom properties. Convert dots to hyphens, preserve the case of each segment and prepend `--vscode-`. Read the foreground and background for a state together. The standalone renderer supplies fallback values when the host variable is absent. [Theme color reference](https://code.visualstudio.com/api/references/theme-color) · [Webview CSS variables](https://code.visualstudio.com/api/extension-guides/webview#theming-webview-content)

| Role | Example host properties |
| --- | --- |
| Navigation background and states | `--vscode-activityBar-background`, `--vscode-activityBar-foreground`, `--vscode-activityBar-inactiveForeground`, `--vscode-activityBar-activeBorder` |
| Sidebar and section heading | `--vscode-sideBar-background`, `--vscode-sideBar-foreground`, `--vscode-sideBarSectionHeader-background` |
| Editor content and tabs | `--vscode-editor-background`, `--vscode-editor-foreground`, `--vscode-tab-activeBackground`, `--vscode-tab-activeForeground` |
| Active selection and inactive selection | `--vscode-list-activeSelectionBackground`, `--vscode-list-activeSelectionForeground`, `--vscode-list-inactiveSelectionBackground`, `--vscode-list-inactiveSelectionForeground` |
| Icon action and keyboard focus | `--vscode-icon-foreground`, `--vscode-toolbar-hoverBackground`, `--vscode-focusBorder`, `--vscode-contrastActiveBorder` |
| Status | `--vscode-statusBar-background`, `--vscode-statusBar-foreground` |

## Place GUI3 icons in host slots

Use the GUI3 catalog to resolve the artwork for an action or application. For an extension-contributed View Container, Microsoft specifies a centered, single-color 24 × 24 icon and recommends SVG. For a custom command asset, the canvas is 16 × 16 with 1 px padding around centered 14 × 14 artwork. The host scales the contribution to suit a compact Activity Bar. Check that its silhouette remains legible at 16 px. Give each icon-only action an accessible name and let its parent button own the hit area and focus indicator. [Contribution icon specifications](https://code.visualstudio.com/api/references/contribution-points#contributes.viewsContainers) · [Command icon specifications](https://code.visualstudio.com/api/references/contribution-points#contributes.commands) · [Product icon reference](https://code.visualstudio.com/api/references/icons-in-labels)
