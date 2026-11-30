# GUI3 Primitives 0.1.0-alpha.2

N06 supplies all 18 Wave 2 primitives for feature-owned workbench surfaces. The [control standard](docs/control-standard.md) specifies how to choose a primitive, who owns each state, how keyboard and pointer interactions commit, and how host layout and color reach the same component. The [application reference](docs/application-reference.md) connects those decisions to 39 documented tools.

This is a development candidate for N07 integration and N13 verification. The registry at `@gui3/primitives/registry` records each control’s intent, role, keyboard model, value owner and command boundary.

## Install and render

Use Node 20.19+ with a React 18.2+ or 19 host. Download the three local tarballs from GUI3. Install them together so npm can resolve the private peers.

```sh
npm install ./gui3-tokens-0.4.0.tgz ./gui3-ux-core-0.1.0.tgz ./gui3-primitives-0.1.0-alpha.2.tgz react@19 react-dom@19
```

```tsx
import {useState} from "react";
import {ButtonGroup, IconButton, Input, ToggleButton} from "@gui3/primitives";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";

export function InspectorTools({inspect}: {inspect: () => void}) {
  const [query, setQuery] = useState("");
  const [pinned, setPinned] = useState(false);
  return (
    <section className="gui3-root" data-gui3-theme="light" data-gui3-density="compact">
      <label htmlFor="filter">Filter registers</label>
      <Input id="filter" value={query} onCommand={c => setQuery(c.value)} />
      <ButtonGroup aria-label="Inspector actions">
        <IconButton icon="inspect" aria-label="Inspect selected register" onCommand={inspect} />
        <ToggleButton pressed={pinned} onCommand={() => setPinned(!pinned)}>Pin</ToggleButton>
      </ButtonGroup>
    </section>
  );
}
```

Use the package root or one ESM subpath per control, such as `@gui3/primitives/IconButton`. The caller imports CSS once under the N03 root. Density and theme come from N03 and accept host overrides. The control stylesheet defines no fallback palette or global selectors.

## Controls and ownership

| Controls | Public behavior |
| --- | --- |
| Button, IconButton, CloseButton | N05 BasePressable owns native activation, disabled and pending suppression, forwarded native ref and typed `onCommand({type:"press", entityId?})`. Set `variant="primary"` to use N03 primary styling. Name an icon-only button with a nonblank `aria-label`. CloseButton draws the compact close glyph. |
| ToggleButton, ButtonGroup | The parent controls `pressed`; keyboard focus and pressed state can vary independently. Group adjacent controls using a named `role="group"`. Their native Tab order is preserved. |
| Input, Select | Associate each input with a native label, aria-label or aria-labelledby. Use controlled `value` and `onCommand({type:"change", value, entityId?})`, or use `defaultValue` and submit a native form. Use Input for text, search, URL, password, telephone, email or number entry. Its value remains a string so the parent can validate a partial edit. Select takes native option children and one value. |
| Badge, Kbd, Skeleton | Badge exposes its content in normal reading order. Kbd marks up keyboard terms. Skeleton is a motion-free decorative placeholder. The region that is loading owns its busy state and status message. |

The decision matrix and exact input/output types for **CopyButton, SegmentedButton, DropdownButton, SplitButton, Combobox, Tooltip, HoverCard and Popover** are in the [control standard](docs/control-standard.md). Use one value or action identity across presentations. Keep a search candidate, a draft edit, a committed selection and the latest application readback distinct.

Only the eight workbench glyphs available on N05's default adapter are accepted by IconButton. CloseButton binds one existing N02 close path using N05's subset adapter. The original Codicons license and attribution are in `notices/`. App-specific artwork can use N05's own adapters inside a labeled Button. The package includes no icon catalog, font binary, or private glyph set.

## Rebuild from source

Unzip the source. From its package directory, install N03, N04 and N05 using the downloaded files (replace each path with its real location). npm resolves the public dependencies from a configured registry or populated cache.

```sh
npm install --no-save ../gui3-tokens-0.4.0.tgz ../gui3-lint-0.1.0.tgz ../gui3-ux-core-0.1.0.tgz react@19 react-dom@19
npm run check
npm pack
```

The check validates all 18 registry entries and CSS token references, compiles positive and negative TypeScript consumer cases, runs the package’s Node tests and invokes N04. The developer kit adds two independent, packed React consumers. See its verification report for browser coverage and versions.

## Integration and M3

The original N07 alpha.1 pins N06 alpha.1 exactly. Use the companion N07 alpha.2 when both nodes are installed together. Its peer declaration accepts either N06 release and its runtime and declarations match N07 alpha.1 byte-for-byte.

M3 remains open for the disabled-contrast policy, target Code-OSS review, and visual approval against the target renderer. N02 adapter/distribution parity remains a separate upstream dependency. Browser automation and screen-reader usability require distinct evidence.

### Contrast evidence for PRM-REQ-004

N01 specifies `--gui3-disabled-fg` for disabled controls. N03 0.4.0 resolves this foreground over `--gui3-editor-bg` as follows. Values use the shipped standalone sRGB colors and WCAG relative luminance.

| Theme | Foreground | Background | Contrast |
| --- | --- | --- | ---: |
| GitHub Light Default | #b0b0b0 | #ffffff | 2.17:1 |
| One Dark Pro | #7a7c80 | #282c34 | 3.35:1 |
| High Contrast Light | #767676 | #ffffff | 4.54:1 |
| High Contrast Dark | #a5a5a5 | #000000 | 8.53:1 |

The Wave spec sets 4.5:1 for all states. The light and dark disabled pairs fall below that target. M3 stays open pending a token or policy decision. Show the reason for disabling an operation as normal readable text outside the disabled control. Hosts that supply `--vscode-disabledForeground` or `--vscode-editor-background` override the standalone values and must measure their resolved pair. CSS forced-colors mode also uses system colors.
