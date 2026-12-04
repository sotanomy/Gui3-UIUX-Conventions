# Verification and evidence

## Automated checks

`npm run check` type-checks the React application. `npm run validate` loads the authored catalog and template registry through a temporary build and checks referential integrity and required metadata. `npm run build` produces the static deployment.

The catalog check rejects duplicate container/application IDs, unknown applications, missing state and element metadata, unsupported renderer patterns, missing source attribution, non-HTTPS sources, unknown Codicons and broken related links. Its temporary build runs outside the checkout and is removed afterwards.

## Browser acceptance

Record actual results rather than treating this list as a passing receipt:

- Open a container through the application tree and through search; retain the selected page identity.
- Select resting and hover/open states. Compare actual DOM/CSS presentation and readable labels.
- Inspect an element with a pointer and a keyboard-accessible route. Read its placement, geometry, behavior, keyboard, accessibility and icon guidance.
- Copy design text and verify that the selected element/container and state are reflected in it.
- Navigate a deep link to the same reference.
- Check the narrow allocation and long labels; verify local scrolling and reachable actions.
- Compare at least two applications sharing a renderer pattern.

## Evidence classifications

| Claim                       | Required evidence                              |
| --------------------------- | ---------------------------------------------- |
| Catalog data is valid       | Successful catalog validation                  |
| App builds                  | Successful TypeScript and production build     |
| Interaction works           | Observed browser action and result             |
| Official container exists   | Supporting primary documentation or repository |
| Exact upstream behavior     | Pinned product version plus observation        |
| Native Code OSS integration | Running extension-host validation              |
| Approved design             | Named human review of the exact revision       |

The initial atlas contains representative reconstructions. A source link supports the cited concept; it does not prove that every illustrated state is an upstream feature. Mutable repository links should be pinned before making release-specific parity claims. This application does not inspect arbitrary elements on remote application pages.

## Observed browser checks — 19 November 2026

Passed in the managed Chromium browser:

- Activity Bar hover specimen, icon selection, pinned inspection, exact container ownership and clipboard text.
- Collecting an icon, duplicate prevention, brief removal/clear and a completed Markdown download.
- Command search across apps and navigation to the Vaporview waveform page.
- Deep-link changes within the same loaded document, preserving requested container/state/tab.
- Editable design request included in copied text; test draft was cleared afterwards.
- Light/dark theme switching, restored to Light+ presentation.
- Phone frame at 390 × 844: workbench width and scroll width both 390 px; hidden side panes by default; touch selection opens a 325 px inspector overlay and its close button works.
- Constrained desktop frame at 900 × 844; Slack hover action specimen remains readable within the allocated page.
- Specific state content: filtered Settings shows one result, empty Surfer log shows no diagnostic rows, and Claude prompt attachment shows file context.

All 416 full-size and 416 compact state renders pass the server-render checks. This is broader render coverage than the sampled browser checks; it does not imply that every upstream native behavior was exercised. Native extension-host integration remains outside this browser reference site.

## Observed browser checks — source depth update v0.2.0

The following were exercised in Chromium after source-driven refinements:

- Open a context menu, ArrowRight into a submenu, Escape back to the parent, skip a disabled item with ArrowDown, then Escape to close and restore the opener.
- Open an input modal, submit an empty required fixture value, observe validation and input focus, wrap Tab from the final action to the first control, click the backdrop without dismissing, then Escape and observe opener restoration.
- Open Vaporview's local host-input fixture, accept a dummy URL, verify the second input is password-masked and complete the local sequence with no network request or stored token.
- Reveal the interactive hover through keyboard focus, pin it, close it and verify trigger focus restoration.
- Select a menu-label specimen and verify copied text belongs to its child action-item container, includes the pinned revision and exact menu source path.
- Filter the tree to the 38 source-traced pages, expand nested child surfaces and navigate Behavior and Source trace.
- Verify bound context menus retain absolute positioning and remain within the allocated static preview. Inspection annotations no longer change element positioning or stacking.
- Review PhotoCraft's transparent stacked Layer Style/Color Picker fixture without a dimmed blocker.
- At 390 px phone allocation, verify the workbench and its scroll width are both 390 px. At 900 px constrained desktop allocation, verify the child Color Picker remains visible with the parent context.

Static specimens, interactive atlas fixtures and upstream implementations remain distinct. Browser checks exercise the atlas; they do not run the upstream native applications.

## Adobe collection · v0.3.0

The expanded atlas contains 143 pages and 717 states across 13 collections. The Adobe selection adds 25 pages, 101 visual states and 127 inspectable parts. Of its pages, 19 use Adobe desktop documentation and six trace Adobe React Spectrum source. The additional 29 source anchors reference a single revision of Adobe’s repository.

Browser checks covered the following tasks.

