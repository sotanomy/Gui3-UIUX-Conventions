# GUI3 UX Core Atlas 0.2.0

Open `dist/index.html` in a current desktop browser to explore every public export in `@gui3/ux-core@0.1.0`. The HTML includes React, the installed implementations, icon paths, theme tokens, and attribution notices. It runs directly from disk. Allow a user-initiated pop-up to try the auxiliary-window portal examples.

## Start with linked inspection

From the catalog choose **Open example**, select E01, choose **Set reference**, then select E04 in the event list. The timeline cursor and inspector follow E04 and the comparison shows **+47 µs**. Switch to **Details** or resize a pane to keep working on the same event. The capture is an illustrative six-event fixture.

In **Design references**, search 43 products by app or interaction and open the official source. Nine references also link directly to a working Atlas demonstration. See [the developer guide](DEVELOPER-GUIDE.md) for the three interaction decisions, state ownership and package boundaries. Existing `#/api/...` links continue to address the same published exports. The two new shell routes are `#/linked` and `#/references`.

## N06 Scenario Atlas

Open **Choose a package** for the task-based decision tree, or **Review scenarios** for the case browser on the catalog overview, **N06 Scenario Atlas** in the Explorer, or search for N06 in Quick open. The standalone [N06 Scenario Atlas](dist/n06-scenario-atlas.html) includes all 72 cases. Its review notes are stored in the current browser. The matching [developer kit on Drive](https://drive.google.com/file/d/1i_4iu5JO0VovtSIU83Ltwlzx0cA0Kbk7/view?usp=drivesdk) includes React source, the scenario index, packed controls and verification results. Replace `assets/n06-scenario-atlas.html` with a verified kit build when updating the hosted demo.

The [integrated capture review](dist/capture-review.html) mounts the Table Atlas recipe in a GUI3 sidebar frame using the same React instance, tokens and command controls. Its locked consumer source ships in the developer kit.

## N07 Container Atlas

Open **Review N07 containers** on the overview, select **N07 Container Atlas** in the Explorer or use Quick open. The [container workbench](dist/n07-container-atlas.html) includes six review scenarios, keyboard and pointer interaction, four host profiles, three densities and a user-opened companion browser window. The scenario guide links directly to pinned previews, pane sizing, retained tab and section state, shared commands, nested dialogs and window scope. The preview, QA and native Code-OSS verification status are identified in the N07 development kit.

The [N07 candidate](dist/gui3-containers-0.1.0-alpha.3.tgz) supplies the live containers. The Atlas has an activity bar, filterable scenario explorer, live preview, React source and contextual inspector. The inspector links the matching UI Container Atlas specimen and the binding GUI3 Latest Standard. To rebuild this view, run `npm ci`, `npm run typecheck` and `npm run build` in `n07/`, then run the root build. The N07 build updates the standalone HTML and its embedded decision-Atlas copy together. The separate keyboard-review route contains the candidate preview fix.

## GUI3 Atlas Framework

Use `@gui3/atlas-framework` to author an interactive convention case or embed a feature in the same Code-OSS workbench frame. Open the [framework demo](dist/gui3-atlas-framework.html) and switch between Live preview and React source. The [package authoring guide](gui3-atlas-framework/README.md) lists the public exports and shows how to register another case.

## Try a complete interaction

Open **Overlay stack** in the explorer. Choose **Open inspector**, open the confirmation from the first dialog, then press **Escape** twice. Watch the inspector for the current depth and focus destination. Open **Event log** to see the dismissal order and reasons. In **Source**, switch between a copyable usage example and the implementation shipped in the package.

| Family | Live playgrounds |
| --- | --- |
| Input & focus | Command activation, disabled and busy states, roving keyboard focus, orientation and direction |
| Overlays & portals | Nested native dialogs, dismissal and focus restoration, React and DOM hosts in the current or an auxiliary window |
| Pointer intent | Pointer entry, delayed close, cancellation, keyboard activation and interactive safe-triangle geometry |
| Icons & adapters | Workbench and commercial icon rendering, custom sets, name validation, numeric ID lookup and both ThemeIcon conversions |

- Use **Ctrl/Cmd K** for Quick open, **/** to search the explorer and **Ctrl/Cmd J** for the event log. Feature URLs support direct links and browser Back/Forward.
- Choose **Inspect parts** inside a playground, then select an element to inspect its label, role and dimensions. Pin the inspector to hold a state while opening another feature.
- Switch between four themes and three densities. Bookmark features and add review notes in the inspector. Preferences and notes are stored in the current browser profile when local storage is available.
- Export the session JSON from the event log for a portable record of bookmarks, notes and up to 120 recent events. The downloadable HTML and hosted app have separate browser storage.

## Rebuild

Use Node.js 20 or later and npm. Extract the whole source archive and run these commands in its top-level folder.

```sh
npm ci
npm run build
```

Open the rebuilt `dist/index.html`. The package lock pins build dependencies; initial npm installation needs registry access or a populated npm cache. Both GUI3 package tarballs are included under `vendor/`.

## Edit a feature

| Location | Purpose |
| --- | --- |
| `src/catalog.js` | API inventory, signatures, states, examples and related exports |
| `src/patterns/` | Linked capture, design-reference browser and source records |
| `src/PaneResizer.jsx` | Desktop pane allocation, keyboard sizing and numeric controls |
| `src/specimens/` | Interactive controls and per-family styles |
| `src/Overview.jsx`, `src/Navigation.jsx` | Catalog, explorer and searchable command palette |
| `src/Feature.jsx`, `src/Inspector.jsx` | Playground, API and source views, selected-part and live-state inspection |
| `src/App.jsx`, `src/atlas.css` | Workbench layout, routes, appearance and review-session state |
| `scripts/build.mjs` | Registry completeness check, source extraction, offline bundling and attribution |
| `qa/` | Browser interaction and accessibility tests with a separate dependency lock |

The build compares the catalog to the installed UX Core registry. When the package gains an export, add its catalog entry, specimen, source mapping and browser assertions together. See `qa/README.md` for test commands.
