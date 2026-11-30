# Icon adapters

Use the built-in Icon for the eight N01 toolbar commands. Give a button its own accessible name and leave its child glyph decorative. For a standalone informative image, supply a nonblank label. A slot binds to its N03 dimension. The activity slot can shrink with the compact host rail.

```tsx
import { Icon } from '@gui3/ux-core';
<Icon name="inspect" size="standard" />
<Icon name="settings" size="activity" label="Settings" />
```

| Entry | Supported glyphs | What the application loads |
| --- | --- | --- |
| `Icon` | search, filter, sort-precedence, list-tree, settings, ellipsis, inspect, copy | Eight workbench paths |
| `CommercialIcon` from `@gui3/ux-core/icons/commercial` | 1,228 commercial-OSS catalog names | The optional full commercial-OSS path table, including the intentionally empty `blank` |
| `createIconAdapter(paths)` | Exactly the canonical names supplied as keys | A host-selected subset, including authorized internal artwork when supplied |

```tsx
import { createIconAdapter, fromThemeIcon, toThemeIcon, iconNameById } from '@gui3/ux-core';
import { CommercialIcon } from '@gui3/ux-core/icons/commercial';

<CommercialIcon name="register-database" size="activity" />
const canonicalName = iconNameById(1236); // register-database
const hostIcon = toThemeIcon('copy', id => new vscode.ThemeIcon(id));
const selection = fromThemeIcon(hostIcon); // copy
```

Construct a subset once when loading the view. A generated map can contain one or more entries shaped as `{ 'register-database': glyph.p }` using trusted N02 records. The returned component accepts precisely those names in TypeScript. Untrusted host IDs can be checked with `isIconName`; the adapters also reject a missing path or unsupported size at runtime. A labeled SVG carries `role="img"`. Every vector uses its original 1200 × 1200 viewBox and inherits the foreground through `currentColor`.

A ThemeIcon descriptor carries a canonical ID. Pass the host constructor callback when a native instance is required. The N15 host owns registration of custom product icon IDs, host theme colors and modifiers. `fromThemeIcon` returns `undefined` for unknown IDs and decorated label syntax. A host can choose its own fallback. The adapter never interpolates markup or reads the active window.

## Pinned source and reproducibility

The development baseline is [GUI3 App Icon Atlas 6.5.1 source](https://drive.google.com/file/d/1iE3YtXU5QgBHhM8FcItc82hc_ks8vnqh/view?usp=drivesdk). The ZIP SHA-256 is `8b5597db0fb2cbc468abe4cb5edb61dd158a8a67e0b710b085daadc1d784c55f`. The SHA-256 of `src/catalog/glyphs.json` is `142e29bdd6a5ac05253a5e4fbf0bc5f02d1b8f689bdbaf849c8721e6a4c26bb1`. Unpack the archive and run `node scripts/sync-icons.mjs PATH_TO_EXTRACTED_ATLAS` to regenerate the data, type unions and notices. The generator retains stable numeric positions and each public vector path byte-for-byte.

The current catalog contains 1,300 identifiers. It marks 72 as internal-only. Only their names and numeric positions enter this package. The M1 requirement to test against published N02 1.x npm artifacts awaits those artifacts. The current tests exercise the exact available atlas export and a structural host ThemeIcon constructor. Real Code-OSS extension-host qualification belongs to host integration.