- Compared Photoshop brush refinement with an open Illustrator path and copied both triggers, their links and the exact specimen states.
- Verified all 143 choices appear in each comparison selector. Changed a Code-OSS/Spectrum submenu pair, copied the custom two-state link, reloaded, and returned from inspection with browser Back. All four selected IDs survived both operations.
- Opened the left comparison at Premiere’s mixed-values state. Pinned the scale field and confirmed its stable part ID and current state in the copied design text.
- Applied a relative change to two selected clips, then an absolute volume. Both selected clips adopted the entered value and the unselected clip kept its previous value.
- Used Photoshop’s overlap chooser to select the Sun layer and Illustrator’s grouped-tool fixture to draw an ellipse.
- Opened the Spectrum export dialog and its nested format selector. The first Escape closed the child and focused the format trigger. The second closed the parent and focused the export opener.
- Filtered the Adobe directory to three Acrobat pages and inspected the sources for toolbar customization.
- Viewed comparison and exact-state navigation at 390 CSS pixels. Both comparison panes stacked vertically and the editor matched its available width.

The automated render check visits all 717 states at full and compact sizes. For Adobe entries it also matches declared parts to rendered inspection targets and rejects identical normalized markup within a page. Native desktop binaries were outside this verification.

## Canvas and workspace collection · v0.4.0

The catalog validator counted 24 applications, 179 container pages, 838 states and 817 inspectable elements. The workspace collection contributes 11 applications, 36 pages, 121 states and 162 elements. Both catalog validation commands passed. The server-render check completed all 838 full-size and 838 compact state renders. Every full state exposed at least one inspection target, and each compact preview rendered an inert root without inspection targets.

Use these browser acceptance cases when changing the workspace collection.

| Surface | Action | Expected result |
| --- | --- | --- |
| Atlas canvas lab | Select Tile grid through Layers and on the stage, then open Penpot grid tracks. | Both inputs update the same inspector. The reference opens Penpot’s grid layout in its tracks state. |
| Canvas camera | Focus the stage, pan with the arrow keys, zoom with `+`, and press `0`. | The scene moves, its zoom readout changes, and Fit frames the artwork again. |
| Container index | Filter to Telemetry, search for a named panel, then clear the search. | Matching pages stay within the selected family. Clearing the search restores its full list. |
| Comparison | Open the Selection scope study. Choose a different state on either side, copy the link and reload it. | The reopened comparison retains both container and state IDs. Inspect state opens the side you chose. |
| Inspection and design text | Open a workspace page, pin a named part and copy its design text. | The displayed owner, part and active state match the selected specimen. Its source note identifies which behavior the upstream reference supports. |
| Narrow layout | At phone width, open a study, inspect one state and return with browser Back. | Both sides of the comparison remain reachable and Back restores the pair. |

The atlas camera, sample geometry, telemetry and document content are local fixtures. The 16 workspace pages with implementation links point to immutable code ranges. Guide-backed pages describe behavior documented by the vendor. Motiff’s entries refer to its historical international editor. To assess release-specific parity, reproduce the interaction in the target product and record its version, platform and observed result.

### Observed workspace interactions on 25 November 2026

- Selecting Hover transition updated both the layer and stage selections. The inspector showed the Pointer enter trigger. Its reference opened the Rive graph directly at Transition selected.
- Zoom in increased the camera readout from 106% to 132%. Fit remained accessible in the toolbar.
- The Responsive containers study opened at Rive Fill and Framer Override. Changing only the left state to Column and reloading restored both sides. The Adobe properties study still opened Premiere Mixed and After Effects Shape.
- On the Framer practice slider, keyboard Home selected 320 px / Phone and End selected 1280 px / Desktop.
- The Telemetry filter returned all four Foxglove and all four Rerun pages.
- At a 390 px viewport, the page scroll width was 390 px. Selecting Tile grid from Layers highlighted the matching canvas object and revealed the Penpot grid tracks reference.

## Split source and HTML release · v0.5.0

The workbench and standalone generator consume the same registered nodes. The source ZIP contains the application, generator and six editable starter inputs. The HTML ZIP contains the built workbench and the static hierarchy. Run `npm run verify:release` to compare both archives with their inputs. With Python 3 installed, `python scripts/verify-release.py` also checks local paths, stylesheet dependencies, inspection targets and state links throughout the packaged HTML.

In the managed browser the track settings form accepted a new scale of 36 mV/div and returned focus to its invoking button. The standalone validation-error link opened the selected fixture with six inspectable targets, applied stylesheets and zero scripts. Its Closed link opened the resting specimen, and Catalog index returned to the full directory.

## Code-OSS themes and single-file release · v0.5.1

The browser rendered the compiled single-file workbench without external script or stylesheet references. Choosing Dark+ set the editor background to `#1e1e1e` and text selection to `#264f78`. Reloading retained Dark+. Returning to Light+ changed text selection to `#add6ff`. The static Browser context menu page stayed in the Submenu open state when switching to the Dark+ edition. Its menu surface resolved to `#252526` and the page contained zero scripts.

