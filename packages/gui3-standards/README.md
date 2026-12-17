# @gui3/standards · 0.5.0

GUI3 N01 defines how a dense engineering view occupies a Code-OSS workbench. Use it when designing a sidebar, editor, panel, table, inspector or toolbar. Start with the host slot, choose an interaction density, then bind colors and sizes to the N03 token package.

| Start here | Use it for |
| --- | --- |
| [Workbench view standard](docs/workbench-standard.md) | Choose a region, size tree and table rows, fit commands into a split and verify the result. |
| [Inside-page desktop standard](docs/inside-pages.md) | Build the content of an editor, view or studio as a dense desktop page: page anatomy, the Dense density, controls, the inspector label column, lists, keys and dialogs, after the storytold Craft apps. |
| [Professional desktop checklist](docs/pro-desktop-checklist.md) | Review 45 concrete desktop anti-patterns. Each includes a preferred pattern and a test for the actual pane, input and workflow. |
| [Aesthetic rules](docs/aesthetics.md) | Keep spacing, corners, type, icon and label pairs, proportion, alignment, colour and depth on Code-OSS values, with the outside sources that agree and an automated audit. |
| [IDE layout tokens](docs/ide-layout-tokens.md) | See every size, corner, color and type role of the IDE layout in the Workbench Base atlas, in Dark 2026 and Light 2026, and what it changed from the reviewed screenshot. |
| [Code-OSS baseline](docs/host-baseline.md) | Check exact shell measurements against commit-pinned implementation lines. |
| [GUI3 icon atlas contract](docs/icon-atlas.md) | Match glyph and target sizes, find real N02 artwork, preserve offline use and attribution. |
| [Named themes and precedence](docs/appearance.md) | Resolve a named standalone preset, system preference, high contrast and host colors. |
| [Control-state matrix](docs/control-states.md) | Separate keyboard focus, draft selection, applied configuration, disabled commands and four engineering message severities. |
| [Studio references](docs/studio-references.md) | See which decisions draw on Adobe Spectrum, PhotoCraft, the Craft framework, Claude Code and Ponytail. |
| [Portable React prop grammar](docs/portable-react-props.md) | Review IDs, readonly inputs, commands, ownership and slots in a portable component. |
| [Host and graph boundaries](docs/host-boundary.md) | Mount in a split or auxiliary window, dispose resources and locate the relevant gate. |
| [Machine-readable geometry and command map](contracts/workbench.json) | Compare a downstream implementation with the agreed shell, density and icon roles. |
| [Conformance and change review](docs/conformance.md) | Trace STD-REQ-001–013 to automated checks, consumer review or a native owner. Review extensions and breaking changes. |
| [Release verification](docs/verification.md) | See the measured browser, package, graph and atlas results and the remaining native-host check. |

The editable source archive also contains the print guide in `guide/` and the standalone specimen in `examples/`. Open `examples/GUI3-Workbench-Reference.html` locally to try the compiled specimen. Its source is in `examples/workbench-reference/`. The guide and the specimen are supplied separately on Drive for review.

## Use the package

Node.js 20 or later is sufficient. Run these commands from the extracted `gui3-standards` folder.

```sh
npm run check
npm pack
```

Install the resulting `gui3-standards-0.4.1.tgz` in a consumer or use the JSON by path. For example, in CommonJS, `require('@gui3/standards/workbench.json').metrics['activity-icon-size'].default` returns the default rail glyph size. A themeable React view imports its styles from `@gui3/tokens/tokens.css`. N01 has no runtime, peer, development or optional dependencies.

With the two source folders extracted side by side, check that N03 implements the N01 contract and regenerate the reference page:

```sh
node scripts/check.mjs ../gui3-tokens/tokens/geometry.dtcg.json
node examples/workbench-reference/build.mjs
```

With the GUI3 App Icon Atlas 6.5.0 source extracted, pass its root as the second argument. The checker reads three DTCG dimensions, checks four placement dimensions against the source fixtures, resolves the eight command glyphs and compares the IDs, PUA characters and exact vector paths of three engineering placements. Exercise the negative cases against the same extracted source.

```sh
node scripts/check.mjs ../gui3-tokens/tokens/geometry.dtcg.json ../gui3-app-icon-atlas ../gui3-tokens/registry/tokens.registry.json
node scripts/check-atlas-regressions.mjs ../gui3-app-icon-atlas
```

To reuse the workflow in `.github/workflows/verify-node.yml`, reference its path from the consuming job’s `uses` key at a pinned commit of your N01 repository. It checks out the calling repository, installs Node 22 and runs its `npm run check`; the included packages require no dependency installation for that check. A caller that needs installed dependencies should provide its own setup.

The graph starter supplies the N01 manifest and M0 gate. This delivery provides reviewable development sources and verification commands. Product gate acceptance and native-fork qualification are tracked by their respective owners.

Version 0.4.0 adds `appearance` and `interactionStates` to the public workbench contract. The base standalone light and dark keys now display **GitHub Light Default** and **One Dark Pro**. Review any golden screenshots that depended on the earlier palettes. The `iconAtlas`, 20 geometry roles, 36 measurement cases and eight table-command mappings retain their 0.3.0 definitions. Open the compiled specimen’s **Control states** view to exercise pending, blocked and applied edits.

Version 0.4.1 adds the [desktop checklist data](contracts/pro-desktop-checklist.json) under the public export `@gui3/standards/pro-desktop-checklist.json`. Its stable group and item IDs support search, deep links and review notes. To edit it, update the JSON, run `node scripts/checklist.mjs --write`, then run `npm run check`. This patch keeps the geometry, theme profiles, control-state semantics and N03 0.4.0 compatibility from N01 0.4.0.

Unreleased: the [inside-page desktop standard](docs/inside-pages.md) and the checklist's **Inside pages** group (nine items, 36 in all). The contract gains an opt-in `dense` content density (24 px controls, table rows and headers, 32 px toolbar, 22 px tree rows), taken from the storytold Craft compact size set; Compact stays the default and its values are unchanged. Needs N03 with the matching `dense` mode. The package version is not bumped here.
