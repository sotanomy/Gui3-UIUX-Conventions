# @gui3/tokens 0.1.0

Use these CSS custom properties to build an engineering view that follows its Code-OSS host theme and keeps dense rows readable. The package supplies scoped styles, a JSON registry and typed token names. The generated CSS runs offline in plain HTML, React, a Code-OSS webview or a fork-owned React root.

## Use in a feature

Import the CSS once at the entry point. Put each feature, and each portal rendered in another document, inside a GUI3 root. Native Activity Bar, sidebar titles, tabs and status items remain under workbench control. The corresponding geometry tokens let a standalone preview reproduce those parts.

```tsx
import '@gui3/tokens/tokens.css';
import './registers.css';

export function RegisterPanel() {
  return (
    <section className="gui3-root registers" aria-label="Register explorer">
      <header className="registers__toolbar">
        <label>Find register <input type="search" /></label>
      </header>
      <table>
        <thead><tr><th scope="col">Register</th><th scope="col">Access</th></tr></thead>
        <tbody><tr><th scope="row">Channel status</th><td>Read only</td></tr></tbody>
      </table>
    </section>
  );
}
```

```css
.gui3-root.registers {
  background: var(--gui3-editor-bg);
  color: var(--gui3-editor-fg);
  font: var(--gui3-font-size) / var(--gui3-line-height) var(--gui3-font-ui);
}
.gui3-root .registers__toolbar {
  display: flex;
  align-items: center;
  min-block-size: var(--gui3-toolbar-height);
  padding-inline: var(--gui3-space-4);
}
.gui3-root.registers input {
  box-sizing: border-box;
  min-block-size: var(--gui3-control-height);
  color: var(--gui3-input-fg);
  background: var(--gui3-input-bg);
  border: var(--gui3-border-width) solid var(--gui3-input-border);
  border-radius: var(--gui3-radius-control);
  font: inherit;
}
.gui3-root.registers :focus-visible {
  outline: var(--gui3-focus-width) solid var(--gui3-focus-ring);
  outline-offset: calc(-1 * var(--gui3-focus-width));
}
.gui3-root.registers table { border-collapse: collapse; }
.gui3-root.registers thead tr { height: var(--gui3-table-header-height); }
.gui3-root.registers tbody tr { height: var(--gui3-table-row-height); }
```

For a standalone page, link directly to `dist/tokens.css`. In a Code-OSS webview, resolve the local stylesheet with the host webview resource API and its existing content security policy. For an auxiliary window, load the same stylesheet in the destination document. Put the current root configuration on the portal wrapper and use that window’s host theme provider.

## Choose the density

| CSS px at 100% | Compact (default) | Comfortable | Touch |
| --- | ---: | ---: | ---: |
| Feature tree row | 22 | 32 | 44 |
| Interactive table body row | 32 | 36 | 44 |
| Table header | 28 | 36 | 44 |
| Toolbar control | 28 | 32 | 44 |
| Square action target | 24 | 32 | 44 |
| Resting feature toolbar | 40 | 44 | 52 |

Set `data-gui3-density="comfortable"` or `"touch"` on the root for feature content. The 32 px default table row comes from the project’s Compact React Table v2.6.0. A read-only telemetry line can use `--gui3-data-line-height` at 24 px. The compact toolbar keeps its 40 px resting band as popovers open. Prefer minimum block sizes for interactive controls. Permit a row to grow when wrapping text or changing text size requires it. Use the touch density for a touch-oriented layout. The package leaves hybrid-device density selection to the application preference.

The classic vertical Activity Bar is 48 px wide with a 48 px high hit area and a 24 px glyph. A standalone shell can set `data-gui3-chrome="compact"` for a 36 px rail, 28 px item and 16 px glyph. Use `data-gui3-tabs="compact"` independently for 22 px editor tabs. Normal editor tabs and container titles are 35 px. The native sidebar minimum is 170 px. GUI3 starts its resizable sidebar at 320 px. Use the 22 px native tree as a reference for dense desktop navigation, with keyboard and alternate command access to item actions.

## Theme and accessibility

