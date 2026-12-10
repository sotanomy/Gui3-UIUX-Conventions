# GUI3 Containers 0.1.0-alpha.2

N07 supplies an inner sidebar, an inline split pane and a responsive action toolbar for a feature mounted in a GUI3 workbench. This developer candidate targets the layout portion of M5. Use the host to supply the available area, feature state and actions.

This compatibility build accepts N06 alpha.1 and alpha.2. The N07 implementation and public types are identical to the alpha.1 build.

## Install and use

Download the four tarballs first. Install them together in a React application so npm can resolve the private package graph.

```sh
npm install ./gui3-tokens-0.4.0.tgz ./gui3-ux-core-0.1.0.tgz ./gui3-primitives-0.1.0-alpha.2.tgz ./gui3-containers-0.1.0-alpha.2.tgz react@19 react-dom@19
```

```tsx
import {useState} from 'react';
import {SidebarViewFrame, SplitPane, Toolbar} from '@gui3/containers';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';

export function SignalWorkspace() {
  const [signal, select] = useState(0);
  const names = ['Capture clock', 'Stream ready'];
  return <section className="gui3-root" data-gui3-theme="light" data-gui3-density="compact">
    <Toolbar label="Signal actions"
      actions={[{id: 'next', label: 'Inspect next signal', shortLabel: 'Next', icon: 'inspect'}]}
      onCommand={command => { if (command.id === 'next') select(i => 1 - i); }}/>
    <SplitPane primaryLabel="Signals pane width" defaultSize={240} storageKey="signals.explorer"
      minSecondarySize={120}
      primary={<SidebarViewFrame title="Signals">{names[signal]}</SidebarViewFrame>}>
      <article aria-label="Signal inspector">{names[signal]}</article>
    </SplitPane>
  </section>;
}
```

### SplitPane

The first slot occupies the logical inline-start edge. The separator points to that pane through `aria-controls`, announces its current width in CSS pixels and accepts pointer, touch and keyboard input. Left and Right arrows move 8 px. Shift increases the step to 32 px. Home and End select the current bounds. In a right-to-left workbench the arrows still move the sash in the direction pressed. Escape or loss of pointer capture cancels a drag. The parent retains selection and inspector state while the layout changes.

Set `defaultSize` for an uncontrolled pane. An optional, workspace-specific `storageKey` remembers the last committed size in the owning window's local storage. Restricted storage falls back to memory. The N03 sidebar width and minimum supply the defaults. Set `minSecondarySize` to reserve space for the content. If both requested minimums exceed the available width, the primary pane yields. The requested width returns when the host grows again.

Set `size` and handle `onCommand={({size}) => setWidth(size)}` for a controlled pane. A numeric input can write to the same state for direct entry. The live drag preview writes one CSS property per animation frame and updates the separator value. Keyboard changes and the end of a drag emit `{type: 'resizePane', size}`. Controlled mode leaves persistence to its owner.

### Toolbar and ActionBar

Both names reference the same component. Supply ordered actions with unique stable IDs, an accessible full label and an N05 workbench glyph. N06 Button owns activation. N05 roving focus owns Left, Right, Home and End. A disabled action is skipped. The toolbar emits `{type: 'invokeAction', id}`.

| Measured toolbar width | Rendering |
| --- | --- |
| Above 735 px | Glyph and full label |
| 531 through 735 px | Glyph and short label, falling back to the full label |
| 530 px and below | Glyph, optional badge and full accessible name |

The inline row uses the N03 toolbar height for its active density. A badge remains visible and associated with its action. If a long action list exceeds the available space, the row scrolls horizontally. Focused actions scroll into view. For the eight names accepted by the built-in renderer, use N05's `WorkbenchIconName` type.

### SidebarViewFrame

Use the title and optional actions in the header, and pass the feature's scrolling content as children. The surrounding host sets the available height. To pin the toolbar above the remaining space, give the host two grid rows, `auto minmax(0, 1fr)`.

## Build and check

Unzip the source, open its package directory, then supply the released foundation and candidate tarballs alongside the project. Substitute the actual download paths in this command.

```sh
npm install --no-save ../gui3-tokens-0.4.0.tgz ../gui3-lint-0.1.0.tgz ../gui3-ux-core-0.1.0.tgz ../gui3-primitives-0.1.0-alpha.2.tgz react@19 react-dom@19
npm run check
npm pack
```

The source includes AGENTS.md, TypeScript, CSS, the registry, Node regression tests and the canonical N07 graph record. The check command builds and type-checks the package, exercises the registry and controls, and runs N04 lint with zero warnings allowed. TypeScript emits ESM and declarations. Installable tarballs contain the compiled modules. The package exports the registry at `@gui3/containers/registry`.

## Remaining M5 scope

CollapsibleSection, Tabs, Card, ScrollArea, Modal, Drawer, PreviewModal and CommandPalette remain planned. The N13 conformance suite, sustained 60 fps measurement on a named device and native Code-OSS host testing remain open. The included regression suite measures event and animation-frame behavior, bounds, cancellation, persistence, RTL keyboard logic and server-rendered accessibility semantics.
