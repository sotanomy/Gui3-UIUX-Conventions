# Code OSS research notes

Reviewed 19 November 2026. The companion JSON is the editable inventory. Its states describe proposed atlas fixtures and are deliberately distinguished from official API contracts.

## Verified architecture

The official UX guidance distinguishes large workbench containers from items. Activity Bar items select View Containers. Those containers hold Views, which can be native trees, welcome content or webview views. The editor, panel and sidebars are different host locations; they should not be collapsed into one generic “sidebar” concept.

Source: <https://code.visualstudio.com/api/ux-guidelines/overview>

## Activity Bar implementation

The JSON includes a minimal manifest contribution and a ready-to-copy design text for the requested “new Activity Bar icon” use case. A native navigation contribution needs a View Container and at least one View with a provider. The design text explicitly separates artwork size from the workbench rail allocation.

Source: <https://code.visualstudio.com/api/references/contribution-points#contributes.viewsContainers>

## Important differences

| Surface | Placement responsibility | Relevant extension surface |
| --- | --- | --- |
| Activity Bar | Host navigation and user rearrangement | `viewsContainers.activitybar` |
| View content | Container association and provider | `views`, `createTreeView` |
| View toolbar | Contextual View actions | `menus.view/title` |
| Tree row toolbar | Item-scoped commands | `menus.view/item/context` |
| Editor toolbar | Editor-context commands | `menus.editor/title` |
| Status Bar | Workspace/context information | `createStatusBarItem` |
| Settings | Host-rendered configuration | `configuration` |

API reference: <https://code.visualstudio.com/api/references/contribution-points>

The Secondary Sidebar is user-customizable. Avoid inventing an extension manifest key named `secondarySidebar`; the official sidebar guidance describes moving Views there.

Source: <https://code.visualstudio.com/api/ux-guidelines/sidebars>

## Upstream code

The following upstream files were verified as useful implementation entry points. They are links to mutable `main`, not a pinned version contract:

- <https://github.com/microsoft/vscode/blob/main/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts>
- <https://github.com/microsoft/vscode/blob/main/src/vs/workbench/browser/parts/panel/panelPart.ts>
- <https://github.com/microsoft/vscode/blob/main/src/vs/workbench/api/browser/viewsExtensionPoint.ts>

## Interpretation of the supplied references

Ponytail is an agent skill/tooling repository. It contributes a reuse-first implementation principle, not an application UI anatomy to reproduce. Chrome Modern Web Guidance supplies platform knowledge and compatibility advice for implementation; the official VS Code UX/API sources supply the workbench vocabulary.

- <https://github.com/dietrichgebert/ponytail>
- <https://developer.chrome.com/docs/modern-web-guidance>

## Verification limits

`vscode.dev` supplied no readable page text to web retrieval. No live authenticated user workspace was opened. The fixtures should be labeled representative reconstructions, and exact upstream fidelity should be claimed only after commit pinning and browser comparison. The atlas inventory is a maintainable first coverage set of major surfaces, not an assertion of exhaustive internal DOM coverage.
