# @gui3/tokens 0.4.0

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

Set `data-gui3-density="dense"`, `"comfortable"` or `"touch"` on the root for feature content. `dense` gives desktop inside pages 24 px controls, table rows and headers and a 32 px toolbar, after the storytold Craft compact size set. The 32 px default table row comes from the project’s Compact React Table v2.6.0. A read-only telemetry line can use `--gui3-data-line-height` at 24 px. The compact toolbar keeps its 40 px resting band as popovers open. Prefer minimum block sizes for interactive controls. Permit a row to grow when wrapping text or changing text size requires it. Use the touch density for a touch-oriented layout. The package leaves hybrid-device density selection to the application preference.

Inside pages read six more fixed roles: `--gui3-label-column-width` (112 px, the inspector and form label column), `--gui3-dialog-button-min-width` (84 px), `--gui3-menu-min-width` (200 px), `--gui3-tooltip-max-width` (320 px), `--gui3-ruler-size` (18 px, canvas rulers) and `--gui3-tooltip-delay` (500 ms before a tooltip shows). They do not change with density.

The classic vertical Activity Bar is 48 px wide with a 48 px high hit area and a 24 px glyph. A standalone shell can set `data-gui3-chrome="compact"` for a 36 px rail, 28 px item and 16 px glyph. Use `data-gui3-tabs="compact"` independently for 22 px editor tabs. Normal editor tabs and container titles are 35 px. The native sidebar minimum is 170 px. GUI3 starts its resizable sidebar at 320 px. Use the 22 px native tree as a reference for dense desktop navigation, with keyboard and alternate command access to item actions.

## Theme and accessibility

| Context | Configuration |
| --- | --- |
| Hosted view | Leave the theme attribute unset. Host colors are read through ordered `--vscode-*` chains. Standard workbench or webview theme classes supply the matching fallback palette when a host variable is missing. |
| Standalone review | Set `data-gui3-theme` on the GUI3 root to `light`, `dark`, `hc-dark` or `hc-light`. GitHub Light Default is the default. |
| Windows forced colors | The user’s system colors take priority in forced-colors mode. Keep a visible border and focus outline that work without shadow. |
| Reduced motion | The motion duration tokens resolve to zero under `prefers-reduced-motion: reduce`. Keyboard navigation and feedback should complete immediately. |

For example, sidebar text resolves through `--vscode-sideBar-foreground`, then `--vscode-foreground`, then its local palette color. The theme switch changes the *fallback*. Host-provided variables still win. Pair selected text with the selected background, draw focus separately and use the status-specific focus token on the status bar. The contrast tests cover the package’s four fallback palettes. User-authored host themes and final component states need their own rendered checks.

