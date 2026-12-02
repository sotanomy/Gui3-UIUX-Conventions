# GUI3 N07 Container Atlas

**Standalone selection · @gui3/containers 0.1.0-alpha.5 · 1 December 2026**

## Review the containers

Extract the entire ZIP to a writable folder and open `START-HERE.html` in a desktop browser. The seven scenarios run from disk. The index links to two self-contained HTML demos. Use browser Back to return to the index, or use the scenario selector in the Container workbench. For Window scope, allow the companion window to open.

In **Nested Activity Bar**, select a group on the Code-OSS-style vertical rail. Use its Cursor-style horizontal row to choose a sidebar view. The chevron opens the full chooser, including views hidden by a narrow sidebar. Pin or unpin a view, switch to another group and return. Each group remembers its selected view and pins. Edit `notes.md` to check that navigation preserves the draft. Use the width and theme controls to test the same interaction in compact layouts and the four supplied themes.

The six **Container workbench** scenarios exercise pinned previews, pane resizing, tabs and sections, shared commands, nested overlays and companion browser windows. Each scenario includes a task and its expected outcome.

## Package and source

| Item | Path |
| --- | --- |
| Installable N07 package | `vendor/gui3-containers-0.1.0-alpha.5.tgz` |
| Nested Activity Bar demo | `atlas/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html` |
| Six-scenario workbench | `atlas/GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html` |
| Component registry | `containers.registry.json` |
| Editable N07 implementation, API examples and tests | `source/gui3-containers/` |
| Nested Activity Bar host and state | `demo/src/NestedActivityRecipe.tsx` |
| Adapter for a host-owned primary rail | `demo/src/HostOwnedActivitySidebar.tsx` |
| Six-scenario host and task definitions | `capture-demo/src/Workbench.tsx` and `capture-demo/src/scenarios.ts` |
| Local dependencies and pinned lint tooling | `vendor/` and `lint-toolchain/` |
| Individual file checksums | `SHA256SUMS.txt` |

The installer SHA-256 is `634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926`. The Nested Activity Bar HTML SHA-256 is `ad22a2ba79b65aa88da6bbc614df719029a8fafdac7111ac31f24505d6f72037`. Both match the independently reviewed Dev files. Each demo includes its third-party notices. The `vendor` archives retain their upstream license files.

## Build from the packed dependencies

The checked build used Node.js 24.22.3 and npm 11.19.1. Run these commands from the extracted ZIP root. They use the supplied tarballs and lockfiles.

```sh
npm ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix lint-toolchain ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
cd source/gui3-containers
npm test
node ../../lint-toolchain/node_modules/@gui3/lint/bin/gui3-lint.mjs --max-warnings 0 src
cd ../..
npm --prefix demo ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix capture-demo ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund
npm --prefix demo run typecheck
npm --prefix capture-demo run typecheck
npm --prefix demo run build
npm --prefix capture-demo run build
node scripts/refresh-atlas.mjs
```

Each demo imports the installed public N07 package. To change the package implementation, build and pack a new version from `source/gui3-containers/`, update the local tarball path and dependency lock for each consumer, then rebuild the demos. The published checksums identify the supplied files.

## Compatibility

Use alpha.5 for standalone Containers. Shared workbenches that combine Charts, Tree, Table and Forms use alpha.3. The r4 suite and its r4.1 source edition contain the earlier alpha.4 standalone snapshot. The seven scenarios in this download use alpha.5. Browser companion windows exercise the browser host. Native Code-OSS primary and auxiliary windows, command registration, manual screen-reader testing and human visual acceptance remain open.
