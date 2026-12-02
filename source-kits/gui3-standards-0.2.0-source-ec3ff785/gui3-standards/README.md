# @gui3/standards · 0.2.0

GUI3 N01 defines how a dense engineering view occupies a Code-OSS workbench. Use it when designing a sidebar, editor, panel, table, inspector or toolbar. Start with the host slot, choose an interaction density, then bind colors and sizes to the N03 token package.

| Start here | Use it for |
| --- | --- |
| [Workbench view standard](docs/workbench-standard.md) | Choose a region, size tree and table rows, fit commands into a split and verify the result. |
| [Code-OSS baseline](docs/codeoss-baseline.md) | Check exact shell measurements against commit-pinned implementation lines. |
| [GUI3 icon atlas contract](docs/icon-atlas.md) | Match glyph and target sizes, find real N02 artwork, preserve offline use and attribution. |
| [Studio references](docs/studio-references.md) | See which decisions draw on Adobe Spectrum, PhotoCraft, Claude Code and Ponytail. |
| [Portable React prop grammar](docs/portable-react-props.md) | Review IDs, readonly inputs, commands, ownership and slots in a portable component. |
| [Host and graph boundaries](docs/host-boundary.md) | Mount in a split or auxiliary window, dispose resources and locate the relevant gate. |
| [Machine-readable geometry and command map](contracts/workbench.json) | Compare a downstream implementation with the agreed shell, density and icon roles. |
| [Conformance and change review](docs/conformance.md) | Trace STD-REQ-001–010 to automated checks, consumer review or a native owner. Review extensions and breaking changes. |
| [Release verification](docs/verification.md) | See the measured browser, package, graph and atlas results and the remaining native-host check. |

The editable source archive also contains the print guide in `guide/` and the standalone specimen in `examples/`. Open `examples/GUI3-Workbench-Reference.html` locally to try the compiled specimen. Its source is in `examples/workbench-reference/`. The guide and the specimen are supplied separately on Drive for review.

## Use the package

Node.js 20 or later is sufficient. Run these commands from the extracted `gui3-standards` folder.

```sh
npm run check
npm pack
```

Install the resulting `gui3-standards-0.2.0.tgz` in a consumer or use the JSON by path. For example, in CommonJS, `require('@gui3/standards/workbench.json').metrics['activity-icon-size'].default` returns the default rail glyph size. A themeable React view imports its styles from `@gui3/tokens/tokens.css`. N01 has no runtime, peer, development or optional dependencies.

With the two source folders extracted side by side, check that N03 implements the N01 contract and regenerate the reference page:

```sh
node scripts/check.mjs ../gui3-tokens/tokens/geometry.dtcg.json
node examples/workbench-reference/build.mjs
```

With a local copy of the GUI3 App Icon Atlas v6.3.0 source root, append its directory to the geometry check command. This also compares seven atlas metrics and resolves all eight control and row-action glyphs.

To reuse the workflow in `.github/workflows/verify-node.yml`, reference its path from the consuming job’s `uses` key at a pinned commit of your N01 repository. It checks out the calling repository, installs Node 22 and runs its `npm run check`; the included packages require no dependency installation for that check. A caller that needs installed dependencies should provide its own setup.

The graph starter supplies the N01 manifest and M0 gate. This delivery provides reviewable development sources and verification commands. Product gate acceptance and native-fork qualification are tracked by their respective owners.

Version 0.2.0 preserves all 20 geometry keys and their 36 numeric cases. Read the additive `metricUsage` records for sizing axis, named consumers and the precise source of compact-shell and content-density overrides. The existing `metrics[role].source` still identifies the default.
