# GUI3 UI/UX Conventions

This repository holds the components, interaction conventions and engineering Atlases for the GUI3 workbench. Package implementations live in [packages/](packages/). Use the root to find a package, check the repository and run a package’s own commands.

## Get started

With Git 2.31+, Python 3.9+, Node.js 22.13+ and npm on your PATH, clone the downloaded Git bundle to a short local path. These commands work in PowerShell and a POSIX shell.

```sh
git clone GUI3-UIUX-Conventions-Repository-2026-12-01-r4.1.bundle gui3-uiux-conventions
cd gui3-uiux-conventions
npm run packages
npm run check
npm test
npm run verify:release:test
```

The repository ZIP opens directly at this same source tree. From an extracted ZIP you can run the npm commands above without initializing Git. If you **already have a local repository**, use the [existing-checkout instructions](docs/local-git.md) to preview and integrate changes on a review branch.

The root checks run offline without a dependency install. Open [the VS Code workspace](gui3-uiux-conventions.code-workspace) for the same commands in the Tasks menu. Each component keeps its own package.json, lockfile where supplied, and consumer tests. Use the [package development guide](docs/package-development.md) when you need to build a particular package or reproduce a released consumer.

## Find the code

| To work on… | Start here |
| --- | --- |
| Tokens, interaction primitives, layout, tables, charts or QA | The [package directory](docs/package-directory.md) links each package to its source. The [machine-readable catalog](config/package-catalog.json) records versions and status. Run `npm run packages` for a quick list. |
| A package demo or cross-package integration | Open the package’s own Atlas or its [development kit](development/). The [shared decision Atlas](atlas/decision-r1/) contains the route chooser and its historical hosts. |
| Icon artwork, workbench review or separately versioned design references | Open [references/](references/), the [Table Atlas](packages/gui3-table/gui3-table-atlas/) or the [UI Container Atlas](packages/gui3-containers/gui3-ui-container-atlas/). |
| Specifications or project workflows | [plans-specs/](plans-specs/) contains node plans. Start a new agent assignment with [shared context v6](prompts/shared-context-v6.txt), the matching [planner or executor prompt](prompts/), and the [operating guides](skills/). The v4 and v5 files reproduce prior assignments. |
| Contribution and release | [Contributing](CONTRIBUTING.md) explains how to choose a package, verify changes, and check a release candidate offline with `npm run verify:release`. |

## Release and compatibility

Use the **r4 consumer runtime** to install or try one of the thirteen selected packages. Its filename is `GUI3-Latest-Standard-Working-Release-2026-11-30-r4.zip`. Use this repository to edit a package. **Repository edition r4.1** includes the offline release checker accepted in Iteration 0007. The source ZIP and Git bundle share the tagged tree at `release/repo-2026-12-01-r4.1`, a descendant of the published r4 source and the accepted checker commit `16a746ae`. The three entries in `GUI3-Latest-Standard-2026-12-01-r4.1.sha256` identify the r4 runtime ZIP, r4.1 source ZIP and r4.1 bundle. [Current downloads](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM) · [Selection and host compatibility](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=480263902)

The r4 selection carries the same thirteen package versions and npm tarball digests as r3. Five carry formal mature pins. The remaining selections have a named working scope, including the bridge’s SVG support. Inspect the exact replay and owner in the [package catalog](config/package-catalog.json). Patterns alpha.1 is still held in Dev.

**Add a chart.** Start with `@gui3/charts` for the six React components. The offline host uses `@gui3/echarts-offline-bridge` for the `echarts` peer. Its Drive location is under Charts, and its Git and runtime package directory remains `packages/gui3-echarts-offline-bridge/`. For a shared host with Tree, Table, Forms or Charts, use the supplied [Containers alpha.3 compatibility source](compatibility/gui3-containers-0.1.0-alpha.3/). Containers alpha.4 serves standalone use. The [build guide](docs/package-development.md) records the outstanding Charts source rebuild limitations.

Editable implementation, build fixtures, and the earlier repository history support development and reproducible checks. Per-run QA, withdrawn candidates and archived downloads are linked from their owning Dev records. See the [r3 migration notes](docs/repository-layout.md) to restore legacy fixtures and replay earlier packages.