## State presentation · v0.6.0

Each registered product renderer receives the original container and state IDs. The interactive workbench, gallery, comparison panes and generated pages share that React implementation. Run the following checks from the source project.

| Command | What it checks |
| --- | --- |
| `npm run verify:specimens` | Full and compact rendering across all 847 states, inspection bindings and nested buttons |
| `python scripts/verify-state-presentation.py` | Presence, absence and ownership of controls, visible results and distinctions between selected state pairs |
| `python scripts/verify-state-presentation.py --duplicates` | Additional same-body candidates for review, including intentional equivalent outcomes |
| `node scripts/check-inspection-context.mjs` | Nested element ownership and current specimen state in saved briefs, copy, and export |
| `npm run verify:release` and `python scripts/verify-release.py` | Packaged bytes, state files, theme pairs, offline references and scripts |

In browser checks the context menu and its child stayed inside the 390 px phone layout. The expanded view showed the current state and Escape returned focus to Expand preview. The Dark+ static page showed one anatomy description on keyboard focus. In the interactive HTML, choosing Item hover twice and then Keyboard focus created two distinct history steps. Back restored Item hover and then Submenu open.

## State design specs and app references · v0.7.0

The browser review opened the built standalone HTML with no hash and used its reference browser in Light+ and Dark+. Filtering for Blender under **Reference only** exposed the target selector. Opening the GUI3 **Anchored track settings → Validation error** spec retained Blender as an optional reference. After adding it and entering an acceptance criterion, the Markdown preview carried the container ID, state ID, review status, reference and authored text. Download Markdown produced a file. Changing to **Closed** showed a separate empty draft. Back and reload restored the validation-error draft and its **In review** status.

The same-product path from Rive opened the **State machine graph → Transition selected** spec with an explicit Add Rive action. Browser Back returned to the reference browser.

Run `node scripts/check-state-design-spec.mjs` to check the state key, draft edits, status resets, opt-in references and exported Markdown. The normal `npm run validate` command checks every reference record and verifies that every mapped example belongs to its product and has a valid state. The offline verifier follows local links in both benchmark indexes and checks design-spec fields on every state.

## Expandable Capture Properties and GitHub Release distributions · v0.9.0

Version 0.9.0 ships the `Capture Properties` template (`atlas-templates.capture-properties`) across 35 applications, 204 container pages, 918 states and 903 inspectable elements, producing `ui-container-atlas-v0.9.0.html`, `ui-container-atlas-v0.9.0-html.zip` (4,507 files; 4,497 HTML files across four theme trees) and `ui-container-atlas-v0.9.0-source.zip` (607 editable files). In local production builds (`dist/index.html`), **Templates & downloads** (`#view=templates`) resolves versioned downloads to sibling `./downloads/ui-container-atlas-v0.9.0*` files; in packaged `standalone` and `offline-html` distributions, it resolves all three versioned links to GitHub Release `release/containers-v0.1.0` (`https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/ui-container-atlas-v0.9.0{.html,-source.zip,-html.zip}`).

Offline browser checks in Chromium 159.0.8154.6 and Firefox 159.0 (`offline: true`, zero external requests, zero page errors) verified:

- Opening `ui-container-atlas-v0.9.0.html` from `file://`, confirming `v0.9.0` badges and GitHub Release asset URLs on `#view=templates`, navigating to `Capture Properties`, checking **Inspect parts** target counts (`4` in `collapsed`, `6` in `notes-open`, `7` in `expanded`) and unique `useId` wiring across four rendered instances (`20` unique IDs).
- Exercising **Try controls** with pointer click, `Space` and `Enter` across both disclosures, isolating the sibling `Copy ID` heading action (`ID copied (1)` while folded), skipping `[hidden]` regions with `Tab`, retaining an edited review note across collapse and reopen, mirroring the collapsed chevron under `:dir(rtl)`, and preserving `320 CSS px` header wrapping (`docScrollWidth: 320`, `headerScrollWidth <= clientWidth`) with unclipped `2 px solid` inset focus rings across `light`, `dark`, `hc-light` and `hc-dark`.
- Extracting `ui-container-atlas-v0.9.0-html.zip` and navigating from `html/index.html` to `pages/atlas-templates.capture-properties/{index,collapsed,notes-open,expanded}.html` at `320 CSS px` (`0` scripts, matching `aria-expanded`/`hidden` states, keyboard-focused anatomy captions, and local four-theme navigation).
- Extracting `ui-container-atlas-v0.9.0-source.zip` in a clean disposable directory, rebuilding from the locked manifest, scaffolding `extra-properties` with `npm run template:new -- extra-properties` (`205` containers, `920` states, `905` elements), and re-verifying the rebuilt release archives and offline browser routes.