| Context | Configuration |
| --- | --- |
| Hosted view | Leave the theme attribute unset. Host colors are read through ordered `--vscode-*` chains. Standard workbench or webview theme classes supply the matching fallback palette when a host variable is missing. |
| Standalone review | Set `data-gui3-theme` on the GUI3 root to `light`, `dark`, `hc-dark` or `hc-light`. Light+ is the default. |
| Windows forced colors | The user’s system colors take priority in forced-colors mode. Keep a visible border and focus outline that work without shadow. |
| Reduced motion | The motion duration tokens resolve to zero under `prefers-reduced-motion: reduce`. Keyboard navigation and feedback should complete immediately. |

For example, sidebar text resolves through `--vscode-sideBar-foreground`, then `--vscode-foreground`, then its local palette color. The theme switch changes the *fallback*. Host-provided variables still win. Pair selected text with the selected background, draw focus separately and use the status-specific focus token on the status bar. The contrast tests cover the package’s four fallback palettes. User-authored host themes and final component states need their own rendered checks.

## Icon and font contract

N02 owns glyphs, PUA assignments and font binaries. Resolve actual icons with the atlas or the consuming application’s N02 adapter. Use 16 px for ordinary commands, 12 px for compact adornments, 14 px for status glyphs and 24 px for the classic vertical rail. Give the full action its accessible name. For native contributions use the corresponding icon key and host contribution point.

The N02 v6.3.0 asset named `AtlasCustomIcons` is an icon font. UI text uses the host font or the atlas’s Inter, Segoe UI, Arial fallback. Monospace text uses the host editor family or SFMono-Regular, Consolas and Liberation Mono. Pair numerical columns with `font-variant-numeric: tabular-nums` and align comparable values. A product bundling N02’s separately distributed fonts should load its approved local font assets once.

## Developer contract

| Export or file | Use |
| --- | --- |
| `@gui3/tokens/tokens.css` | Scoped CSS with host aliases and mode overrides. |
| `@gui3/tokens` | ESM exports `tokenNames` and `tokenVariable(name)`. TypeScript infers the `TokenName` union and rejects unknown literals. |
| `@gui3/tokens/registry` | JSON with token names, descriptions, CSS names, ordered host aliases, fallback values, scoped mode overrides and provenance. |
| `tokens/geometry.dtcg.json` and `tokens/palette.dtcg.json` | Editable DTCG-format inputs. The geometry and palette subpath exports expose these files to tooling. |
| `node.graph.json` | Supplied N03 manifest, including N01 and N02 input contracts and the M2 gate identifier. |

The CSS is the normal integration. For a JS consumer such as a chart, read resolved styles at a mounted GUI3 element after theme changes. `tokenVariable('selection-bg')` returns the CSS expression `var(--gui3-selection-bg)`; a canvas drawing context that needs a concrete color must read the resolved custom property with the root’s own window `getComputedStyle`.

The package’s N00 graph links record the normative N01 standards and N02 asset inputs used to assemble this distribution. Those inputs are versioned in the registry. Generated CSS and names have no module import of either sibling package. This allows standalone builds and tarball installation with no private-registry access. N03 supplies sizing and theme roles. The approved N02 distribution supplies actual artwork.

From the package root with Node.js 20 or newer:

```sh
npm run build
npm run check
npm pack
```

The build uses Node built-ins. `check` rebuilds in memory, detects stale generated files and runs focused contract tests. Install the resulting tarball with `npm install ./gui3-tokens-0.1.0.tgz`, or link the compiled CSS directly. The naming policy is additive within the 0.1 series. Coordinate renamed variables or changed defaults with downstream owners before a subsequent release.

To add a role, edit one DTCG source and give it a semantic name, type, description and provenance under `$extensions["org.gui3"]`. The GUI3 extension holds host aliases and typed mode overrides. The builder handles the DTCG types used in these files and the color alias used by shadows. Run the build and checks, then review the resulting CSS, public names and registry together. Consumer styles use only variables relevant to that feature.

## Source anchors

- [Code-OSS 1.140.0 at the pinned source commit](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) · [VS Code theme colors](https://code.visualstudio.com/api/references/theme-color) · [Webview theming](https://code.visualstudio.com/api/extension-guides/webview#theming-webview-content)
- [GUI3 App Icon Atlas v6.3.0 source folder](https://drive.google.com/drive/folders/1Kh3jlPMMvnYheikKIXTC-R_jWoj3x53v) · [GUI3 Compact React Table v2.6.0](https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit)
- [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) · [Ponytail implementation principles](https://github.com/dietrichgebert/ponytail)
