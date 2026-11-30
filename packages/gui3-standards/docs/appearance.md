# Choosing a workbench theme

Use GitHub Light Default for the GUI3 standalone light appearance and the standard One Dark Pro variant for dark. Bind controls to N03 semantic roles so an embedded view follows the host’s chosen colors. Changing the palette preserves the independently chosen Activity Bar size, tab height, content density, focus, draft and applied configuration.

## Standalone profiles

Set the data attribute on the applicable `.gui3-root`. The stable keys let an existing consumer keep its saved preference. The high-contrast presets belong to GUI3. **Follow system** is a selection policy.

| Setting | Fallback colors in a standalone view | Audit anchor |
| --- | --- | --- |
| No attribute | GitHub Light Default, including when the OS prefers dark | Deterministic initial standalone appearance |
| `light` | GitHub Light Default | Editor `#ffffff`, text `#1f2328`, sidebar `#f6f8fa` |
| `dark` | One Dark Pro | Editor `#282c34`, text `#abb2bf`, sidebar `#21252b` |
| `hc-light` or `hc-dark` | High Contrast Light or High Contrast Dark | Inspect selection, focus rings and labeled severity messages in both |
| `auto` | Follow the operating system’s light/dark preference | Changing the preference updates the view without losing draft state |

## How a color resolves

1. Determine the fallback palette. An explicit `light`, `dark`, `hc-light` or `hc-dark` selects that palette. On an unmarked root or one marked `auto`, a recognized host theme class supplies the fallback. With no recognized class, `auto` follows the system and an unmarked root starts in light.
2. Resolve each semantic role independently. For example, a defined `--vscode-editor-background` supplies the editor background ahead of the chosen fallback, including with an explicit preset. This preserves host customizations and works when the host supplies only some roles. Use the registry’s host key for each role.
3. When operating-system forced colors are active, use the user’s system colors. Keep visible control outlines, Selected and Current labels, and the glyph-plus-text status message. An explicit GUI3 high-contrast palette can also be used without active OS forced colors.

The N03 registry exposes `themeProfiles[mode]` for each fixed profile, with a display label, origin and revision. Its mapping records distinguish original extension values, inherited Code-OSS values, composited colors and GUI3 accessibility adjustments. For example, One Dark Pro’s published focus border is `#3e4452`. Use the emitted `--gui3-focus-ring` on each actual backdrop. For transparent fills, record and test the surface used for compositing. A package consumer can inspect `require('@gui3/tokens/registry')`.

## Match native VS Code to the system

Install **GitHub Theme** (`GitHub.github-vscode-theme`) and **One Dark Pro** (`zhuangtongfa.material-theme`) in the target host. To make native VS Code switch between the two installed themes with the operating system, merge these entries into the user’s `settings.json`. A Code-OSS distribution must make the same extensions available through its configured extension source.

```json
{
  "window.autoDetectColorScheme": true,
  "workbench.preferredLightColorTheme": "GitHub Light Default",
  "workbench.preferredDarkColorTheme": "One Dark Pro"
}
```

Native VS Code chooses its active theme through its own settings. Its editor can apply the extension’s language-specific highlighting and provider semantic tokens. The GUI3 workbench contract governs interface roles and standalone fallback colors. A webview or embedded component consumes the `--vscode-*` roles supplied by the active host. [VS Code theme settings](https://code.visualstudio.com/docs/configure/themes#_automatically-switch-based-on-os-color-scheme) · [GitHub Theme extension](https://marketplace.visualstudio.com/items?itemName=GitHub.github-vscode-theme) · [One Dark Pro extension](https://marketplace.visualstudio.com/items?itemName=zhuangtongfa.material-theme)

## Source and review

GitHub Theme 6.3.5 declares `themes/light-default.json` for GitHub Light Default. One Dark Pro 3.20.7 declares `themes/OneDark-Pro.json` for its regular variant. The `appearance.presets` entries in the [N01 public contract](../contracts/workbench.json) identify each release, extension, exact selected file, immutable source revision and SHA-256 of the selected JSON. [GitHub Theme generator](https://github.com/primer/github-vscode-theme/blob/ad3f17519f2f7d7060afffac2b557c69c4534610/src/theme.js) · [One Dark Pro standard variant](https://github.com/Binaryify/OneDark-Pro/blob/19db06b98d3a4e553ac87f421a7125718a6ce7bb/themes/OneDark-Pro.json)

Review the deployed component on its actual background in all supported modes. For ordinary-sized meaningful text, test for at least 4.5:1. For a visual cue necessary to identify a control or state, test for at least 3:1 against its adjacent colors where the non-text contrast criterion applies. Disabled controls are exempt from these contrast criteria. Keep their reason readable, and exercise keyboard focus, forced colors and the state transitions separately. Use the [control review](control-states.md) to inspect the capture form. [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