All 47 color roles have a host-first chain in regular display modes. Five type roles have verified host bindings: UI font size and family, editor font family, and the two 12 px roles through the standard label-size token. The 18 px line box is a GUI3 geometry decision. Set the local line height alongside a deliberate typography override if longer text needs more room. Code-OSS 1.140.0 exports the registered size `fontSize.label1` as `--vscode-fontSize-label1`. [Pinned size registry](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/platform/theme/common/sizes/baseSizes.ts#L55-L58) · [Pinned webview exporter](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/contrib/webview/browser/themeing.ts#L72-L91)

In a Shadow Root, attach the stylesheet inside that shadow tree and place a `.gui3-root` element inside it. Mirror the explicit theme and density on that element, as outer host-class selectors cannot cross the shadow boundary. Auxiliary windows also need their own copy of the stylesheet. Host color variables can inherit across the shadow host. A separate document requires its own host theme provider. To test a product-specific theme, scope its overrides to `.gui3-root[data-gui3-theme="brand-x"]` and restrict those overrides to `@media (forced-colors: none)` so system color preferences retain priority.

### Named standalone display profiles

| Root attribute | Result |
| --- | --- |
| `data-gui3-theme="light"` | GitHub Light Default, GitHub theme extension 6.3.5 |
| `data-gui3-theme="dark"` | One Dark Pro, standard variant of Binaryify’s extension 3.20.7 |
| `data-gui3-theme="hc-light"` / `"hc-dark"` | GUI3 High Contrast Light / Dark |
| `data-gui3-theme="auto"` | Follow a recognized host theme class or the OS color scheme. CSS updates when the preference changes. |
| Attribute omitted | Follow a recognized host theme class. A standalone root otherwise starts in GitHub Light Default. |

An explicit profile chooses fallback values. Host-provided `--vscode-*` properties remain authoritative in standard and high-contrast themes. The forced-colors media rule supersedes both for system colors. Supplying `auto` on a plain HTML root works without JavaScript. A theme picker may instead resolve its “Follow system” preference to the effective concrete profile. Geometry, rail and tab settings, reduced motion, and pointer density use their existing independent paths.

Color roles are authored in `tokens/palette.dtcg.json`. Each role records `profileSources.light` and `.dark`: the source key, raw hex value and mapping method. Inspect `note`, `compositeOver`, `baseBeforeAdjustment` or `replacementKey` when present. Native transparent list backgrounds are precomposited over the editor canvas to provide stable, opaque standalone surfaces. Example: GitHub’s translucent selected-row source `#afb8c133` becomes `#eff1f3` on white. An explicitly injected host color can remain translucent.

The two profiles draw from the selected extensions’ workbench colors and three TextMate scopes. GUI3 adjusts specific values for its measured text and control surfaces. The One Dark Pro general focus border `#3e4452` becomes its published inline-chat focus accent `#61afef`. The GitHub active-rail marker uses its blue accent for sufficient contrast on white. These adaptations are recorded per role. MIT copies for both upstream sources are bundled under `licenses/`.

| Role | Intended consumer |
| --- | --- |
| `success-fg` | Passing evidence check, with a checkmark and a status label |
| `disabled-fg` | Native disabled control with its unavailable state expressed programmatically |
| `syntax-keyword-fg`, `syntax-string-fg`, `syntax-comment-fg` | Three independently styled text runs in an editor-background code specimen |

A disabled label is excluded from the active text contrast contract. Any explanation of why a command is disabled uses ordinary supporting text. For focus drawn **inside** an active row or primary button use `selection-fg` or `button-fg` with its own surface. Workbench host CSS supplies symbol or description colors as semantic proxies for the small syntax specimen; a full editor should use its actual tokenizer. A standalone token sample such as a source comment always uses the declared editor background.

## Icon and font contract

N02 owns glyphs, PUA assignments and font binaries. Resolve actual icons with the atlas or the consuming application’s N02 adapter. Use 16 px for ordinary commands, 12 px for compact adornments, 14 px for status glyphs and 24 px for the classic vertical rail. Give the full action its accessible name. For native contributions use the corresponding icon key and host contribution point.

The N02 v6.5.0 icon-font stack is `AtlasCustomIcons, codicon`. Apply `--gui3-font-icon` to a glyph painted from the local atlas font. Keep the semantic label in the UI font. UI text uses the host font or the atlas’s Inter, Segoe UI, Arial fallback. Monospace text uses the host editor family or SFMono-Regular, Consolas and Liberation Mono. Pair numerical columns with `font-variant-numeric: tabular-nums` and align comparable values. A product bundling N02’s separately distributed fonts should load its approved local font assets once.

### Atlas 6.5.0 binding map

| Public CSS role | Default | Current N02 definition |
| --- | --- | --- |
| `--gui3-icon-size` | 16 px | `gui3.icon.grid.standard` |
| `--gui3-icon-compact-size` | 12 px | `gui3.icon.grid.compact` |
| `--gui3-toolbar-height` | 40 px | `gui3.icon.grid.toolbarRow` |
| `--gui3-font-icon` | AtlasCustomIcons, codicon | `gui3.icon.fontFamily` |
| `--gui3-activity-icon-size` | 24 px | `slot-density-inspector/parts.ts`, `slot-activity.grid` |
| `--gui3-icon-status-size` | 14 px | `slot-density-inspector/parts.ts`, `slot-status.grid` |
| `--gui3-control-height` | 28 px | `gui3-compact-40px-toolbar/parts.ts`, `compact-search.grid` |
| `--gui3-popover-header-shift` | 0 px | `gui3-compact-40px-toolbar/states.ts`, `filter-popover-open.acceptance` |

Template paths in the table are relative to the atlas’s `src/templates/` directory. In the compiled registry, current DTCG-backed roles carry `atlasPath`. A fixture-backed role carries `atlasFixture` with its source file, record ID, field and measurement excerpt. `previousAtlasPath` records the prior N02 path for migrated metrics. Consumers using N03 CSS keep their existing names. Direct consumers of N02 metadata can use the current binding type to show a working source reference.

For a register explorer, resolve `gui3.icon.glyph["register-database"].$value` during asset preparation. In 6.5.0 this is the actual PUA character U+F6D0. Load the approved N02 local font in the same document and render the resulting character in a span adjacent to the “Register database” label:

```tsx
<span className="register-glyph" aria-hidden="true">{registerGlyph}</span>
<span>Register database</span>
```

```css
.gui3-root .register-glyph {
  font-family: var(--gui3-font-icon);
  font-size: var(--gui3-icon-size);
  line-height: 1;
  color: inherit;
}
```

The icon adapter owns glyph lookup and handles unavailable font assets. N02’s file and palette fingerprints are recorded in `tokens/icon-atlas.lock.json`, also exposed under `registry.upstream.iconAtlas`. The compiler emits semantic roles only. Glyph IDs, tone classes, font binaries and license notices for artwork travel with N02 or the consuming product.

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
npm run check:pack
npm pack
```

The build uses Node built-ins. `check` rebuilds in memory, detects stale generated files and runs focused contract tests. Install the resulting tarball with `npm install ./gui3-tokens-0.4.0.tgz`, or link the compiled CSS directly. Version 0.4.0 intentionally switches the standalone light and dark palettes. Geometry, original host chains, the 95 public names and the previous high-contrast behavior remain compatible. The release adds five state and syntax roles, 46 opaque text/surface pairs and 18 indicator/surface pairs. Compatible new roles and modes use minor releases. Retain deprecated aliases for at least one minor release and coordinate removal, renaming, or a changed baseline in a major release.

To add a role, edit one DTCG source and give it a semantic name, type, description and provenance under `$extensions["org.gui3"]`. The GUI3 extension holds host aliases and typed mode overrides. The builder handles the DTCG types used in these files and the color alias used by shadows. Run the build and checks, then review the resulting CSS, public names and registry together. Consumer styles use only variables relevant to that feature.

## Machine-readable checks for GUI3-SPEC-N03

The two DTCG source files define each role’s default, type, group, provenance, host aliases and valid mode overrides. Source `host` entries retain the 0.1.0 suffix format, such as `sideBar-foreground`. Registry entries expose full names such as `--vscode-sideBar-foreground`. The additional named profile metadata is available at `@gui3/tokens/profiles` and `registry.themeProfiles`. Each profile lists its source, release, source file hash, pinned revision, license and attribution where applicable. The original `gui3-workbench-0.1.0` ID identifies the release in which those defaults were established.

The palette’s `textOn` entries name supported opaque text/surface pairings and their intended uses. The generated registry exposes `textPairs: [{ foreground, background, usage }]` and `contrastPolicy`. For a selected fallback profile, resolve each role using `role.modes[mode] ?? role.fallback`. For a live customized panel, measure its computed foreground and surface separately. Re-evaluate the pair at the point of use when components add transparency, images, or a local color override. The contract covers inactive selection, primary-button hover, and diagnostic text on editor, sidebar, overlay, hover and inactive-selection surfaces. The inactive rail glyph, borders, shadows and focus indicators have distinct non-text uses. On active selection use the selected foreground, including for diagnostic labels.

| Check | Where it runs |
| --- | --- |
| Source and generated output agree byte for byte. | `npm run check` |
| All 106 names agree across DTCG, browser CSS, ESM, TypeScript and the registry. All CSS rule targets resolve to a GUI3 root. | `npm run check` |
| Host variables precede applicable profile fallbacks; forced colors use system colors. Density leaves native chrome alone. | `npm run check` for declaration/contract checks, browser review for computed values |
| 46 text pairs meet 4.5:1 and 18 indicator pairs meet 3:1 in all four standalone palettes. | `npm run check` prints the measured minimum. |
| CSS fits 20,000 raw bytes and 4,000 gzip bytes at compression level 9. Host aliases are limited to two lookups, and transitive GUI3-to-host references to three. | `npm run check` prints actual byte sizes and depths. |
| An offline consumer installs the tarball with an empty npm cache, imports all export paths and reads the CSS, data and declarations. | `npm run check:pack`, also run in CI |
| N01 and N03 agree on the shared numeric geometry contract. | From N03, run `node ../gui3-standards/scripts/check.mjs ./tokens/geometry.dtcg.json` with both repositories present. |

The stylesheet requires zero JavaScript to apply. Browsers still resolve CSS variables, calculate styles, lay out and paint the UI. The checks measure payload and property chains. They do not measure frame rates. Native CSP, auxiliary-window wiring, full component accessibility and M2 sign-off belong to integration and product review.

To verify the actual N02 source, extract the pinned archive into a directory, then run:

```sh
npm run check:atlas -- ../gui3-app-icon-atlas ../gui3-app-icon-atlas-v6.5.0-source.zip
```

The first argument is the extracted directory containing `VERSION`. The optional second argument checks the archive bytes. The verifier matches all seven input file fingerprints, the four DTCG bindings, four fixture measurements, and the local font family and register-glyph metadata. Standalone package CI uses the embedded source lock and compatibility tests; the cross-repository check also requires the referenced atlas files.

To independently compare the named-theme mappings with the published artifacts, pass both theme JSON files to the built-in check:

```sh
npm run check:themes -- ../github-extension/themes/light-default.json ../onedark-extension/themes/OneDark-Pro.json
```

The check pins both files by SHA-256 and verifies each direct, mapped and TextMate literal, including the original color cited by an adjustment. Registered host defaults are supplied by the pinned Code-OSS implementation. The registry separately publishes `indicatorPairs: [{foreground, background, minimum, usage}]` for graphical indicators. Host overrides and custom product palettes require rechecking at the rendered surface.

## Source anchors

- [GitHub Light Default generator at the source revision](https://github.com/primer/github-vscode-theme/blob/ad3f17519f2f7d7060afffac2b557c69c4534610/src/theme.js) · [One Dark Pro standard profile at the source revision](https://github.com/Binaryify/OneDark-Pro/blob/19db06b98d3a4e553ac87f421a7125718a6ce7bb/themes/OneDark-Pro.json)


- [Code-OSS 1.140.0 at the pinned source commit](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) · [VS Code theme colors](https://code.visualstudio.com/api/references/theme-color) · [Webview theming](https://code.visualstudio.com/api/extension-guides/webview#theming-webview-content)
- [GUI3 App Icon Atlas v6.5.0 source archive](https://drive.google.com/file/d/1pUss4WigBN1ZmEEG8g2r_OPljdsKVLKi/view) · [GUI3 Compact React Table v2.6.0](https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit)
- [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/) · [Ponytail implementation principles](https://github.com/dietrichgebert/ponytail)
