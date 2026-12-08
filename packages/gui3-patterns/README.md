# @gui3/patterns 0.1.0-alpha.2

`MasterDetail` pairs a register tree and grid (master) with an inspector and a three-rail chart (detail). Alpha 2 graduates the N12 alpha 1 holds.

| Hold | Contract | How it is met |
| --- | --- | --- |
| H-1 | The tree is keyboard navigable | `onTreeCommand` handles N08 `focus` commands and feeds `activeId`, so ArrowDown, Home and End move `aria-activedescendant`. |
| H-2 | Tree and grid scroll offsets, tree expansion and ID 0 survive layout changes | Master and detail never remount. Layout is `data-layout="split" \| "stacked"` on one element. `useScrollMemory` re-applies offsets after a switch. IDs are compared with `!== null`, never by truthiness. |
| H-3 | The pattern inherits the host theme | The root sets `data-gui3-theme` and `data-gui3-density` only when `theme` or `density` is passed. |

Escape in the detail pane first lets a field revert its draft. A second Escape returns focus to the master element that opened the detail: the exact row `Inspect` button or the tree.

```tsx
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css'; // and containers, tree, forms, table, charts
import '@gui3/patterns/styles.css';
import { MasterDetail } from '@gui3/patterns';

<main className="gui3-root" data-gui3-theme="dark" style={{ blockSize: '36rem' }}>
  <MasterDetail />
</main>
```

Compose the parts yourself with `useMasterDetailState`, `MasterDetailShell`, `RegisterTree`, `RegisterGrid`, `RegisterChartDetail` and `RegisterInspector`. `./fixtures` exports synthetic register data and `./state` the layout mechanics. The registry recipe lists the source files to copy; `scripts/check-manifest.mjs` keeps their digests current.

## Offline flagship

`node packages/gui3-patterns/flagship/build.mjs [--out DIR]` writes one self-contained `index.html` (default `flagship/dist/`): an Atlas frame with a 48 px activity bar, a 320 px explorer tree, a MasterDetail editor (compact table master, three-rail SVG chart detail), a 280 px inspector and a 22 px status bar. Choose the theme with `?theme=dark|light|hc-dark|hc-light` or the hash. `document.documentElement.dataset.flagshipReady` becomes `"true"` after the first render.

Peers: `@gui3/tokens`, `ux-core`, `primitives`, `tree`, `forms`, `table`, `charts` and React. The test and build commands run from the repository root staging described in `tools/repository/functional-suite.mjs`.
