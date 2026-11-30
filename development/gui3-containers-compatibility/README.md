# GUI3 N07 Containers

This developer kit contains `@gui3/containers@0.1.0-alpha.3`, the matching React/TypeScript source, the packed GUI3 dependencies, and an interactive Atlas. N07 owns its containers’ layout and focus behavior. The consuming feature owns the selected record, command callbacks, and data.

## Review the shell

Open **n07-container-atlas.html** in a desktop browser. The file contains its own scripts, fonts, and styles. Its review paths cover pane resizing, tabs and sections, command dispatch, overlays, and window ownership.

To choose a package first, open **n06-scenario-atlas.html** and choose the package decision tree. Its N07 recommendations link to the companion workbench in this directory.

**Pinned preview walkthrough.** Select A and open its preview. Pin the preview, select B in the editor, then expand the preview. It should still show A. Close it and check the editor, scroll position, and focus. The editor’s selection should still be B.

| When the feature needs… | Use | Check |
| --- | --- | --- |
| A named sidebar or resizable editor boundary | SidebarViewFrame, SplitPane | Resize with pointer and keyboard. Check the current record after resizing. |
| A compact group of commands | Toolbar (also exported as ActionBar) | Narrow the host and invoke the same command by its accessible name. |
| Independent sections of one subject | CollapsibleSection, Card, ScrollArea | Collapse and reopen a section. Check the draft value and scroll behavior. |
| Alternate views of one subject | Tabs | Move focus across tabs and activate the view. Check an existing draft when returning. |
| A side inspector or focused task | Drawer, Modal | Open a second layer, press Escape, and check which control receives focus after each closure. |
| Temporary inspection while working elsewhere | PreviewModal | Pin A, select B, expand, close, and compare the two subjects. |
| Searchable access to existing commands | CommandPalette | Run one action from the toolbar and from the palette. Both should reach the same callback. |

## Install and verify

Extract the entire ZIP to a local directory. The commands below run from the extracted root in PowerShell, Command Prompt, or a POSIX shell. Node.js 24 and npm 11 match the build environment. The initial install retrieves the public dependencies pinned in each lockfile. GUI3 packages resolve from the local tarballs. Opening the prebuilt Atlas requires only the HTML file.

```sh
npm ci --strict-peer-deps
npm run check
```

The check verifies the SHA-256 inventory, imports the installed N07 registry and components, runs the source tests and lint, and repacks the source into a temporary directory. The repacked tarball must match the distributed tarball byte for byte.

To install in an existing React 19.2 project, copy the `packages` directory alongside its `package.json`. Install the runtime peers and N07 in one command:

```sh
npm install --strict-peer-deps ./packages/gui3-tokens-0.4.0.tgz ./packages/gui3-ux-core-0.1.0.tgz ./packages/gui3-primitives-0.1.0-alpha.2.tgz ./packages/gui3-containers-0.1.0-alpha.3.tgz react@19.2.0 react-dom@19.2.0
```

See `source/gui3-containers/README.md` for the component APIs and style imports. The package registry is exposed at `@gui3/containers/registry`.

## Rebuild the Atlas

```sh
cd demo
npm ci --strict-peer-deps
npm run typecheck
npm run build
```

The build writes `demo/dist/n07-container-atlas.html`. The build inputs and fonts are local after installation. The checked-in candidate can be reviewed directly with the root HTML.

## Repeat the browser checks

From the extracted root:

```sh
cd qa
npm ci --strict-peer-deps
npx playwright install chromium firefox
npm test
node verify-atlas.mjs ../n07-container-atlas.html
```

The browser fixture installs the packed candidate as a separate consumer. Its report is under `qa/evidence/`. See `qa/README.md` for runner options and the scope of the recorded checks. The Atlas and QA fixture have separate package manifests and lockfiles so each can be run independently.

## Check the permitted peer versions

After installing the QA dependencies and Chromium, run `npm run verify:peers` from the kit root. This tests the four combinations of React/React DOM 18.3.1 or 19.2.0 and N06 alpha.1 or alpha.2. Each combination installs in a fresh temporary consumer, server-renders the public APIs, invokes a nested command palette, and checks focus after dismissal. The older N06 tarball under `compatibility/` supports this check. Use the alpha.2 package under `packages/` for new development.

## Release scope

N07 at alpha.3 is a developer candidate for N08 Tree and N09 Forms integration. M5 remains open pending evidence from the real Code-OSS host and integrated feature consumers. The browser checks exercise the web package, including the documented secondary-document behavior when a corresponding result is recorded. See `evidence/` for the kit verification and `qa/evidence/` for observed browser results.

[Package decision tree](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n06-scenario-atlas.html#decisions) · [Release Index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) · [Plans-Specs](https://drive.google.com/drive/folders/1MBuoJuhYVL7c-zF_8RDiF15J5jlFuBpi)
