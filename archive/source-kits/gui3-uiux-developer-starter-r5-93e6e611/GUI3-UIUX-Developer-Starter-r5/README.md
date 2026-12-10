# GUI3 UI/UX developer starter

Build and check a small React workbench feature against the selected GUI3 r5 standards. The register inspector uses the published select and icon button, the host-aware theme tokens and a command that preserves register ID 0. [Open the working example](preview/index.html).

## Run locally

Extract the entire ZIP. Open a terminal in the folder containing `package.json`. The starter includes the npm packages, lockfile, compiler and cross-platform preview builder. Node.js 24 LTS and npm are the prerequisites.

```sh
npm ci --offline --strict-peer-deps --no-audit --no-fund
npm run check
```

Open `preview/index.html` in a browser. Choose **Control · 0**, tab to **Inspect selected register** and press Enter. The result should read **Last inspected register: 0**. Choose **Status · 1** and activate the same action with Space. Clear the selection to see the disabled state. Edit the two files below, run the check again and refresh the page.

- The parent owns the selected register and the result. [src/main.tsx](src/main.tsx)
- The reusable control receives a selection and reports a command. Its styles inherit the current theme and density. [src/InspectSelection.tsx](src/InspectSelection.tsx) · [src/inspect-selection.css](src/inspect-selection.css)

## Apply the standard to a feature

| Decision | What to use | How to review it |
|---|---|---|
| Workbench geometry | Start with the N01 workbench contract. Compact tree rows are 22 CSS px, table rows 32, controls 28 and toolbars 40 at 100% zoom. Compact glyph actions have a 24 px target. | Measure the allocated pane. For a table toolbar, shorten its identity at 735 px, use glyph labels at 530 px and test a single row at 320 px. [Geometry contract](reference/workbench.json) · [Standards Atlas](atlases/GUI3-Standards-Demo-Atlas-0.4.1.html) |
| Themes and density | Mount content beneath `.gui3-root` and use the named `--gui3-*` variables. Let N03 map Code-OSS host colors. Theme, content density, Activity Bar and editor tab sizing each have their own setting. | Review GitHub Light Default, One Dark Pro and both high-contrast themes. Exercise visible focus and the host's forced colors. [Token registry](reference/tokens.registry.json) · [Token Atlas](atlases/GUI3-N03-Tokens-0.4.0-Atlas.html) |
| Components and commands | Use public N06 primitives, registered icons and N05 commands. Give a glyph-only action an accessible name. Carry the actual entity ID through the command, including zero. | Try keyboard-only operation, empty selection, the first item, and focus return after dismissal. [Register inspector](preview/index.html) · [Desktop review checklist](reference/GUI3-Desktop-Review-Checklist.md) |
| Containers and navigation | Pin N07 alpha.5 for the standalone nested Activity Bar. Shared Charts, Tree, Table and Forms hosts use alpha.3. The outer bar selects the activity group and the inner horizontal bar selects a view. | In the standalone Atlas, choose Search under Workspace, switch to Analysis, then return. Check remembered selection and keyboard focus. [Container Atlas download](https://drive.google.com/file/d/1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB/view) |
| Source ownership | Review the parent layout with a populated wireframe. Keep pane geometry with the parent and behavior with the component. Find the existing token, primitive or command before adding one. | Name the owner, changed files, tested view and remaining host checks in the handoff. [Development standard](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit) |

## Developer commands

| From the starter folder | Result |
|---|---|
| `npm run check` | Verifies the released inputs, type-checks the React sample, runs the GUI3 CLI and editor rules, checks registry contrast and rebuilds the offline preview. |
| `npm run lint:ui` | Scans `src` with zero warnings allowed. [Lint Rule Atlas](atlases/GUI3-Lint-0.1.0-Rule-Atlas-1.0.0.html) |
| `npm run lint:editor` | Applies the released ESLint and Stylelint configurations. The two root config files can be reused in a consuming workspace with the same installed tools. |
| `npm run lint:negative` | Deliberately exits 1. The two example files demonstrate how the tool reports a raw color and a native button. Replace the color with an N03 semantic token and the button with an N06 primitive. |
| `npm run qa:matrix` | Lists 48 combinations of theme, density, Activity Bar and editor tabs for planning browser runs. [QA Atlas](atlases/GUI3-N13-QA-Conformance-Atlas.html) |
| `npm run qa:contrast` | Evaluates the 256 registered text and indicator pairs and prints open policy findings. PRM-REQ-004 tracks disabled text in standalone light and dark. |
| `npm run build:preview` | Rebuilds the three local preview files from the editable React and CSS sources. |
| `node scripts/verify-inputs.mjs` | Rechecks all 207 release-sourced files, including the offline npm dependencies, before or after installation. [Source map and SHA-256 values](UPSTREAM.json) |

For an existing application, add the selected GUI3 tarballs and their declared peers using the application's package manager. Keep its lockfile and add the released lint configs to its existing lint pipeline. Configure the lint target to cover the feature's source. If the owning application runs inside Code-OSS, record keyboard, focus, theme and host shortcut evidence in that host.

## Version and release evidence

The starter uses **standards 0.4.1, tokens 0.4.0, lint 0.1.0 and UX Core 0.1.0**. Its example uses the selected **primitives 0.1.0-alpha.2**. Its registry checks use **QA 0.1.0-alpha.1**. The complete runtime and Git bundle are distributed from the release folder. [Release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) · [Release downloads](https://drive.google.com/drive/folders/1X7SitaAPeQdkI-m3qmJDsIJ3IW4vn0qM)

In the full r5 Git checkout, run these commands from the repository root. The package check validates identities, peer ranges, exports, source producers and release pins. The final command exercises the release-checker regressions.

```sh
npm run packages
npm run check
npm test
npm run verify:release:test
```

Source tag `release/repo-2026-12-01-r5` at `6db2fa4720dd21761ae8a3631e52c732efa4282a`. The temporary repository-wide consistency gate belongs to the Iteration 0010 Dev candidate. Its current verdict and repair owner are recorded in the integration receipt. [Source update guide](https://docs.google.com/document/d/14VgnJ6qz6Era5P2EBPcbXwOXuu6Wr4j5qKstsxoaQn0/edit) · [0010 status](https://docs.google.com/document/d/1L85bnbVgQtNZr0nfg9aU3NaasaiptpmC/edit)
