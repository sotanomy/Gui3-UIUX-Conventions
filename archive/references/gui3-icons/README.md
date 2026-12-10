# GUI3 App Icon Atlas 6.5.2

The workbench uses N01 desktop standards 0.4.1 and N03 tokens 0.4.0. N02 artwork remains at 6.5.0, with 1,300 registered IDs, 1,299 drawings and one intentional blank. The registry includes 64 chip-engineering entries. Its 1,228 commercial-tier records and 72 internal Marvell records retain their original classifications. The full font includes both tiers. Filtering a manifest leaves the font unchanged. [Asset and license notices](THIRD-PARTY-NOTICES.md)

## Open or build the atlas

Open `gui3-app-icon-atlas-v6.5.2.html` for the full offline catalog, saved icons, subsets, standards and downloads. The HTML ZIP also includes `gui3-app-icon-atlas-v6.5.2-react.html`, the compiled React workbench with its fixture gallery.

From the source directory, use Node 20.19+ or 22.12+ and npm.

```sh
npm ci
npm run verify
npm run dev
```

`npm run build:workbench` type-checks and bundles the React entry. `npm run build:html` produces both standalone files. `npm run build` verifies the project and generates the release archives. `npm run build:font` assembles the reusable font ZIP from the published artwork.

## Select, inspect and resize

Select an icon to update the active workbench selection. Pin the inspector to keep that icon visible while exploring another selection. Copy and download actions in the inspector use its displayed icon. Unpin to return to the current selection. Open the full catalog directly at `#container=ecosystem.all-glyphs&glyph=systemrdl-spec`.

Under **Inspector → Layout**, choose Compact, Comfortable or Touch density, enter pane widths or restore defaults. Drag a docked separator or focus it and use Left/Right for one pixel, Shift+Left/Right for sixteen pixels, Home/End for its limits, or 0 for the standard width. Width, density and theme selections persist where browser storage is available. On narrow screens, the toolbar buttons open each pane as a drawer.

Browser regression checks run on the generated offline HTML. Run `npm ci --prefix qa`, install a supported Playwright Chromium browser using `(cd qa && npx playwright install chromium)`, then run `npm test --prefix qa`. Set `GUI3_BROWSER_PATH` to use an existing browser executable.

## Use an icon in a real view

Place `custom-icons.css`, `custom-icons.woff2` and `custom-icons.ttf` together. From the font ZIP, load `tokens.css` (N03), `custom-icons.css` (font and selectors), then `gui3-icon.css` (placement bridge). The source copy of the bridge is `src/components/icon.css`. In the standalone menu it downloads as `icon.css`, the filename imported by the React components. A root carrying `gui3-root` scopes theme, density and shell preferences.

```html
<div class="gui3-root" data-gui3-theme="auto" data-gui3-density="compact">
  <button type="button" class="gui3-icon-btn" aria-label="Clear filter">
    <i class="gui3-icon codicon codicon-close-compact"
       data-gui3-icon-slot="compact" aria-hidden="true"></i>
  </button>
</div>
```

The action owns its accessible name and hit target. The glyph inherits its foreground from the control. Set a native button’s `disabled` attribute when its action is unavailable. For detached windows and shadow roots, load the same styles in the owning document or root and carry across the current theme and density.

| Placement | Slot | N03 role | Regular size |
| --- | --- | --- | --- |
| Command, tree or tab | `standard` | `--gui3-icon-size` | 16 px |
| Close or split chevron | `compact` | `--gui3-icon-compact-size` | 12 px |
| Status Bar | `status` | `--gui3-icon-status-size` | 14 px |
| Activity Bar | `activity` | `--gui3-activity-icon-size` | 24 px in a 48 × 48 cell. Compact chrome uses 16 px in a 36 × 28 cell. |

The standalone square action uses `--gui3-action-target-size` (24/32/44 px in compact/comfortable/touch). Toolbar controls use `--gui3-control-height` (28/32/44 px). Optical previews can enlarge a drawing to inspect the artwork. A gallery zoom setting has no effect on an installed icon’s workbench slot.

## React, Rust and Code-OSS

`Icon.tsx` accepts the existing slug/prefix aliases, CSS or numeric `size`, and all 1,300 typed canonical names. `Gui3Icon.tsx` uses the branded `IconId` from `src/catalog/icon-ids.ts` and its exported `ICON_ID` constants. Both components import the adjacent `icon.css` and accept `slot`. Keep the numeric ID file in the sibling `catalog` directory when copying the typed component. Load the font stylesheet once in the application.

```tsx
<button type="button" aria-label="Open register database" onClick={openRegisterDatabase}>
  <Gui3Icon iconId={ICON_ID.REGISTER_DATABASE} slot="activity" />
</button>
<Icon name="systemrdl-spec" slot="standard" showName label="SystemRDL specification" />
<Icon name="register-database" size={36} label="Enlarged register database artwork" />
```

Use `onClick` on a standalone `Icon`, or `onCommand` on a standalone `Gui3Icon`, to get a native button. In an existing button, use a decorative child. Explicit `size`, `sizePx`, or the raw CSS override `--gui3-icon-px` takes precedence over the slot. `rust-rsx/gui3_icon.rs` shares the slot attribute and numeric IDs. RSX callers can pass a `Gui3IconSlot` or a numeric `size_px`.

The extension manifest in `packages/vscode-gui3-icons` registers the product icon theme and full icon contributions. `vscode-icons-commercial.json` describes the 1,228 commercial-tier contributions. Inspect native behavior using an Extension Development Host and **Preferences → Product Icon Theme**. The browser preview exercises web rendering. [VS Code product icon theme guide](https://code.visualstudio.com/api/extension-guides/product-icon-theme)
