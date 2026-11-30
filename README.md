# GUI3 UI/UX Conventions

This repository holds the components, interaction conventions and engineering Atlases for the GUI3 workbench. Package implementations live in [packages/](packages/). Use the root to find a package, check the repository and run a package’s own commands.

## Get started

With Git, Node.js 22.13 or newer, and npm on your PATH, clone the downloaded Git bundle to a short local path. These commands work in PowerShell and a POSIX shell.

```sh
git clone GUI3-UIUX-Conventions-Repository-2026-11-30-r3.1.bundle gui3-uiux-conventions
cd gui3-uiux-conventions
npm run packages
npm run check
npm test
```

The repository ZIP opens directly at this same source tree. From an extracted ZIP you can run the npm commands above without initializing Git. If you **already have a local repository**, use the [existing-checkout instructions](docs/local-git.md) to preview and integrate changes on a review branch.

The root checks run offline without a dependency install. Open [the VS Code workspace](gui3-uiux-conventions.code-workspace) for the same commands in the Tasks menu. Each component keeps its own package.json, lockfile where supplied, and consumer tests. Use the [package development guide](docs/package-development.md) when you need to build a particular package or reproduce a released consumer.

## Find the code

| To work on… | Start here |
| --- | --- |
| Tokens, interaction primitives, layout, tables, charts or QA | The [package directory](docs/package-directory.md) links each package to its source. The [machine-readable catalog](config/package-catalog.json) records versions and status. Run `npm run packages` for a quick list. |
| A package demo or cross-package integration | Open the package’s own Atlas or its [development kit](development/). The [shared decision Atlas](atlas/decision-r1/) contains the route chooser and its historical hosts. |
| Icon artwork, workbench review or separately versioned design references | Open [references/](references/), the [Table Atlas](packages/gui3-table/gui3-table-atlas/) or the [UI Container Atlas](packages/gui3-containers/gui3-ui-container-atlas/). |
| Specifications or project workflows | [plans-specs/](plans-specs/) contains node plans. [skills/](skills/) and [prompts/](prompts/) contain the current development and release guidance. |
| Contribution and release | [Contributing](CONTRIBUTING.md) explains how to choose a package, verify changes, and reproduce a release. |

## Release and compatibility

The working distribution is **2026-11-30-r3**. The repository edition is **r3.1**, tagged `release/repo-2026-11-30-r3.1`. This edition changes repository structure and developer tooling. The package selection is the same as r3, with five mature pins and eight other working packages. N12 Patterns alpha.1 remains on hold.

Containers alpha.4 is the working package for independent use. The r3 shared host requires [Containers alpha.3](compatibility/gui3-containers-0.1.0-alpha.3/) for Tree, Table, Forms and Charts. The [build guide](docs/package-development.md) records the current limits on rebuilding Charts 0.1.0 from source.

The Git history begins with a reconstruction of the published r3 source and then records the repository conversion. The [migration notes](docs/repository-layout.md) explain which generated artifacts moved out of the working tree and how to recover the exact bytes. [Original source ZIP](https://drive.google.com/file/d/1lEWw4GfNdaNfSfwQylVDwplRsxrX4S5K/view) · [r3 runtime, offline demos and dependency kits](https://drive.google.com/file/d/1HRxXQIJPAFp8lsV5AOYni2URc5-m1erI/view)
