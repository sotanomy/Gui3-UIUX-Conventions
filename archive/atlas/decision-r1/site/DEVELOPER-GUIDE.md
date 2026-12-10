# GUI3 Atlas interaction model

This guide accompanies Atlas 0.2.0 and the 14 exports shipped by `@gui3/ux-core@0.1.0`. In **Linked inspection**, an engineer can select a queue event in a timeline, inspect the same event in a table, and compare it with an earlier event. That task drove the workbench decisions.

## Three interaction decisions

| Decision | How to apply it | Working example |
| --- | --- | --- |
| Keep actions beside their subject | Resolve each local action against the displayed event ID. Make its scope visible in the label. Keep a command in the same place when the current selection makes it unavailable. | Selecting a Queue event reveals **Next on Queue**. At the last Queue event the button is disabled. |
| Share selection across perspectives | Keep one selected ID in the parent view. Derive the marker, selected table row and inspector fields from the same record. Let pane dimensions and keyboard focus change independently. | Switch from Timing to Details, then resize a pane. The same event remains selected. |
| Hold a comparison explicitly | Store a second ID only after the user chooses **Set reference**. Display both IDs, units, and a signed difference. Keep the reference fixed until the user clears it. | Set E01 as the reference, then select E04. The selection reads 47 µs and the difference reads +47 µs. |

