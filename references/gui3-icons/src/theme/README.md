# Atlas workbench themes

Atlas UI 6.5.2 consumes the unchanged `@gui3/tokens` 0.4.0 stylesheet at `src/styles/themes/gui3-tokens.css`. The font, artwork and catalog are from Atlas 6.5.0. Both named-theme license notices are in `public/licenses/`.

| Choice | CSS profile on the body |
| --- | --- |
| Follow system (initial preference) | `auto` |
| GitHub Light Default | `light` |
| One Dark Pro | `dark` |
| High Contrast Light | `hc-light` |
| High Contrast Dark | `hc-dark` |

The native selector saves the preference under `gui3.atlas.theme` in local storage. Follow system tracks OS color-scheme changes through CSS. In a Code-OSS host, a recognized workbench or webview class on the scope or an ancestor selects the automatic fallback. An explicit profile selects its own fallback. Defined host `--vscode-*` properties take priority over standalone fallbacks, and forced-colors mode uses system colors.

The Atlas document sets `.gui3-root` on its body. Supply host variables on that body or an ancestor so the token aliases resolve there. Page content, the dialog and the popover all share the scope. A portal in a different document or shadow tree needs the token stylesheet and its own scoped root and theme attributes there.

The React preview saves content density under `gui3.atlas.density`. Its inspector provides Compact, Comfortable and Touch settings. Content density follows the token profile independently of Activity Bar geometry.
