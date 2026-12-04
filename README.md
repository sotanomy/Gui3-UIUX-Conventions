# GUI3 UI/UX Conventions

GUI3 is a workbench component library and a set of UI/UX conventions. Editable component source lives in [packages/](packages/), versions and status live in [config/package-catalog.json](config/package-catalog.json), and four collections organize releases, candidates, proposals and decisions: **Latest Standard**, **Dev**, **Ideas** and **Control**.

**Agent workspace** · [Wave 2 task pool](https://github.com/users/duongtu-codex/projects/3/views/6) · [Ready to pull](https://github.com/users/duongtu-codex/projects/3/views/8) · [Four session prompts](control/iterations/0024/plan.md#four-assignments) · [Research board](https://github.com/users/duongtu-codex/projects/3/views/1) · [Milestones](https://github.com/users/duongtu-codex/projects/3/views/4) · [Agent assignments](https://github.com/users/duongtu-codex/projects/3/views/2)

| Owning area | Where it belongs |
| --- | --- |
| **Latest Standard** · Install a selected package or open its offline Atlas | [latest-standard/](latest-standard/) records the version, supported use and downloads. [GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases) hosts versioned deliveries. |
| **Dev** · Build or review a candidate | [dev/](dev/) holds candidates and test evidence. Download a build from its [Actions run](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/workflows/check.yml). |
| **Ideas** · Propose an interaction or study another application | [ideas/](ideas/) holds the reference catalog. [Open a proposal](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/new?template=proposal.yml) to discuss a change. |
| **Control** · Find who selected a version, why, and for which host | [control/](control/) holds decisions, reconciliation and iteration handoffs. |
| **Iterations** · Start or resume agent work | Open the [iteration directory](control/iterations/) on `main` for the plan, slot prompts and outputs. The [agent instructions](AGENTS.md) and [planning skill](skills/gui3-plan-and-dispatch/SKILL.md) explain how to publish and execute a new iteration. |

The [Drive migration inventory](docs/drive-migration.md) traces the four collections back to all 853 original files. The [source kit index](source-kits/) makes additional packaged source searchable.

## Get started

Clone to a short local path on Linux, Windows (PowerShell) or macOS, then run `npm run doctor` to verify Node.js 22.13+, npm 10+, Git 2.31+ and Python 3.9+ (`py -3`, `python` or `python3`), inspect the package catalog, run the offline checks, and build and pack `@gui3/tokens`:

```sh
git clone --filter=blob:none --single-branch https://github.com/duongtu-codex/Gui3-UIUX-Conventions.git gui3-uiux-conventions
cd gui3-uiux-conventions
npm run doctor
npm run packages
npm run check
npm test
npm run verify:release:test
npm --prefix packages/gui3-tokens run build
npm --prefix packages/gui3-tokens run check:pack
```

`npm run doctor` exits `0` when the base offline toolchain is ready and reports optional tools separately (`uv` or `pymilvus`/`google-genai` for index tests, authenticated `gh` or redacted `GEMINI_API_KEY`/`ZILLIZ_TOKEN`/`ZILLIZ_URI` bindings for semantic search, and `gh` for GitHub Releases) without blocking offline work. Open [the VS Code workspace](gui3-uiux-conventions.code-workspace) to run **GUI3: Check prerequisites** and the check/test tasks from the Tasks menu, or open the repository in [GitHub Codespaces or a local dev container](.devcontainer/devcontainer.json), which runs `npm run doctor` automatically on creation.

The repository ZIP opens directly at this same source tree; `npm run doctor`, `npm run packages`, `npm run check`, `npm test` and the Tokens build work without `.git` metadata (`npm run verify:release:test` still uses `git` on `PATH` to build bundle fixtures). If you **already have a local repository**, use the [existing-checkout instructions](docs/local-git.md) to preview and integrate changes on a review branch. Each component keeps its own `package.json`, lockfile where supplied, and consumer tests; see the [package development guide](docs/package-development.md) to build other packages or reproduce a released consumer.

## Find the code

Run `python3 scripts/rag_search.py "keyboard focus restoration"` to find source by meaning and exact terms. Scope any directory with `--dir`, or pass several quoted questions to search them in one hosted run. [Search filters, branch edits and automatic indexing](docs/code-search.md)

| To work on… | Start here |
| --- | --- |
| Tokens, interaction primitives, layout, tables, charts or QA | The [package directory](docs/package-directory.md) links each package to its source. The [machine-readable catalog](config/package-catalog.json) records versions and status. Run `npm run packages` for a quick list. |
| A package demo or cross-package integration | Open the package’s own Atlas or its [development kit](development/). The [shared decision Atlas](atlas/decision-r1/) contains the route chooser and its historical hosts. |
| Icon artwork, workbench review or separately versioned design references | Open [references/](references/), the [Table Atlas](packages/gui3-table/gui3-table-atlas/) or the [UI Container Atlas](packages/gui3-containers/gui3-ui-container-atlas/). |
| Specifications or project workflows | [plans-specs/](plans-specs/) contains package node plans. The [planner and executor prompts](prompts/) apply the repository planning rules. Package assignments also use [shared context v6](prompts/shared-context-v6.txt) and the [operating guides](skills/). |
| Contribution and release | [Contributing](CONTRIBUTING.md) explains how to choose a package, verify changes, and check a release candidate offline with `npm run verify:release`. |

## Release and compatibility

**Standalone Containers 0.1.0 and UI Container Atlas 0.9.0.** For a standalone React workbench or offline container design review, use component release [`release/containers-v0.1.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/containers-v0.1.0) (**GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0**). It ships `gui3-containers-0.1.0.tgz`, `GUI3-Containers-0.1.0-runtime.zip` (`START-HERE.html` with the capture explorer/inspector workbench, two-level Nested Activity Bar and single-file Atlas), `GUI3-Containers-0.1.0-source.zip` (with vendored offline peer and lint tarballs), `GUI3-Containers-0.1.0.bundle`, all three `ui-container-atlas-v0.9.0` formats (`.html`, `-html.zip`, `-source.zip`) and `GUI3-Containers-0.1.0.sha256`. [Control decision](control/releases/containers-0.1.0/README.md) · [Containers downloads](latest-standard/gui3-containers/DOWNLOADS.md) · [UI Container Atlas downloads](latest-standard/gui3-containers/gui3-ui-container-atlas/DOWNLOADS.md) · [Independent replay](dev/gui3-containers/0.1.0/README.md).

Open `START-HERE.html` from the **r5 consumer runtime** to review the 13 selected packages. Its Container Atlas opens the standalone two-level Activity Bar and six container scenarios. The runtime filename is `GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip`. Repository edition r5 contains their editable source and the release checker introduced in r4.1. The source ZIP and Git bundle share the tagged tree at `release/repo-2026-12-01-r5`. Verify all three files against `GUI3-Latest-Standard-2026-12-01-r5.sha256`. [Download r5 from GitHub Releases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/repo-2026-12-01-r5) · [Original archive](latest-standard/releases/).

The r4 selection carries the same thirteen package versions and npm tarball digests as r3. Five carry formal mature pins. The remaining selections have a named working scope, including the bridge’s SVG support. Inspect the exact replay and owner in the [package catalog](config/package-catalog.json). Patterns alpha.1 is still held in Dev.

**Add a chart.** Start with `@gui3/charts` for the six React components. The offline host uses `@gui3/echarts-offline-bridge` for the `echarts` peer. Its release records are under [Charts](latest-standard/gui3-charts/), and its Git and runtime package directory is `packages/gui3-echarts-offline-bridge/`. For a shared host with Tree, Table, Forms or Charts, use the supplied [Containers alpha.3 compatibility source](compatibility/gui3-containers-0.1.0-alpha.3/). Containers 0.1.0 serves standalone use (while edition r5 retains its frozen alpha.5 selection). The [build guide](docs/package-development.md) records the outstanding Charts source rebuild limitations.

Editable implementation, build fixtures, and the earlier repository history support development and reproducible checks. Per-run QA, withdrawn candidates and archived downloads are linked from their owning Dev records. See the [r3 migration notes](docs/repository-layout.md) to restore legacy fixtures and replay earlier packages.
