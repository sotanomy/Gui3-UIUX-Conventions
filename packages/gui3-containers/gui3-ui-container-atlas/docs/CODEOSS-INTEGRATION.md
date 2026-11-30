# Porting the atlas into Code OSS

The browser shell imitates workbench placement so references are easy to browse. A production extension should use the native host shell and contribute its content through supported APIs.

| Atlas region                   | Native implementation                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| Activity rail item             | `contributes.viewsContainers.activitybar`                                          |
| Application/container explorer | `contributes.views` and a `TreeDataProvider`                                       |
| Reference page                 | A webview panel for custom DOM/CSS state sheets                                    |
| Inspector                      | A `WebviewViewProvider` or native tree; users can move it to the Secondary Sidebar |
| Open/copy commands             | `contributes.commands` and `commands.registerCommand`                              |
| Editor action                  | `contributes.menus["editor/title"]` with a contextual `when` clause                |
| View toolbar                   | `contributes.menus["view/title"]`                                                  |
| User configuration             | `contributes.configuration`                                                        |

Do not reproduce the browser's title bar, native activity bar or status bar inside a webview. Do not modify `src/vs/workbench` or Code OSS core contribution modules for ordinary extension features. Keep catalog data independent from extension-host services so the same records can power browser review and native review.

Use `--vscode-*` tokens at the content root with standalone Light+ fallbacks. Use Codicons for host actions. Native locations accepting `ThemeIcon` use its icon ID; custom Activity Bar contribution artwork uses a centered monochrome SVG. A glyph's visual size is separate from the button target and the host rail allocation.

Use a strict webview content security policy and local webview resource URIs. Send semantic messages across the extension bridge; validate their shape and authorize resource access in the extension host. Preserve state identity across resizes and do not force startup activation to render a navigation icon.

This repository is a browser reference workbench. Native extension-host operation, product-exact keyboard bindings and integration performance remain separate validation work.

Primary references:

- <https://code.visualstudio.com/api/ux-guidelines/overview>
- <https://code.visualstudio.com/api/extension-guides/tree-view>
- <https://code.visualstudio.com/api/extension-guides/webview>
- <https://code.visualstudio.com/api/references/contribution-points>