Photoshop documents contextual actions that change with the task. Figma documents an inspector that changes with the selected layer. Foxglove documents a time indicator and explicit synchronization between plots. These three patterns inform the decisions above. ArtCraft illustrates a complementary workflow for staging inputs before an operation. In the Atlas command-button specimen, set its state before exercising the command. [Photoshop](https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/boost-workflows-with-the-contextual-task-bar.html) · [Figma](https://help.figma.com/hc/en-us/articles/360039832014-Design-prototype-and-explore-layer-properties-in-the-right-sidebar) · [Foxglove](https://docs.foxglove.dev/docs/visualization/panels/state-transitions) · [ArtCraft Studio](https://github.com/storytold/artcraft/blob/main/README.md)

## Where code belongs

| Need | Owner and developer entry point |
| --- | --- |
| Activate a command, navigate a control group, handle hover intent, dismiss an overlay, create a portal, render an icon | Import the published N05 export shown in the feature's **API reference** and **Source** tabs. Use the supplied N03 theme and density roles. |
| Choose an event, hold a comparison, switch a perspective | The feature controller. In this release the Atlas example owns `selectedId`, `referenceId`, and `perspective` inside `src/patterns/LinkedInspection.jsx`. |
| Allocate pane widths and own global navigation | The host or Atlas shell. The shell passes content space down. The N07 plan assigns reusable split panes, sashes, drawers and command palettes to the containers package. |
| Build a reusable property inspector or cross-widget recipe | N09 owns the reusable property inspector, available as a Dev candidate. N12 owns planned compositions such as MasterDetail. The Atlas has a local inspector and a runnable example of composition. |
| Add product research | Add an official URL, an observed interaction and a proposed GUI3 use to `src/patterns/references.json`. Add a demo link only when the named behavior can be exercised at that route. |

Within a Code-OSS extension, mount feature content in the host-owned editor or view. The full standalone Atlas shell is the preview application. Host integrations supply their own workbench containers and command routing.

## Selection, focus and persistence

- **Focus** identifies the next keyboard target. Selecting an event, focusing a toolbar button, and opening an inspector are distinct actions. Arrow keys inside the timeline radio group select the adjacent event.
- **Set reference** compares two events within the current capture example. **Pin inspector** freezes the inspector subject and its displayed state while browsing other features. Unpin resumes live inspection. Neither changes the other.
- **Save feature** bookmarks an API for a later session. Browser storage also keeps notes, theme, density, and preferred desktop pane widths. The example's event selection and held reference belong to the current mounted example. Leaving the example starts a fresh capture on return.
- **Resize panes** opens numeric widths and click adjustments. The desktop dividers support drag and keyboard input. Narrow layouts switch to drawers while keeping the mounted capture selection.

## Standards and evidence

The standards folder supplies the workbench geometry, icon atlas, tokens and node plans. The build checks the API inventory against the installed release registry and validates the destinations of linked demos. The source package includes browser verification under `qa/`. M1 and M3 identify planned delivery gates. The UX Core release still records upstream icon-package and native Code-OSS sign-off as outstanding. [GUI3 latest standards](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [Workbench contract](https://drive.google.com/file/d/14oxtaP9GeAmGQ46I54uAhoBhUbtu6W98/view) · [N05–N09 delivery specs](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit) · [N12–N14 delivery specs](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit)

## N08 Tree Dev candidate

The home page, explorer and command palette open `n08-tree-atlas.html#collapse`. The package chooser also offers the expanded 50,000-node example via `#decision=tree-data` or `#package=N08`. Its N08 entry links to the versioned Dev folder, lists the exact npm peers and retains M5 as an open gate. The site serves the N08 Atlas bundled inside the current chooser on its own same-origin route.

To rebuild the chooser asset, prepare a fresh Atlas source directory with the [29 November package decision source](https://drive.google.com/file/d/1eqfZGpr1n_lDjbbnNE72jcFiUT0FFZzO/view?usp=drivesdk) and its documented inputs. In that prepared `atlas` directory, apply `scripts/n08-package-chooser.patch` from this site checkout using `git apply --no-index`. Copy `GUI3-N08-Tree-Atlas.html` from the [N08 Dev release](https://drive.google.com/drive/folders/16AcIa-JTOt40ASnexvDF8TW3mzVOhhS1) to `embedded/n08.html`. Then run the following commands.

```sh
npm ci --strict-peer-deps
npm run typecheck
npm run lint
npm run build
```

Copy the resulting `GUI3-N06-Scenario-Atlas.html` to this checkout’s `assets/package-decision-atlas.html` and run the site build. The chooser keeps all previous embedded demos and their notices. The historical N06 and N07 routes continue to serve their versioned artifacts.

Run `node --test qa/n08-hosted-review.mjs` after building to verify the hosted N08 runtime and its embedded standalone copy are byte-identical. It also checks the dependency pins and both decision links in the shipped manifest.

## N09 Forms and the Tree handoff

Open **Review N09 Forms** on the home page for the original shipped Atlas. Open the package chooser at `#package=N09` or `#decision=form-data` for both handoff replays and the N09 peer ranges. The release index lists the standards baseline. The chooser identifies the N08 and N09 candidates available in Dev and keeps M5 open.

The original Forms Atlas recorded Chromium coverage. The separate Tree and Forms review exercises both Chromium and Firefox at a 280 px inspector width. In the released pair, a summary jump to an invalid field works with the section open. If the section is closed, focus stays on the summary button. The unreleased correction expands the section and focuses the field. The review kit records the provenance differences between the N09 source and the published tarball. [Dev verification kit](https://drive.google.com/file/d/1cACkjM73FqObcSJLO1UjMso3yy4vEMBK/view?usp=drivesdk) · [Latest Standard release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit)

To update the chooser from its N08 source, apply `scripts/n09-package-chooser.patch` in the prepared Atlas directory. Copy the original Forms Atlas to `embedded/n09.html` and the joint kit’s `review.html` and `corrected-review.html` to `embedded/n08-n09.html` and `embedded/n08-n09-review.html`. Build the chooser as above. Run `node qa-dev-alignment.mjs` with the two Playwright engines installed to exercise all three paths offline.

The site build extracts each embedded review to a same-origin page. Run `node --test qa/n08-hosted-review.mjs qa/n09-hosted-review.mjs` after building to verify content parity for the Tree, Forms and both integration replays.

## N10 Table

Open **Review N10 Table** on the home page or use the package chooser at `#package=N10` and `#decision=table-data`. Both chooser links open the same grid as `n10-table-atlas.html`. The chooser’s portable HTML embeds the grid so the selection still works offline. Register chart detail is a host slot.

The versioned N10 folder holds the tested npm archive, locked source, offline Atlas, federated registry and M6-Table verification. The shared chooser records the actual tarball’s peer declarations and separates its Dev status from the standard’s gate. [N10 Dev candidate](https://drive.google.com/drive/folders/1wOJQ4X4SVnHsCPKAz4k4BR2HWxgqTLy7)

Build the shared chooser using its corresponding source ZIP and copy the resulting HTML to `assets/package-decision-atlas.html`. Run `npm run build` here and `node --test qa/n08-hosted-review.mjs qa/n09-hosted-review.mjs qa/n10-hosted-review.mjs`. These checks compare hosted runtimes with the embedded source and verify package routing.
