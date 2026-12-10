# GUI3 icon integration for Atlas 6.5.2

This Dev integration kit selects the React files directly from the [canonical Atlas 6.5.2 source](https://drive.google.com/file/d/11h-pIQIbJJVbdiSzL6-D4XBZj3A5ENzs/view). Standards 0.4.1 and tokens 0.4.0 govern placement. Glyph artwork and numeric identifiers are 6.5.0. The placement stylesheet is 6.5.1.

## Install into a React view

1. Copy this kit's `src/components` and `src/catalog` directories into your feature, preserving their relative layout.
2. Extract `custom-icons.css`, `custom-icons.woff2` and `custom-icons.ttf` from the [canonical font kit](https://drive.google.com/file/d/1681goTfVfPbeIB-0RGF_6uuCmYMHBGyP/view) into one font directory. Each font filename is referenced by the stylesheet.
3. Load the pinned `@gui3/tokens/tokens.css` first, followed by the font directory's `custom-icons.css`. The React components import their adjacent `icon.css`. Scope the workbench content under a `.gui3-root` element carrying the host theme, density and chrome preferences.
4. Place a decorative icon inside a named action. For an independent icon button, pass a label and the component's command handler. For a standalone labeled image, use `decorative={false}` with a label.

```tsx
import { Gui3Icon } from './components/Gui3Icon';
import { ICON_ID } from './catalog/icon-ids';

export function RegisterCommand() {
  return (
    <button type="button" aria-label="Open register database">
      <Gui3Icon iconId={ICON_ID.REGISTER_DATABASE} slot="standard" />
    </button>
  );
}
```

Use `standard` for 16 px command and tree glyphs, `compact` for 12 px close and split chevrons, `status` for the 14 px status bar, and `activity` for a 24 px regular or 16 px compact activity-bar glyph. Standalone square action targets follow the current density at 24, 32 or 44 CSS pixels. The host controls pane allocation.

## Existing Dev files

The versioned `icon-ids-v6.5.0.ts` in Dev contains the current numeric IDs. The adjacent historical `Gui3Icon-v6.5.0.tsx` expects the older export `ICON_SLUGS_BY_ID`; the current map exports `ICON_SLUGS`. Use the component and ID map delivered together in this kit. For Code-OSS product icons, use `packages/vscode-gui3-icons/` in the source ZIP, retaining its internal font path. The release's notices and glyph-level classifications describe the artwork repertoire bundled in the font.

`integration-map.json` records all 38 existing integration assets at review time, their Drive identities and hashes, and which entries match a file in the canonical archive. `verification.json` records the actual size, action target and font loading checks for four themes, three densities and two chrome modes in Chromium and Firefox. The same browser checks exercised keyboard activation of numeric icon ID zero and the accessible name of a standalone image. Both adapters compiled in strict TypeScript. Native Code-OSS testing remains a separate step.
