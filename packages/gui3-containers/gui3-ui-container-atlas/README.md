# UI Container Atlas

A Code OSS-style reference workbench for finding UI containers, comparing authored states and copying enough context into a design request. Version 0.9.0 uses GUI3 0.4.0 semantic tokens and adds the expandable Capture Properties template (`atlas-templates.capture-properties`). Open **Appearance** in the title bar to choose a theme or density. The workbench remembers both choices in this browser. Pin an inspected element to keep its state and owner visible while browsing. The atlas includes reusable GUI3 templates and reference collections covering Code-OSS, communication and engineering tools, Adobe desktop products and React Spectrum. The canvas and workspace collection adds 11 applications. Each collection documents selected surfaces.

## Build or review

| You want to | Open or run |
| --- | --- |
| Open the full interactive atlas offline | Download `ui-container-atlas-v0.9.0.html` and open it with a browser. The built file embeds the catalog, interactions, CSS and fonts. |
| Review generated states offline | Extract `ui-container-atlas-v0.9.0-html.zip`, then open `html/index.html`. Use the theme links to open the same state in GitHub Light Default, One Dark Pro, High Contrast Light or High Contrast Dark. All four profiles share local CSS and icons. |
| Use the interactive workbench from the HTML ZIP | Serve the extracted directory containing `index.html` with a static HTTP server and open its printed URL. With Python installed, `python -m http.server 8000` serves it at `http://localhost:8000`. |
| Extend a template | Extract `ui-container-atlas-v0.9.0-source.zip`, open its project directory and run the commands below. |
| Download any of the three distributions | Open **Templates & downloads** (`#view=templates`), which resolves to `./downloads/` in a local build and to GitHub Release [`release/containers-v0.1.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/containers-v0.1.0) in the packaged single-file and offline-HTML distributions. |

Use Node.js 22.12+ and npm. These commands work in PowerShell, Command Prompt and a POSIX shell. (If `npm ci` skips postinstall scripts in a restricted environment, run `node node_modules/esbuild/install.js` once before building.)

```sh
npm ci
npm run build
npm run dev
```

The first build produces the interactive workbench at `dist/index.html`, the offline catalog at `dist/html/index.html`, and the single-file workbench (`ui-container-atlas-v0.9.0.html`) and two independent archives (`ui-container-atlas-v0.9.0-html.zip` and `ui-container-atlas-v0.9.0-source.zip`) in `dist/downloads/`. The source ZIP includes the generator and editable inputs. The HTML ZIP contains the compiled workbench, state pages and local assets. Both ZIPs omit nested archives. Open the URL printed by Vite for live source changes. Run the build again to refresh the static pages and all three downloads. To preview the production workbench locally, run `npm run preview`.

### Verify the GUI3 shell

After the build, run `npm run verify:release` and `python3 scripts/verify-release.py`. For browser checks, install Playwright and a local Chromium or Firefox, then run `node scripts/check-gui3-appearance.mjs`. `ATLAS_BROWSER` selects the engine, `ATLAS_BROWSER_PATH` selects an existing browser binary, and `PLAYWRIGHT_MODULE` can point at a separate installation. The suite exercises the shipped file with the browser offline.

### Write and review a design spec

Open **Spec references** in the sidebar. Choose one of the 21 references from the [comparison matrix](https://docs.google.com/spreadsheets/d/1RdXbJLGGZLwDdz_ipEVXVGdB-c29dV8Va_RrOVJVRCI/edit). Eleven references link to a named atlas specimen. The remaining ten can be applied to a target state as design inspiration. Motiff remains available as a historical reference.

Open a target state's **Design spec** and add a reference. Record the design decision and its acceptance check, then export Markdown for another reviewer. Workbench drafts stay in the current browser. A link to a state can carry the suggested reference, while exported Markdown carries the written decision. The single-file workbench opens directly to the reference browser.

[UI/UX design spec authoring guide](docs/UI-UX-DESIGN-SPEC.md) · [Companion review document](https://docs.google.com/document/d/1B6eXOHFS5xvsvrtl38uuxpQpdv3YROE6P-PfPBQwluI/edit)

| To extend | Edit |
| --- | --- |
| App reference, official evidence, or acceptance example | The category module under `src/catalog/reference-atlas/` |
| Reference browser and target-state selection | `src/pages/workspace-collection/spec-references/` |
| State-level authoring and Markdown export | `src/pages/design-spec/` |
| Offline benchmark index and state guidance | `generator/` |

### Change how a state looks in the HTML

Edit the React fixture in `src/components/specimens/` and the matching state record under `src/catalog/`. Both the interactive workbench and the static page use `ContainerSpecimen` with the original container and state IDs.

| If you want to change | Edit |
| --- | --- |
| A Code-OSS sidebar or Activity Bar state | `src/components/specimens/codeoss/WorkbenchSidebar.tsx` or `WorkbenchActivity.tsx` |
| A context menu, picker or dialog state | The owning renderer in `src/components/specimens/transient/` |
| A ChatGPT selection or Claude Code review result | `src/components/specimens/conversation/ChatWriting.tsx` or `ClaudeReview.tsx` |
| A Surfer or Vaporview plot, menu or tooltip | `src/components/specimens/trace-workspace/` |
| A state selector, enlarged preview or thumbnail | `src/pages/container-reference/` |
| The exported zero-script page around a specimen | `generator/render.tsx`, `generator/layout.tsx` and `generator/offline.css` |

Run `npm run dev` while editing. Open `#container=codeoss.context-menu&state=submenu-open&tab=states` to review a particular state. Run `python scripts/verify-state-presentation.py` to test the DOM inside the fixture and `node scripts/check-inspection-context.mjs` to test the design brief. Rebuild with `npm run build` to refresh the HTML downloads.

### Add a UI template

```sh
npm run template:new -- signal-decoder
npm run build
npm run verify:release
```

The scaffold writes a folder under `src/templates/` and registers it once. The same definition feeds the explorer, element inspector, design brief and static export. Start with the signal track actions, anchored track settings or mixed-selection inspector to see a complete example. See [the template authoring guide](docs/AUTHORING-TEMPLATES.md).

To validate source changes, run `npm run check`, `npm run validate`, `npm run validate:deep` and `npm run verify:specimens`. For a standalone HTML export without packaging, run `npm run build:html`. Each page has the stable path `html/pages/<container-id>/<state-id>.html`. [Validation details](docs/VERIFICATION.md)

## Color themes

The workbench and offline catalog use the same Code-OSS color variables. Select **Light+** or **Dark+** in the title bar. The workbench remembers the choice and opens state HTML in that theme. Offline theme links keep the container and state while moving between the two editions. [Color sources and token mappings](docs/CODEOSS-THEMES.md)

## Structure

- `generator/`: offline HTML generation, page layout and asset handling.
- `src/templates/`: multi-file GUI3 templates and the registration list.
- `src/catalog/`: typed application definitions, application facades and a separate module per container page.
- `src/components/`: shared workbench controls and icon rendering.
- `src/regions/`: purpose-named shell, tree, inspector and brief regions with typed props.
- `src/`: root workbench state/composition and specimen rendering.
- `research/`: source inventories and limitations from the initial review.
- `docs/`: authoring contracts, ownership, acceptance and native extension handoff.

The shell owns pane allocation. Catalog records own reference content. Shared renderers own how a specimen is drawn. Adding reference content should not require editing the root layout.

Start with [adding a container](docs/ADDING-CONTAINER.md), [source ownership](docs/SOURCE-OWNERSHIP.md) and [Code OSS integration](docs/CODEOSS-INTEGRATION.md).

## Evidence

“Documented” indicates that a primary source supports the container or extension surface. “Curated” indicates an authored application pattern or reconstruction. Both use atlas-authored state examples; neither label means pixel-accurate upstream screenshots or native runtime parity. Check the page sources and reviewed version before writing product-specific requirements.

Visual conventions follow the supplied React UI Spec Kit v0.13.0: stable identities, parent-owned layout, state-by-state presentation, host tokens and Codicons. Workbench controls use local `@vscode/codicons` assets. Product names identify references and do not imply affiliation.

The Templates & downloads page links all three release downloads (`ui-container-atlas-v0.9.0.html`, `ui-container-atlas-v0.9.0-html.zip` and `ui-container-atlas-v0.9.0-source.zip`). `qa/responsive.html` provides phone and constrained-desktop allocation frames during development.

## Source-traced transient UI · v0.2.0

Detailed pages now follow actual hover, menu, dialog and host-input implementations through immutable repository revisions. Use **Source traced only** in the tree, **Behavior** for event/focus/positioning contracts, and **Source trace** for exact implementation links. Expand menu and dialog pages to browse their separately owned child surfaces.

Static state specimens and the interactive browser fixtures have separate responsibilities. **Try interaction** exercises local hover, keyboard menu navigation, modal focus, validation, dismissal and restoration. It runs no product commands or remote connection.

See [the source evidence update workflow](docs/UPDATING-SOURCE-EVIDENCE.md) and [the source review methodology](docs/DEEP-SOURCE-REVIEW.md). `npm run validate:deep` checks source provenance and nested contracts.

## Adobe interaction atlas · v0.3.0

The Adobe collection opens at `#collection=adobe`. Browse Photoshop, Illustrator, Premiere Pro, After Effects, Acrobat and Adobe React Spectrum. Choose **Compare states** to place two UI states next to each other. The URL preserves both sides. **Inspect state** opens the selected state in the workbench. **Copy comparison** includes the trigger, visible response, acceptance check and evidence for each side.

Desktop pages cite Adobe product guides. Spectrum pages link to implementation symbols at commit `b1e8cf579fcc4cda0031f09d7d4e3bdff299fc3a` of `adobe/react-spectrum`. Local practice exercises cover picking a layer beneath a point, choosing a grouped tool, editing a mixed multi-selection and closing a nested dialog.

Each Adobe container has a catalog module under `src/catalog/adobe/`. Its matching specimen lives under `src/components/specimens/adobe-*/`. Keep the stable part ID bound to the visible control and preview each state in both the full inspector and the comparison pane. `npm run verify:specimens` verifies that every registered Adobe part appears in at least one full state and that compact previews are inert.

## Canvas and workspace atlas · v0.4.0

Open `#collection=workspaces` to explore 36 containers, 121 states and 162 inspectable parts. The **Container index** lets you search or filter the collection by family.

| Family | Applications | Containers to compare |
| --- | --- | --- |
| Design canvas | Rive, Framer, Penpot, tldraw, Motiff (historical) | State-machine transitions, breakpoint overrides, grid tracks, camera framing, layout sizing |
| Documents & boards | AFFiNE, Craft | Canvas note visibility, frame order, nested cards, sidebar navigation, window tabs |
| Telemetry | Foxglove, Rerun | Tabbed layouts, linked plots, playback, blueprint trees, time selection |
| Editor & review | Zed, OpenDesign | Split panes, panel docks, multibuffer search, artifact views, floating inspectors, review comments |

In **Inspect a canvas**, select an object on the stage or choose it from **Layers**. The inspector shows its properties and opens the corresponding product state. Drag empty space to pan. With the stage focused, use the arrow keys to pan, `+` or `−` to zoom, and `0` to fit the scene.

Choose one of six workspace studies or use **Compare states** to pair any two atlas pages. For example, `#collection=workspaces&study=properties` compares a selected Rive transition with an OpenDesign element inspector. **Inspect state** opens a full specimen where you can pin a part and copy its design text.

The lab and specimens use local artwork, data and authored dimensions. Sixteen workspace pages link to commit-pinned implementation files. The other pages cite product guides, including historical Motiff documentation. The evidence notes identify the behavior each source supports.

### Maintain a workspace page

1. Edit the page record under `src/catalog/workspaces/<group>/`. Preserve the published page, part and state IDs when revising the same interaction. For each state, describe the trigger, visible response and acceptance check. For each source, cite the behavior it supports. Use a commit and line range for implementation claims.
2. Edit its specimen under `src/components/specimens/workspaces/<group>/`. Draw each state and attach `bind(index)` to the visible element corresponding to that index in the record’s `elements` array. A part that appears only in an open inspector or menu belongs on that surface.
3. For a new page, export the record in the group’s catalog index and register the renderer in the matching specimen group. For a new app, also register its family in `src/catalog/workspaces/applications.ts` and its renderer in `src/components/specimens/workspaces/index.tsx`. Add a new catalog group to `src/catalog/workspaces/index.ts` if needed. Comparison presets live in `src/pages/workspace-collection/studies.ts`.
4. Run `npm run check`, `npm run validate`, `npm run validate:deep` and `npm run verify:specimens`. Open the new state in the full inspector and the compact comparison. Check its source, selected element and copied brief.
5. Run `npm run build` and `npm run verify:release`. The Templates & downloads page links the generated HTML catalog and all three release downloads.
