# Canvas & Workspace UI App Atlas · v0.8.0
25 November 2026. Each specimen reconstructs a documented interaction using sample content. Inspectable regions and keyboard pinning belong to the atlas. Product keyboard behavior appears separately below.
|Matrix row|Product|Sequence and specimen|Evidence|
|---:|---|---|---|
|2|Rive|[Keep a viewport preview tab](https://ui-container-atlas.duongtu.chatgpt.site/#container=rive.interaction&state=kept&tab=preview)|[Primary reference](https://rive.app/docs/editor/interface-overview/stage#viewport-tabs)|
|3|Framer|[Edit breakpoint typography](https://ui-container-atlas.duongtu.chatgpt.site/#container=framer.interaction&state=dialog&tab=preview)|[Primary reference](https://www.framer.com/help/articles/how-to-use-text-styles/#add-breakpoint-specific-styles)|
|4|Penpot|[Show or hide a layer](https://ui-container-atlas.duongtu.chatgpt.site/#container=penpot.interaction&state=row-hover&tab=preview)|[Primary reference](https://help.penpot.app/user-guide/designing/layers/#hide-and-show-layers)|
|5|Spline / Hana|[Rotate a layer in Hana](https://ui-container-atlas.duongtu.chatgpt.site/#container=spline-hana.interaction&state=pivot-rings&tab=preview)|[Primary reference](https://docs.spline.design/hana-a-canvas-for-interactivity/interactivity/effects-in-hana#3d-transform)|
|6|Jitter|[Add a Move action](https://ui-container-atlas.duongtu.chatgpt.site/#container=jitter.interaction&state=custom-picker&tab=preview)|[Primary reference](https://help.jitter.video/en/articles/14136797-create-custom-animations)|
|7|Motiff (historical)|[Export a design to Figma](https://ui-container-atlas.duongtu.chatgpt.site/#container=motiff.interaction&state=file-submenu&tab=preview)|[Primary reference](https://motiff.com/help/others/385547512936960)|
|8|Graphite|[Insert a Rectangle node](https://ui-container-atlas.duongtu.chatgpt.site/#container=graphite.interaction&state=node-catalog&tab=preview)|[Primary reference](https://graphite.art/learn/node-catalog/vector-geometry/rectangle/)|
|9|tldraw|[Lock the selected shape](https://ui-container-atlas.duongtu.chatgpt.site/#container=tldraw.interaction&state=context-edit&tab=preview)|[Primary reference](https://tldraw.dev/sdk-features/locked-shapes#locking-in-the-ui)|
|10|Excalidraw|[Group two selected shapes](https://ui-container-atlas.duongtu.chatgpt.site/#container=excalidraw.interaction&state=selection-menu&tab=preview)|[Primary reference](https://www.youtube.com/watch?v=UXYliwmO_so)|
|11|AFFiNE|[Insert a database from a paragraph](https://ui-container-atlas.duongtu.chatgpt.site/#container=affine.interaction&state=slash-menu&tab=preview)|[Primary reference](https://docs.affine.pro/core-concepts/elements-of-affine/blocks#basic-blocks)|
|12|Craft|[Group blocks into a subpage](https://ui-container-atlas.duongtu.chatgpt.site/#container=craft.interaction&state=grouped-page&tab=preview)|[Primary reference](https://support.craft.do/en/introduction/documents#understanding-pages)|
|13|Heptabase|[Open a card as a popup, then a tab](https://ui-container-atlas.duongtu.chatgpt.site/#container=heptabase.interaction&state=card-popup&tab=preview)|[Primary reference](https://wiki.heptabase.com/keyboard-shortcuts#popups-new-tabs-and-the-current-whiteboard)|
|14|Obsidian|[Connect cards and label the edge](https://ui-container-atlas.duongtu.chatgpt.site/#container=obsidian.interaction&state=connected-cards&tab=preview)|[Primary reference](https://obsidian.md/help/plugins/canvas#Connect%20two%20cards)|
|15|Foxglove|[Retarget panel settings](https://ui-container-atlas.duongtu.chatgpt.site/#container=foxglove.interaction&state=settings-3d&tab=preview)|[Primary reference](https://docs.foxglove.dev/docs/visualization/panels#edit-settings)|
|16|Rerun|[Toggle blueprint view visibility](https://ui-container-atlas.duongtu.chatgpt.site/#container=rerun.interaction&state=eye-control&tab=preview)|[Primary reference](https://rerun.io/docs/reference/viewer/blueprints#interaction)|
|17|Zed|[Rename a file in the project tree](https://ui-container-atlas.duongtu.chatgpt.site/#container=zed.interaction&state=row-menu&tab=preview)|[Primary reference](https://zed.dev/docs/project-panel#renaming)|
|18|Linear|[Save an issue draft](https://ui-container-atlas.duongtu.chatgpt.site/#container=linear.interaction&state=draft-prompt&tab=preview)|[Primary reference](https://linear.app/docs/creating-issues#creating-issues)|
|19|OpenDesign|[Attach feedback to an HTML element](https://ui-container-atlas.duongtu.chatgpt.site/#container=open-design.interaction&state=pick&tab=preview)|[Primary reference](https://open-design.ai/official/)|
|20|Blender|[Add an Animation workspace through Menu Search](https://ui-container-atlas.duongtu.chatgpt.site/#container=blender.interaction&state=workspace-menu&tab=preview)|[Primary reference](https://docs.blender.org/manual/en/4.5/interface/operators.html#menu-search)|
|21|Plasticity|[Fillet a solid edge](https://ui-container-atlas.duongtu.chatgpt.site/#container=plasticity.interaction&state=preview&tab=preview)|[Primary reference](https://doc.plasticity.xyz/solid/fillet-shell#basic-usage)|
|22|Bitwig Studio|[File a browser result in Favorites](https://ui-container-atlas.duongtu.chatgpt.site/#container=bitwig-studio.interaction&state=result&tab=preview)|[Primary reference](https://www.bitwig.com/userguide/latest/common_browser_elements/)|

## Row 2 · Rive
Rive Editor, rolling viewport documentation consulted 2026-11-25; build unspecified.

Open a preview tab (italic label) → click or drag the tab to retain it → open another item. An unpinned preview would be replaced. Right-click a tab to choose which neighboring tabs to close.

|Review field|Finding|
|---|---|
|Owner|Editor viewport split → tab strip|
|Entry|A split contains an italic preview tab.|
|Exit|Click or drag retains tab; tab context menu can close tabs on either side, other tabs or all.|
|Anchor|Context menu invoked on individual tab; tab options button is a separate split-level control.|
|Focus|Clicked tab displays its contents. Keyboard focus destination unknown.|
|Escape|Unverified for tab menu.|
|Outside|Unverified for tab menu.|
|Data|Retention changes tab lifetime. Cross-session persistence and unsaved document behavior unknown. Deselecting everything separately exposes each space’s Design/Animate stage background controls in Inspector; these colors only affect the editor.|
|Evidence|Official Editor › Viewport › Splitting the Viewport › Viewport tabs; Stage › Stage background colors.|
|Gaps|No public editor handler or tests established. Open Rive runtimes implement playback and are outside this trace.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hierarchy row hover reveals lock, isolate and hide controls.|
|Menu|Right-click a viewport tab to close other tabs, tabs to one side, or all. Agent panel overflow can open it in the viewport.|
|Submenu|Unknown for the viewport tab menu.|
|Popover|Unknown for an anchored popover in the tab-retention flow.|
|Modal|Unknown in the tab-retention flow.|
|Inspector|The right Inspector changes with the selection, including artboards, objects and State Machine items. Deselecting all exposes stage-background colors.|
|Keyboard|In the hierarchy, Escape selects the parent and Enter selects the first child. Tab-menu focus and Escape dismissal remain unknown.|

**Sources**

- https://rive.app/docs/editor/interface-overview/stage#viewport-tabs
- https://rive.app/docs/editor/interface-overview/stage#stage-background-colors
- https://rive.app/editor
- https://rive.app/docs/editor/interface-overview/hierarchy#lock-isolate-and-hide-items
- https://rive.app/docs/editor/interface-overview/inspector#selection-properties
- https://rive.app/docs/editor/keyboard-shortcuts

## Row 3 · Framer
Framer website builder editor; Help article updated 2026-11-19. SaaS build unspecified.

Open a text style in Assets → Edit Style modal → Add Breakpoint → edit Tablet line height. Bound text uses the shared style’s breakpoint-specific typography.

|Review field|Finding|
|---|---|
|Owner|Assets sidebar → Styles → Edit Style modal → Breakpoints|
|Entry|An existing project text style is opened. A new style can first be created with Assets › Styles › + › Text.|
|Exit|Closing action and commit timing unspecified.|
|Anchor|Edit Style modal belongs to selected style. Right properties panel › Text › Styles instead applies that style to selected text.|
|Focus|Initial, trapped and restored keyboard focus unknown.|
|Escape|Unverified for Edit Style.|
|Outside|Unverified for Edit Style.|
|Data|Desktop, Tablet and Mobile typography settings belong to a single shared style. Edits affect uses throughout the project. The × by an applied style removes its application to selected text.|
|Evidence|Official Help › Using text styles › Add breakpoint-specific styles, Apply a text style, Manage text styles and FAQ.|
|Gaps|Editor state handler, save/cancel timing, and UI tests unverified. Framer plugin API describes integrations.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Unknown for hover-revealed controls in the Assets style flow.|
|Menu|Assets color style overflow → Remove Dark Style. Right-clicking a linked component → Unlink creates a local editable copy.|
|Submenu|With a breakpoint selected, open the Framer logo menu, hover View and choose Show Guides. Without a selected breakpoint the item is absent.|
|Popover|Unknown for an anchored popover in Edit Style.|
|Modal|Opening a text style launches Edit Style. Edit Component for linked components separately offers unlinking one instance or replacing all.|
|Inspector|Selecting text exposes Text → Styles in the right panel; choosing a style applies it, and × removes the association.|
|Keyboard|Command+/ (macOS) or Ctrl+/ (Windows) opens Quick Menu for component search. Edit Style initial and restored focus are unknown.|

**Sources**

- https://www.framer.com/help/articles/how-to-use-text-styles/#add-breakpoint-specific-styles
- https://www.framer.com/help/articles/how-to-use-text-styles/#apply-a-text-style
- https://www.framer.com/developers/plugins-introduction
- https://www.framer.com/help/articles/unlink-components/
- https://www.framer.com/help/articles/light-and-dark-mode-options/
- https://www.framer.com/help/articles/best-practices-for-setting-up-a-component-library/
- https://www.framer.com/help/articles/layout-grids/#show-layout-guides

## Row 4 · Penpot
Web workspace, source d94518ec4167. Deployed version unverified.

Hover a layer row → click its eye control → the shape disappears from the canvas and remains available in Layers → click the eye again to show it.

|Review field|Finding|
|---|---|
|Owner|Layers sidebar, layer row|
|Entry|Hover, highlight or select the row to expose its action area.|
|Exit|Leave the row to end hover. Hidden status persists until toggled.|
|Anchor|Inline trailing row buttons. No overlay for this action.|
|Focus|Keyboard focus after activating the eye is unverified.|
|Escape|No dismissal step for the eye toggle. In the separate Search → Filter flow, Escape closes the filter before the search panel.|
|Outside|For the separate search flow, clicking the viewport then pressing Escape leaves search open in the upstream Playwright test. Row toggle outside-click behavior is inapplicable.|
|Data|The toggle changes the target shape’s hidden flag. Descendant flags are not rewritten for visibility. The hidden layer can still be selected from Layers.|
|Evidence|Editor source + manual. layer-item exposes the eye; toggle-visibility emits update-shape-flags; the watch event updates page objects. Separate upstream Search/Filter dismissal tests inspected, not executed.|
|Gaps|Eye control keyboard reachability, focus restoration and undo were not exercised in a running Penpot editor.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hovering a Layers row reveals visibility and blocking controls. Active hidden/blocked cues can persist.|
|Menu|Right-click a selected layer in the viewport or Layers to access commands such as Duplicate.|
|Submenu|Select layer is present when multiple hovered shapes overlap. Hovering a candidate highlights it; clicking selects that shape.|
|Popover|Shapes and free-draw groups open tool flyouts from the toolbar. Their precise anchor offsets and dismissal rules are unverified.|
|Modal|If a peer restores the open file, the restored-version dialog can report lost unsaved changes. Accept dismisses the overlay.|
|Inspector|The right sidebar’s Inspect tab opens read-only specifications. Selecting a layer then hovering another measures their separation.|
|Keyboard|In Layers, Tab and Shift+Tab select sibling layers and wrap. Separate Search/Filter tests verify that Escape dismisses the inner filter first.|

**Sources**

- https://help.penpot.app/user-guide/designing/layers/#hide-and-show-layers
- https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/sidebar/layer_item.scss#L239-L278
- https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/sidebar/layer_item.cljs#L175-L194
- https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/sidebar/layer_item.cljs#L310-L317
- https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/data/workspace/shapes.cljs#L517-L539
- https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/playwright/ui/specs/escape-closes-panels.spec.js#L41-L85
- https://help.penpot.app/user-guide/designing/layers/#select-layer-menu
- https://help.penpot.app/user-guide/first-steps/the-interface/
- https://help.penpot.app/user-guide/dev-tools/#get-distances-and-measurements
- https://help.penpot.app/user-guide/first-steps/shortcuts/#layers-panel
- https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/context_menu.cljs#L292-L314
- https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/workspace/file_restored_modal.cljs#L34-L61

## Row 5 · Spline / Hana
Spline 3D editor and Hana 2D design editor, unnumbered web manuals consulted 2026-11-25. Preview describes Hana.

Hana: add 3D Transform to a layer in Effects. Hover the layer to reveal three rotation rings at its pivot. Drag one ring to rotate on that axis. Toggle the eye on the effect row to disable the transform and retain its values.

|Review field|Finding|
|---|---|
|Owner|Hana layer in the design canvas and right-hand Effects inspector|
|Entry|Layer has a 3D Transform. Hover it or open the transform panel through the effect icon.|
|Exit|Turning the effect off removes its visual contribution. Pointer departure alone is insufficient to hide the rings while the panel is open.|
|Anchor|Rings surround the layer pivot. The effect row opens the 3D Transform panel.|
|Focus|Unverified.|
|Escape|Unverified.|
|Outside|Unverified.|
|Data|Layer rotation is editable. Disabling the effect retains values, and text remains editable.|
|Evidence|Manual. Effects in Hana › 3D Transform › Rotating on the canvas. Separate overflow path: selected Hana frame › dots › Export video › Export dialog › Download. Separate product: in Spline 3D, States + retains Base State and selects a new State for object edits. No runtime inference.|
|Gaps|Unverified editor implementation, exact build, keyboard alternative to ring drag, return focus, and dismissal. Export dialog modality unverified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hana reveals three rotation rings on hover; keeping the 3D Transform panel open also reveals them.|
|Menu|A selected frame’s overflow menu offers Export video. A shape’s context menu offers Offset Path.|
|Submenu|Unknown.|
|Popover|Unknown. The documentation shows an effect panel but does not establish its anchoring or dismissal.|
|Modal|Export video opens the Export dialog’s Video tab; keyboard modality and focus trapping are unknown.|
|Inspector|The transform icon opens a panel with per-axis rotation and depth. Its row’s eye disables the effect and preserves values.|
|Keyboard|Quick Actions opens with Cmd/Ctrl+K; type a command and press Enter. Escape deselects layers in the selection context; effect-panel dismissal is unknown.|

**Sources**

- https://docs.spline.design/hana-a-canvas-for-interactivity/interactivity/effects-in-hana#3d-transform
- https://docs.spline.design/interaction-states-events-and-actions/concepts/how-state-based-animation-works#how-to-create-an-object-state
- https://docs.spline.design/hana-a-canvas-for-interactivity/assets-and-export/exporting-in-hana#exporting-videos
- https://docs.spline.design/hana-a-canvas-for-interactivity/basics/command-palette-and-shortcuts-in-hana
- https://docs.spline.design/hana-a-canvas-for-interactivity/basics/vector-tools-in-hana

## Row 6 · Jitter
Jitter web editor. Create custom animations dated 2026-07-23. Build number unverified.

Select a layer. In Animate, choose New animation, Custom, then Move. The editor adds a timeline action. Select the action to reopen Animate and edit its parameters.

|Review field|Finding|
|---|---|
|Owner|Selected layer, Property panel Animate tab and timeline action|
|Entry|Layer selected with properties supported by the chosen operation.|
|Exit|Choosing the animation type creates an action. Picker dismissal and cancel conditions unverified.|
|Anchor|Nested navigation starts in the Animate tab. Exact floating geometry unverified.|
|Focus|Unverified.|
|Escape|Unverified.|
|Outside|Unverified.|
|Data|An editable Move action changes position over time. Right-click a non-text layer preset in the timeline and choose Convert to actions to expose the constituent actions.|
|Evidence|Manual. Create custom animations › Custom animations and General. Refine your animations › Change the easing. Separate hover action: dragging the boundary between the white and grey timeline areas changes scene duration.|
|Gaps|Public editor handler/tests, picker focus and dismissal, save timing and preset conversion undo unverified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hover at the boundary between white and grey timeline regions to reveal the drag cursor for scene duration.|
|Menu|Right-click a non-text layer preset to convert it into actions. The animation overflow menu also offers Copy easing.|
|Submenu|Animate › New animation › Custom is a documented choice sequence. A cascading submenu is unverified.|
|Popover|Unknown.|
|Modal|Unknown.|
|Inspector|Selecting a timeline action opens Animate and makes the action’s timing, easing and settings editable.|
|Keyboard|M switches Design/Animate. Left and Right adjust the selected animation’s timeline position by a millisecond. Initial picker focus is unknown.|

**Sources**

- https://help.jitter.video/en/articles/14136797-create-custom-animations
- https://help.jitter.video/en/articles/14111550-create-your-first-animation
- https://help.jitter.video/en/articles/18474513-refine-your-animations
- https://help.jitter.video/en/articles/5362528-change-the-scene-duration
- https://help.jitter.video/en/articles/5367931-copy-animations-between-layers
- https://help.jitter.video/en/articles/14111802-work-with-the-timeline
- https://help.jitter.video/en/articles/16414495-design-and-animate-modes

## Row 7 · Motiff (historical)
Historical Motiff UI editor. Official refund notice specifies 22 August 2025 at 00:00 UTC−7 for retirement of this editor. The later Motiff AI product had a separate life cycle.

Open a design document → open the editor menu → enter File → choose Save as Figma file… → import the exported .fig in Figma.

|Review field|Finding|
|---|---|
|Owner|Design document editor, main menu → File submenu|
|Entry|An open design file.|
|Exit|Export command produces a .fig file for import.|
|Anchor|File submenu in the editor’s main menu. The separate team workspace bulk-export entry lived under its team overflow control.|
|Focus|Unverified.|
|Escape|Unverified.|
|Outside|Unverified.|
|Data|The output retains component instances, while main library component connections require relinking. Outline mask conversion can add a layer or render differently inside an instance.|
|Evidence|Indexed publisher Help Center, Export to Figma → Save as Figma file, and Announcement of Refund Details. Historical reconstruction only.|
|Gaps|Official search-index copies were readable; direct retrieval of the export guide returned 404. No editor source, tests, running build, dialog behavior or exact version number verified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|The regional design-editor guide shows a pink spacing handle when hovering a selected auto-layout container. Drag changes the gap.|
|Menu|The team overflow offered bulk export for users with edit permission or higher. The file editor exposed a separate main menu.|
|Submenu|In an open document, File → Save as Figma file… exported a single design.|
|Popover|Unknown for the historical editor.|
|Modal|Unknown. The ellipsis on the export command alone does not establish a dialog.|
|Inspector|The regional Design sidebar assigns separate width and height sizing policies and supports paired or four independent padding edges.|
|Keyboard|In the regional guide Shift+A adds auto layout. Tab cycles the active canvas padding input. Focus and shortcuts for the international export menu are unknown.|

**Sources**

- https://motiff.com/help/others/385547512936960
- https://motiff.com/help/others/385912547434501
- https://miaoduo.com/help/docs/articles/97840073520897
- https://miaoduo.com/help/others/102543704738048

## Row 8 · Graphite
GraphiteEditor/Graphite editor snapshot 411d9f64b35574580b5693b37b6ad84d902c2b1d

Right-click empty space in the editable node graph. Search for Rectangle in the node catalog. Select it. The menu clears and the graph receives a new node positioned at the original creation point.

|Review field|Finding|
|---|---|
|Owner|Graph.svelte NodeCatalog and NodeGraphMessageHandler|
|Entry|Editable graph, secondary click on empty background.|
|Exit|Selecting a valid type clears context_menu. Clicking elsewhere in the graph dismisses the catalog.|
|Anchor|Menu coordinates shift near viewport edges. Creation coordinates independently retain the original graph point.|
|Focus|NodeCatalog schedules focus to its search input on mount. Return destination unverified.|
|Escape|Unverified.|
|Outside|A press elsewhere in the graph clears menu state and terminates an in-progress wire. Outside the graph unverified.|
|Data|create_node requests a transaction, inserts the default node template, places the node on the graph grid and sends the updated graph. Opening or dismissing the catalog alone does not insert a node.|
|Evidence|Editor source traced; test inspected, not run. Manual › Node catalog › Vector: Geometry › Rectangle describes the chosen node.|
|Gaps|Escape, focus restoration and browser execution unverified. Cited characterization test exercises the distinct wire-drop entry and confirms inserted Rectangle wiring.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Unknown for the Rectangle insertion path.|
|Menu|Right-click an editable unoccupied graph point to show the node catalog; a node hit opens a different menu.|
|Submenu|Layer › Arrange › Raise moves the selected layers one step up the stack.|
|Popover|The node catalog shifts inwards near viewport boundaries. The original graph click remains the insertion coordinate.|
|Modal|File › New opens the New Document dialog. Focus trap and dismissal unverified.|
|Inspector|Unknown for the node as inserted; no property-editor focus change established.|
|Keyboard|On catalog mount, the search field takes focus. For the distinct Layer › Rotate operation, Enter confirms and Escape cancels.|

**Sources**

- https://graphite.art/learn/node-catalog/vector-geometry/rectangle/
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/editor/src/messages/portfolio/document/node_graph/node_graph_message_handler.rs#L976-L1092
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/src/components/views/Graph.svelte#L359-L368
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/src/components/views/Graph.svelte#L230-L234
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/src/components/floating-menus/NodeCatalog.svelte#L92-L112
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/frontend/wrapper/src/editor_commands.rs#L716-L725
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/editor/src/messages/portfolio/document/node_graph/node_graph_message_handler.rs#L319-L366
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/editor/src/messages/portfolio/document/node_graph/node_graph_message_handler.rs#L419-L424
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/editor/src/messages/portfolio/document/node_graph/node_graph_message_handler.rs#L1111-L1119
- https://github.com/GraphiteEditor/Graphite/blob/411d9f64b35574580b5693b37b6ad84d902c2b1d/editor/src/messages/portfolio/document/utility_types/network_interface/characterization_tests.rs#L1940-L1961
- https://graphite.art/learn/interface/menu-bar/

## Row 9 · tldraw
Default tldraw editor UI, package 5.6.2 at 61d3d99f9f67. A host application can replace the menu.

Select an unlocked shape → right-click → Edit → Toggle locked (or Shift+L) → shape becomes locked and selection clears. Right-click the locked shape to reach the unlock action.

|Review field|Finding|
|---|---|
|Owner|Canvas, default context menu, Edit submenu|
|Entry|Editable editor with a shape selected. Read-only mode and empty selection do not perform the lock.|
|Exit|Invoking the action updates the shape. Closing the menu clears a sole locked selection if still selected.|
|Anchor|Context menu at pointer, non-modal portal inside the editor container. Touch long-press requires Select.|
|Focus|On Escape the handler focuses the editor container. Close-time restoration is suppressed when another element already holds focus.|
|Escape|The editor intercepts Escape to avoid losing shape focus; exact submenu stepping remains unverified.|
|Outside|Outside pointer/focus events pass to the menu primitive except for a 500 ms dismissal grace period after a coarse-pointer open.|
|Data|Action marks a history stop, then Editor.toggleLock updates isLocked. A mixed selection becomes all locked and deselects. An entirely locked selection unlocks.|
|Evidence|Default editor UI source plus editor command implementation and matching upstream command assertions. Source read; upstream tests not executed.|
|Gaps|Hosted tldraw.com menu overrides, deployed revision, initial menu-item focus and keyboard submenu traversal unverified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|In Pages, the trailing submenu button appears on hover or keyboard-visible focus. It stays visible while open and on coarse pointers; drag styling suppresses it during a page reorder.|
|Menu|A canvas right-click opens the default non-modal context menu. Coarse-pointer long-press entry requires Select.|
|Submenu|The Edit submenu builds enabled actions for the selection, including Toggle locked.|
|Popover|MobileStylePanel opens at the toolbar button, above a horizontal toolbar or to the right of a vertical one. Closing clears isChangingStyle.|
|Modal|Clicking a shape link with an unknown app scheme prompts before opening. Upstream tests assert the URL opens only after confirmation.|
|Inspector|Default StylePanel exposes styles for selected shapes. It is in the desktop top-right zone and available through the mobile toolbar.|
|Keyboard|Shift+L invokes the lock action. The open context menu intercepts Escape and focuses the editor container.|

**Sources**

- https://tldraw.dev/sdk-features/locked-shapes#locking-in-the-ui
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/package.json#L2-L4
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/ContextMenu/DefaultContextMenuContent.tsx#L42-L47
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/menu-items.tsx#L235-L264
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/context/actions.tsx#L1955-L1965
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/editor/src/lib/editor/Editor.ts#L7309-L7336
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/ContextMenu/DefaultContextMenu.tsx#L54-L82
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/ContextMenu/DefaultContextMenu.tsx#L93-L143
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/ContextMenu/DefaultContextMenu.tsx#L173-L204
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/test/commands/lockShapes.test.ts#L83-L101
- https://tldraw.dev/sdk-features/ui-components#key-components
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui/components/MobileStylePanel.tsx#L48-L80
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/test/ui/ConfirmOpenLinkDialog.test.tsx#L37-L64
- https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/tldraw/src/lib/ui.css#L1005-L1056

## Row 10 · Excalidraw
Open-source editor at eaa7fa32a6645ae9da57eda548e838d0e2a024a1; editor package used by the app.

Select two separate elements and right-click within the selection. Choose Group selection. The menu closes, focus returns to the editor container, and the action updates both elements to share the selected group ID.

|Review field|Finding|
|---|---|
|Owner|App canvas, ContextMenu/Popover and actionGroup|
|Entry|Multiple eligible elements selected, pointer on selected elements or their common bounds. Secondary drag may pan instead.|
|Exit|Action selection closes the menu before execution. An outside pointerdown also requests dismissal.|
|Anchor|Popover uses pointer coordinates relative to the editor container and fits its viewport.|
|Focus|Popover takes focus unless a descendant already has focus. Tab and Shift+Tab cycle. Closing through onClose focuses the editor container.|
|Escape|Unverified for this specific context menu.|
|Outside|Document pointerdown outside the popover requests close. The dismissal itself does not invoke the group action.|
|Data|Grouping assigns a shared group ID and requests immediate history capture. Ungroup selection removes group membership. The editor context-menu tests assert membership and selected group state.|
|Evidence|In-app Help › Keyboard shortcuts › Group and Ungroup; official Tips & tricks for productivity › Group/Ungroup. Open-source editor handler and rendered-editor tests inspected, not run. The SDK custom menu examples were excluded.|
|Gaps|Escape and possible host overrides unverified. No claim about Excalidraw+ account or workspace menus.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|The hyperlink popover remains open across the linked element, the gap leading to it and a padded hit area around the popover.|
|Menu|Secondary click within multiple selected eligible shapes offers Group selection. The item closes the menu before invoking the grouping action.|
|Submenu|Unknown for the grouping context menu.|
|Popover|The selection context menu is a pointer-anchored Popover, fitted to the editor viewport. An outside pointerdown requests close.|
|Modal|The in-app Help dialog uses Dialog and Modal. Dialog moves focus inside on mount, wraps Tab and restores the previous active element on close.|
|Inspector|The link popup’s Edit action changes its state to editor; the input autofocuses.|
|Keyboard|Tab and Shift+Tab wrap through context-menu controls. Closing via App’s onClose returns focus to the editor container.|

**Sources**

- https://www.youtube.com/watch?v=UXYliwmO_so
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/HelpDialog.tsx#L480-L488
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/App.tsx#L11013-L11098
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/ContextMenu.tsx#L56-L65
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/ContextMenu.tsx#L99-L116
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/Popover.tsx#L44-L85
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/Popover.tsx#L138-L151
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/App.tsx#L2622-L2635
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/actions/actionGroup.tsx#L143-L209
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/tests/contextmenu.test.tsx#L544-L601
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/hyperlink/Hyperlink.tsx#L553-L592
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/hyperlink/Hyperlink.tsx#L291-L336
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/HelpDialog.tsx#L138-L150
- https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/Dialog.tsx#L60-L114

## Row 11 · AFFiNE
AFFiNE Page editor with integrated BlockSuite at 81da59d (2026-11-25). Production build parity unverified.

Focus an empty paragraph → type / → choose Table View → the empty line becomes a database table with a Title column and three rows.

|Review field|Finding|
|---|---|
|Owner|Page root slash widget, active rich-text block, database block command|
|Entry|Valid text selection and inline range ending in /. Table View is unavailable inside edgeless text.|
|Exit|Execute a leaf action, press Escape, delete the trigger, or click away.|
|Anchor|Root popover uses the native selection range. A nested menu portals beside its triggering row, right-start or right-end.|
|Focus|Root mousedown preserves inline input focus. Opening a submenu explicitly focuses its portal. Final focus after Table View insertion is unverified.|
|Escape|Playground E2E expects both nested menu and root to close. Left closes only the nested menu.|
|Outside|Playground E2E clicks outside and expects the menu to disappear.|
|Data|Choosing a leaf removes slash/query before running its action. Table View inserts after selection and removes the empty line. Dismissal and execution are distinct.|
|Evidence|Manual: Blocks → Basic blocks. SlashMenuWidget checks selection and invokes showSlashMenu. SlashMenu._handleClickItem cleans the query and dispatches the action. databaseSlashMenuConfig calls insertDatabaseBlockCommand. Playground specs cover submenu navigation, cancellation, outside click and insertion.|
|Gaps|Integrated editor code and component-playground tests were inspected. Packaged app automation, post-insert focus and cloud persistence are unverified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hovering Other Headings opens its submenu in the slash-menu E2E test. A favorite page row also exposes an operation button on hover in the app test.|
|Menu|Page title bar More actions → Info displays the active page title in the Info modal.|
|Submenu|Other Headings opens on hover, Right or Enter. Left dismisses only that level.|
|Popover|The root menu follows the native text range. A submenu is positioned against its item on the right.|
|Modal|The header Info button, page overflow and all-documents View Info all lead to the Info modal. Focus trapping and outside dismissal are unverified.|
|Inspector|The Info modal shows the title of the selected page. A persistent contextual sidebar for this sequence is unverified.|
|Keyboard|Editor mousedown preserves typing focus. The nested portal receives focus; Escape from a submenu dismisses root and child in the test.|

**Sources**

- https://docs.affine.pro/core-concepts/elements-of-affine/blocks#basic-blocks
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/widget.ts#L104-L141
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts#L80-L104
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts#L207-L212
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts#L310-L321
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/widgets/slash-menu/src/slash-menu-popover.ts#L399-L423
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/blocksuite/affine/blocks/database/src/configs/slash-menu.ts#L15-L48
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/tests/blocksuite/e2e/slash-menu.spec.ts#L69-L84
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/tests/blocksuite/e2e/slash-menu.spec.ts#L396-L443
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/tests/blocksuite/e2e/slash-menu.spec.ts#L779-L796
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/tests/affine-local/e2e/doc-info-modal.spec.ts#L40-L76
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/tests/affine-local/e2e/doc-info-modal.spec.ts#L86-L103
- https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/tests/blocksuite/e2e/slash-menu.spec.ts#L341-L374

## Row 12 · Craft
Craft document editor, macOS shortcut demonstrated 2024-08-09. Current Help Center is unversioned.

Select related blocks → press ⌘G to group them into a page → open the page to see the grouped blocks. Card style changes how the entry appears in the parent.

|Review field|Finding|
|---|---|
|Owner|Document editor and its nested page block|
|Entry|Select blocks in an editable document, then invoke Group.|
|Exit|Grouping ends when the child page is created. Clicking its entry navigates inside.|
|Anchor|The new page entry is inline within the parent document. Its nested page becomes the active content surface.|
|Focus|Selection begins on the source blocks. Post-group keyboard focus and caret destination are unverified.|
|Escape|Unverified for grouping and card styling.|
|Outside|Unverified for the style controls. Grouping itself is a keyboard command.|
|Data|Selected content becomes nested page content. Card is a presentation style for the containing block.|
|Evidence|Craft Help Center, Documents, Pages, and Blocks → Understanding Pages. Official tutorials demonstrate Grouping blocks at 00:38 and grouping into a page/creating and styling a card at 00:45/01:20.|
|Gaps|Public editor handlers and tests were not identified. Grouping on Windows, pointer-click count and focus restoration are unverified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|The formatting guide documents toolbar hover for shortcut discovery on non-Mac platforms. Hover-only actions on a card remain unverified.|
|Menu|On macOS, right-clicking a document exposes Star and Delete. Delete moves the document to Recently Deleted.|
|Submenu|Within the slash menu, Right opens List, Text Style or Color. Left returns to the parent menu.|
|Popover|Selecting text reveals the formatting toolbar above the selection. Its highlight control opens a palette with a custom-color option.|
|Modal|Unknown for the documented grouping and card-styling commands.|
|Inspector|The top-right Aa button opens Format with title, content and block styles.|
|Keyboard|In the slash menu Up/Down highlight commands and Enter executes. Grouping selected blocks with ⌘G is demonstrated on Mac.|

**Sources**

- https://support.craft.do/en/introduction/documents#understanding-pages
- https://www.youtube.com/watch?v=0xJVFSnrdAk&t=38s
- https://www.youtube.com/watch?v=o3hjkdvpnak&t=45s
- https://www.youtube.com/watch?v=o3hjkdvpnak&t=80s
- https://support.craft.do/en/introduction/documents/manage#deleting-documents
- https://support.craft.do/en/introduction/slash-menu#opening-the-slash-menu
- https://support.craft.do/en/write-and-edit/formatting#four-ways-to-format-text
- https://support.craft.do/en/write-and-edit/formatting#highlight-in-any-color
- https://support.craft.do/en/write-and-edit/styling/cards#creating-a-card

## Row 13 · Heptabase
Heptabase desktop/web whiteboard. The public wiki does not pin a build. Reviewed 2026-11-25.

Select a whiteboard card → Ctrl/Cmd+Enter opens that card in a popup → repeat Ctrl/Cmd+Enter inside the popup to open the card in a tab.

|Review field|Finding|
|---|---|
|Owner|Whiteboard tab, selected card, then card popup.|
|Entry|Select one card and finish inline editing first. To-dos, toggles, mention menus and code blocks can consume Enter.|
|Exit|Repeat the shortcut from the popup to reach a card tab. Ctrl/Cmd+W closes an unpinned tab.|
|Anchor|The first destination is a card popup over the whiteboard. Exact geometry is undocumented. The second destination is a card tab.|
|Focus|Shortcut resolution depends on the focused component. Initial caret and focus restoration are unverified.|
|Escape|Popup Escape behavior unverified.|
|Outside|Popup outside-click behavior unverified.|
|Data|Both views refer to the same Card Library card. Opening a view does not require creating a second card. Edit-save timing is unverified.|
|Evidence|Official wiki, Keyboard Shortcuts / Popups, new tabs, and the current whiteboard. Fundamental Elements / Whiteboard distinguishes a placement from ownership. Write essays & papers / Step 1 documents selection context menu → copy all links.|
|Gaps|No verified editor handler or test. The MCP and CLI are integration surfaces. Nested menu traversal and precise popup dismissal remain open.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Unknown for whiteboard card actions in the examined manual.|
|Menu|Right-click a selection of whiteboard cards and choose Copy links to all. Right-clicking blank space instead offers creation actions.|
|Submenu|Unknown for card-menu hover delay and submenu keyboard traversal.|
|Popover|Ctrl/Cmd+Enter on a selected whiteboard card opens it in a popup. Its attachment point, modality and light-dismiss rules are unknown.|
|Modal|In Card Library grid view, Ctrl/Cmd+Backspace or Delete with deletable cards selected opens a deletion confirmation. Focus trapping and dismissal are unknown.|
|Inspector|The Info panel for the open card shows its tags, properties and containing whiteboards. Alt/Option+Shift+I shows card info.|
|Keyboard|Ctrl/Cmd+Enter opens a selected card in a popup, then opens the popup card in a tab. Enter-consuming editor blocks can intercept the shortcut.|

**Sources**

- https://wiki.heptabase.com/keyboard-shortcuts#popups-new-tabs-and-the-current-whiteboard
- https://wiki.heptabase.com/fundamental-elements#whiteboard
- https://wiki.heptabase.com/user-interface-logic
- https://wiki.heptabase.com/a-simple-method-to-convert-your-thinking-into-writing
- https://wiki.heptabase.com/keyboard-shortcuts#organizing-and-opening-cards

## Row 14 · Obsidian
Obsidian Canvas core plugin. Help does not name an editor build. JSON Canvas 1.0 is the file schema, dated 2024-03-11.

Hover a card edge → drag the revealed circular handle to a second card → double-click the new edge → type a label → Escape or click the canvas to finish labeling.

|Review field|Finding|
|---|---|
|Owner|Canvas core plugin, source card edge, then connection line.|
|Entry|Two cards in the same canvas. Hover the source card edge until the handle appears.|
|Exit|Release the drag on the target edge. Finish label editing with Escape or a canvas click.|
|Anchor|Connection handle sits on the source boundary. Label editing belongs to the connection. Right-clicking the line also offers Edit label.|
|Focus|The label editor accepts typing. The precise focus target after completion is unverified.|
|Escape|Ends label editing; documented as a way to apply the entered label.|
|Outside|Selecting anywhere on the canvas finishes label editing. Behavior for clicks elsewhere in the app is unverified.|
|Data|Canvas stores an edge with fromNode/toNode and optional label in its .canvas file. The file-write schedule and undo grouping are unverified.|
|Evidence|Official Obsidian Help / Canvas / Connect two cards and Add a label to a connection. JSON Canvas / Edges specifies stored edge fields.|
|Gaps|Core editor handlers and UI tests unavailable in examined sources. JSON Canvas describes stored data. Keyboard-only connection creation and exact focus restoration remain open.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hover a card boundary for a connection handle. Hover an existing connection for two endpoint handles.|
|Menu|Right-click a connection to edit its label or remove it. Follow connection pans to the opposite endpoint.|
|Submenu|Unknown for Canvas submenu opening, focus and dismissal.|
|Popover|Page preview, a separate core plugin, previews an internal link under the pointer. In Editing view this requires Ctrl/Cmd. The Canvas connection trace does not establish this behavior for a card or edge.|
|Modal|Convert to file… prompts for a note name and Save. The manual does not establish focus containment or modal dismissal.|
|Inspector|Above the current Canvas selection, contextual controls expose alignment for multiple cards and direction choices for a selected connection. A persistent inspector pane is unverified.|
|Keyboard|Escape finishes connection-label editing. For a group title, Enter saves. Treat these as separate editing contexts.|

**Sources**

- https://obsidian.md/help/plugins/canvas#Connect%20two%20cards
- https://obsidian.md/help/plugins/canvas#Add%20a%20label%20to%20a%20connection
- https://jsoncanvas.org/spec/1.0/#edges
- https://obsidian.md/help/plugins/canvas
- https://obsidian.md/help/Plugins/Page%20preview

## Row 15 · Foxglove
Current commercial Foxglove, unversioned manual. Implementation comparison is a historical Foxglove Studio 1.x mirror at 56620d2 (2024-03-11). Vendor identifies v1.87.0 as the last open release.

Use a panel toolbar cog or comma → settings sidebar opens and the selected panel gains a purple border → click another panel → the sidebar shows that panel’s settings.

|Review field|Finding|
|---|---|
|Owner|Panel top bar and shared panel-settings sidebar|
|Entry|A panel with settings is present in the current layout.|
|Exit|Click another panel to retarget while the sidebar is open. The historical component clears its selection on unmount.|
|Anchor|Persistent left sidebar beside the mosaic. The selected panel is highlighted in the layout.|
|Focus|Selection follows panel ID. Keyboard focus destination after opening is unverified.|
|Escape|Unverified for the current settings sidebar.|
|Outside|Clicking another panel retargets the open sidebar. Empty-space behavior is unverified.|
|Data|Opening changes selection and sidebar state. Historical settings tree lookup uses the selected panel ID. Opening alone does not request a field change.|
|Evidence|Panels → Edit settings describes selection border and click retargeting. Historical PanelToolbarControls.openSettings selects the ID and calls openPanelSettings; PanelSettings resolves its settings tree and renders SettingsTreeEditor. Tab panel → Creating tabs also limits multi-select grouping while the inspector is open.|
|Gaps|Current commercial handler, keyboard focus and tests are unverified. Historical Storybook examples render selection states. The panel config unit tests do not exercise opening the sidebar.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Current Tab panel docs: hovering a multiselection of panels offers Group in tab or Create x tabs. The open settings sidebar disables multiselection.|
|Menu|Right-click a tab to duplicate or copy it. Right-click a target tab or empty tab bar to paste its panels and configurations.|
|Submenu|Historical Studio: hovering or clicking Change panel opens its type submenu against the hovered or clicked item. Current implementation unverified.|
|Popover|Historical Studio: the overflow anchor is the toolbar button and the primary menu opens from bottom-left. Close clears both anchor references.|
|Modal|Historical Studio: ShareJsonModal loads the selected panel configuration. onChange replaces that panel’s config. Current commercial dialog behavior unverified.|
|Inspector|The cog opens sidebar settings for one panel. Clicking another panel retargets its content and selection border.|
|Keyboard|Comma opens panel settings. The first focused field and focus restoration are unverified.|

**Sources**

- https://docs.foxglove.dev/docs/visualization/panels#edit-settings
- https://docs.foxglove.dev/docs/visualization/panels/tab#creating-tabs
- https://foxglove.dev/blog/foxglove-vs-foxglove-studio-two-years-on
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelToolbar/PanelToolbarControls.tsx#L57-L74
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelSettings/index.tsx#L65-L78
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelSettings/index.tsx#L120-L124
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelSettings/index.tsx#L173-L180
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelSettings/index.stories.tsx#L54-L78
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/Panel.test.tsx#L75-L104
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelToolbar/PanelActionsDropdown.tsx#L75-L98
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelToolbar/PanelActionsDropdown.tsx#L194-L230
- https://github.com/bgromov/foxglove-studio/blob/56620d28a684503a50f6c793b41b11e968b08254/packages/studio-base/src/components/PanelSettings/index.tsx#L90-L109
- https://docs.foxglove.dev/docs/visualization/panels/tab#copying-tabs-between-layouts

## Row 16 · Rerun
Rerun Viewer in rerun-io/rerun at 0aabbd5 (2026-11-24).

Hover a view in the Blueprint tree → the eye control appears → click to hide the view → click the eye again to restore it.

|Review field|Finding|
|---|---|
|Owner|Blueprint tree view row and viewport blueprint|
|Entry|View exists in a visible parent container. Hidden parents disable the child visibility control.|
|Exit|A click applies immediately. The subdued tree row remains available for reversal.|
|Anchor|Inline row-end eye control with a hover tooltip. No modal or transient menu is needed.|
|Focus|Pointer hover and selection are distinct. Keyboard focus target for the eye is unverified.|
|Escape|No pending edit is documented. Effect of Escape on the surrounding selection is unverified.|
|Outside|Outside click is not part of the documented visibility operation.|
|Data|set_content_visibility disables auto-layout and writes the new visibility on change. Recording data is retained. Removing the row uses a separate control.|
|Evidence|Blueprint Panel → Blueprint tree → Interaction and Navigating the Viewer → Show, hide, or remove elements. View row calls visibility_button_ui then set_content_visibility. ViewportBlueprint selects the view, disables auto-layout and calls set_visible. Blueprint-only snapshots are scoped separately.|
|Gaps|Inspected tree snapshot coverage establishes rendering of the panel. Eye-click automation, focus traversal and save/reload were not verified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Tree-row hover reveals the visibility eye and remove control. A hidden parent disables its child’s eye.|
|Menu|Right-click a Blueprint item for contextual actions. Multi-selection supports batch operations.|
|Submenu|Add to new view lists recommended view classes and conditionally nests Other views. Choosing a class creates the view for the selected entities and closes the menu.|
|Popover|Hovering an entity in the Viewer reveals content details. The precise popup anchor and interactive focus are unverified.|
|Modal|Add view or container retains the target container. Clicking a valid type adds a view or container there, marks a user change and closes the modal.|
|Inspector|Selecting an entity updates the Selection panel. Raw data reflects the current time, and Blueprint settings are scoped to the view.|
|Keyboard|Ctrl/Cmd+K opens the command palette; type to filter, Enter executes and Escape cancels. The eye control’s keyboard focus remains unverified.|

**Sources**

- https://rerun.io/docs/reference/viewer/blueprints#interaction
- https://rerun.io/docs/getting-started/configure-the-viewer/navigating-the-viewer#show-hide-or-remove-elements
- https://rerun.io/docs/concepts/visualization/blueprints#what-blueprints-control
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/panels/re_blueprint_tree/src/blueprint_tree.rs#L408-L439
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/panels/re_blueprint_tree/src/blueprint_tree.rs#L500-L506
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/panels/re_blueprint_tree/src/blueprint_tree.rs#L1283-L1289
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/viewer_support/re_viewport_blueprint/src/viewport_blueprint.rs#L725-L735
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/panels/re_blueprint_tree/tests/integration/blueprint_tree_tests.rs#L14-L29
- https://rerun.io/docs/getting-started/configure-the-viewer#hover-and-selection
- https://rerun.io/docs/reference/viewer/selection#data--blueprint-sections
- https://rerun.io/docs/reference/viewer/overview#command-palette
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/viewer_support/re_context_menu/src/actions/add_entities_to_new_view.rs#L42-L81
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/viewer_support/re_viewport_blueprint/src/ui/add_view_or_container_modal.rs#L16-L36
- https://github.com/rerun-io/rerun/blob/0aabbd5c0f15cf560fdf26a554db4ffa82885b0a/crates/viewer_support/re_viewport_blueprint/src/ui/add_view_or_container_modal.rs#L89-L118

## Row 17 · Zed
Native Zed editor, crate version 1.31.0 at 2664a0aa1eae. Source snapshot, release channel unverified.

Select sketch.rs in the project tree → F2 or row context menu › Rename → replace selected stem → Enter → renamed tree entry. Escape cancels.

|Review field|Finding|
|---|---|
|Owner|Workspace › Project Panel › selected worktree entry|
|Entry|Writable project, selected file. ProjectPanel registers Rename and builds the row's Rename menu item.|
|Exit|Enter submits through confirm_edit. Escape discards. Blur in the active window attempts commit.|
|Anchor|Single-line filename editor replaces the selected row label inline.|
|Focus|Filename editor receives focus with the stem selected. Confirmation by keyboard and cancellation return focus to the panel.|
|Escape|Discards pending edit and focuses Project Panel in the ordinary rename state.|
|Outside|When a click blurs the field within the active window, confirm_edit(false) attempts the rename without reclaiming focus. A rejected edit is discarded on blur. Deactivating the window preserves editing.|
|Data|Temporary EditState and filename buffer. A valid confirmation calls project.rename_entry and records a rename for undo. Existing extension stays unless edited explicitly.|
|Evidence|Official Project Panel › File Operations › Renaming. Native Rust ProjectPanel::rename_impl prepares EditState and selection, confirm_edit checks collisions and dispatches rename_entry. test_rename_survives_window_deactivation asserts focus and retained editing. Test inspected, not executed.|
|Gaps|Product UI was not run. Focus behavior for every context-menu dismissal and unrelated nested menus remains unverified.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hovering an editor symbol can show an informational box after the configured delay. Hover-revealed row commands in the rename specimen are unverified.|
|Menu|Right-click selects the file and opens its menu at the pointer. Keyboard invocation scrolls the selection into view, anchors to its bounds when available, and focuses the menu.|
|Submenu|View › Editor Layout exposes Split Up, Down, Left and Right. Each dispatches the corresponding workspace action; no such submenu was established in Rename.|
|Popover|The editor's symbol hover box has a configurable delay. In the Project Panel, validation messages use a separate deferred layer immediately below the filename row.|
|Modal|Project Panel Trash/Delete normally requests confirmation. A response other than the confirmation choice ends the operation before file changes.|
|Inspector|The debugger supports variable inspection via the debug adapter. The separately named GPUI Inspector menu command is restricted to the Dev channel.|
|Keyboard|F2 selects the stem, Enter requests the rename and refocuses Project Panel, Escape discards. Losing OS window activation leaves the edit intact.|

**Sources**

- https://zed.dev/docs/project-panel#renaming
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L1279-L1291
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L2564-L2631
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L818-L851
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L2213-L2264
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L2413-L2422
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel_tests.rs#L5232-L5272
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/zed/Cargo.toml#L1-L7
- https://zed.dev/docs/reference/all-settings#hover-popover-enabled
- https://zed.dev/docs/debugger
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L1321-L1351
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L6833-L6852
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L6855-L6875
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/project_panel/src/project_panel.rs#L2936-L2967
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/zed/src/zed/app_menus.rs#L28-L47
- https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/zed/src/zed/app_menus.rs#L59-L67

## Row 18 · Linear
Linear workspace web/desktop client, Issues manual reviewed 2026-11-25. Client version unspecified.

Press C → type a title in the issue composer → press Escape → save the draft in the confirmation modal → open Drafts in the sidebar. Navigating elsewhere from the composer follows a different retention path.

|Review field|Finding|
|---|---|
|Owner|Workspace → issue composer → draft confirmation.|
|Entry|C or the upper-left Create new issue icon opens the modal.|
|Exit|Escape or the close button prompts to save. Navigation away hides the composer and keeps an implicit draft.|
|Anchor|Composer is a modal. Explicit close opens a second modal. How the underlying layers are mounted is unverified.|
|Focus|Exact initial focus, trapping and restoration are unverified.|
|Escape|From a populated composer, Escape offers to save as a draft. From an issue list with selected issues it clears selection. Escape within the draft prompt is unverified.|
|Outside|The manual documents navigation away; whether a backdrop click counts as navigation is unverified.|
|Data|Explicitly saved drafts are accessible on other clients and survive logout/reset; documented retention is six months. An implicit draft is local to its client and clears on logout, restart or reset.|
|Evidence|Official Issues manual, Creating issues and Drafts. Select issues also documents a left-edge hover checkbox, X to select, a selection-scoped context menu, and bottom bulk toolbar. Convert an existing issue documents overflow → Convert into → Recurring issue.|
|Gaps|Editor implementation/tests, backdrop click, draft-prompt Escape, and focus restoration unverified. Public Linear API/SDK does not establish client behavior.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Hover near an issue row’s left edge to reveal its selection checkbox.|
|Menu|Right-click selected issues for their contextual actions. The bottom bulk toolbar also exposes common actions.|
|Submenu|For an existing issue, the overflow menu offers Convert into → Recurring issue…; the next step is to choose a first due date and cadence.|
|Popover|Unknown whether the board’s Peek surface is anchored to the hovered issue or a viewport edge.|
|Modal|C opens the issue composer. Escape or its close control offers to save an explicit draft when writing an issue.|
|Inspector|On supported boards, hover an issue card and press Space to peek at its details. Space toggles Peek off. Opening the issue shows its full properties.|
|Keyboard|J/K or arrows highlight an issue, X selects it and Escape clears selection. Escape in the populated composer instead offers to save the draft.|

**Sources**

- https://linear.app/docs/creating-issues#creating-issues
- https://linear.app/docs/creating-issues#drafts
- https://linear.app/docs/creating-issues#select-one-or-more-issues
- https://linear.app/docs/creating-issues#convert-an-existing-issue-into-a-recurring-issue
- https://linear.app/docs/creating-issues#select-issues
- https://linear.app/docs/board-layout
- https://linear.app/docs/custom-views#peek-preview

## Row 19 · OpenDesign
nexu-io/open-design web workspace, package 0.27.3 at 5fdcc3db1e31. The matrix's open-design.ai/official page identifies this project.

Open an HTML artifact in Preview → Comment → pick a heading → type feedback in the element-anchored composer → save → reopen the saved marker.

|Review field|Finding|
|---|---|
|Owner|Project workspace › HTML FileViewer › artifact preview toolbar and BoardComposerPopover|
|Entry|Preview toolbar calls activateCommentTool; element-pick message sets activeCommentTarget from the preview snapshot.|
|Exit|Save closes composer on success, Escape or Close clears its editing state. A saved marker can reopen it.|
|Anchor|Nonmodal dialog anchored to element geometry above the preview, optionally portaled into the workspace overlay host.|
|Focus|Textarea autofocuses when editable. Plain Enter saves an eligible element comment; Shift+Enter permits a newline. Post-close focus unverified.|
|Escape|From the comment composer, Escape calls onClose and clears unsaved draft/attachments. Editing an existing saved comment then cancelling leaves the persisted note intact.|
|Outside|Picking another element with unsent work first arms a discard notice. A second pick retargets. Editing the draft disarms the notice. Arbitrary outside chrome clicks unverified.|
|Data|Save passes element target, trimmed note, images and optional existing ID to onSavePreviewComment. Save alone does not change the HTML or start an agent task. Upstream test reads edited note back after reload.|
|Evidence|Official Help › Comment, mark, and revise with AI › Add a comment to an element. Trace uses the workspace FileViewer and BoardComposerPopover, not generated artifact code or the MCP service. E2E test asserts comment identity, cancellation and persistence after reload.|
|Gaps|No live product execution. Post-dismissal focus, non-element outside clicks, and nested menu behavior unverified. The upstream Playwright test was inspected, not run.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|In Comment pick mode, moving over a preview element displays an anchored style summary. Moving onto the card pins it while hovered; leaving schedules dismissal.|
|Menu|FileViewer More toggles an anchored menu. Selecting a viewport preset changes the preview viewport and closes the menu.|
|Submenu|Working-directory picker › Recent folders appears only when history exists. Hover opens the flyout, leaving closes it, and clicking its trigger toggles it. Selecting a directory calls onSelectRecent and closes the picker.|
|Popover|Picking a preview element mounts a nonmodal comment composer positioned against the target. A draft protects against accidental retargeting on the first competing pick.|
|Modal|Save as template opens a modal with autofocus on its name field. Cancel closes without saving; Save requires a nonblank name and dispatches handleSaveAsTemplate.|
|Inspector|AnnotationHoverPopover renders the current preview target's style summary as a tooltip. The element comment composer is a separate nonmodal dialog.|
|Keyboard|Editable comment text receives autofocus. Enter saves an eligible element comment outside IME composition; Shift+Enter allows a newline. Escape clears the composer.|

**Sources**

- https://open-design.ai/official/
- https://open-design.ai/help/feedback/#add-a-comment-to-an-element
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/package.json#L1-L5
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L17415-L17428
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L15450-L15477
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L13152-L13180
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L9614-L9628
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L16980-L17000
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L15691-L15718
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/BoardComposerPopover.tsx#L650-L665
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/BoardComposerPopover.tsx#L787-L824
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/e2e/ui/app.test.ts#L579-L627
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/BoardComposerPopover.tsx#L403-L413
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L18503-L18519
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L17520-L17575
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/WorkingDirPicker.tsx#L192-L233
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L18883-L18911
- https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L18915-L18939

## Row 20 · Blender
Blender desktop 4.5.0, tagged source 8cb6b388974a817afedf1317ce26f0c75aa5f181; Blender 4.5 LTS manual.

F3 → type Add Workspace → Return → G for General → A for Animation. The upstream UI simulation asserts that the current workspace is Animation.

|Review field|Finding|
|---|---|
|Owner|Active Blender window and editor context → window-manager menu search → workspace selection menus.|
|Entry|Default keymap maps F3 to wm.search_menu. wm_search_menu_invoke sets SEARCH_TYPE_MENU, clears the previous query and invokes the popup.|
|Exit|Return executes an enabled result in its originating context. In the workspace example the subsequent choices change the active workspace.|
|Anchor|Popup bounds are positioned relative to the pointer. Search indexes context-relevant menus. Top-bar invocation can scan all areas.|
|Focus|wm_block_search_menu activates the search field on initialization. Up/Down choose results and Return activates. Post-selection widget focus unverified.|
|Escape|The 4.5 Menus manual documents Escape to dismiss a menu without activating an item; the cited workspace test does not exercise cancellation.|
|Outside|The Menus manual describes dismissing menus by clicking outside. The active search-field/backdrop path has no test in this trace.|
|Data|F3 clears g_search_text before each normal invocation. Search updates matching entries; execution dispatches an operator in the stored context. The workspace test checks the active workspace; saving the .blend file is a separate action.|
|Evidence|Editor source trace: F3 keymap → wm_search_menu_invoke → wm_block_search_menu → UI_but_func_menu_search → menu_search_update_fn → menu_search_exec_fn. tests/python/ui_simulate/test_workspace.py::sanity_check_general asserts active workspace after driving the menu and nested choices.|
|Gaps|Upstream simulation inspected, not run. Search-field cancellation, final focus and saved-file persistence were not independently exercised.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Menu Search installs a tooltip callback on search results. Hover-to-open top and submenu delays are configurable in Interface preferences.|
|Menu|RMB opens a context menu scoped to the editor mode or the property under the pointer. Most editors also accept the Menu key.|
|Submenu|Upstream workspace simulation chooses Add Workspace, G for General, then A for Animation and asserts the new active workspace.|
|Popover|The Properties editor’s top-right Options popover configures Outliner synchronization and visible tabs.|
|Modal|With Save Prompt enabled, closing or opening a new file while the current file has unsaved changes prompts the user to save or discard.|
|Inspector|Properties follows the selected data-block. Pin locks the inspected data-block across selection changes; unpin restores contextual behavior.|
|Keyboard|F3 opens Menu Search with the search field activated. Type to filter, use arrows to choose, and Return to run an enabled match.|

**Sources**

- https://docs.blender.org/manual/en/4.5/interface/operators.html#menu-search
- https://docs.blender.org/manual/en/4.5/interface/controls/buttons/menus.html
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/scripts/presets/keyconfig/keymap_data/blender_default.py#L750-L761
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/windowmanager/intern/wm_operators.cc#L2077-L2124
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/windowmanager/intern/wm_operators.cc#L1988-L2039
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/interface/templates/interface_template_search_menu.cc#L1107-L1130
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/interface/templates/interface_template_search_menu.cc#L976-L997
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/interface/templates/interface_template_search_menu.cc#L917-L939
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/tests/python/ui_simulate/test_workspace.py#L30-L48
- https://docs.blender.org/manual/en/4.5/editors/preferences/interface.html#open-on-mouse-over
- https://docs.blender.org/manual/en/4.5/editors/properties_editor.html#header
- https://docs.blender.org/manual/en/4.5/files/blend/open_save.html
- https://docs.blender.org/manual/en/4.5/interface/controls/buttons/menus.html#context-menu
- https://github.com/blender/blender/blob/8cb6b388974a817afedf1317ce26f0c75aa5f181/source/blender/editors/interface/templates/interface_template_search_menu.cc#L1121-L1130

## Row 21 · Plasticity
Plasticity desktop CAD. Manual includes 2026.2; separate historical implementation v0.6.30, commit 5de7620 (2023-10-20).

Select a solid edge → Fillet starts (or press B) → drag the yellow distance handle → confirm with OK or right-click. Positive distance rounds the edge; negative distance chamfers it.

|Review field|Finding|
|---|---|
|Owner|Solid viewport → Fillet Shell command dialog and on-edge gizmo|
|Entry|One or more solid edges selected; invoke B or default Fillet.|
|Exit|OK or right-click confirms the command.|
|Anchor|Yellow handle on selected geometry; command dialog controls the same operation.|
|Focus|Keyboard focus on opening and after confirmation unknown.|
|Escape|Historical viewport keymap binds Escape to command:abort. Current focus-dependent behavior unknown.|
|Outside|Ctrl-click toggles another edge while editing. Ordinary outside click unknown.|
|Data|Historical FilletSolidCommand.execute calls fillet.update on distance changes, awaits completion, commits the factory and adds result solids to selection.|
|Evidence|Official manual, Solid Commands › Fillet Shell › Basic Usage. Historical editor source trace and inspected factory tests distinguish fillet and chamfer by signed distance.|
|Gaps|Historical C3D implementation and factory tests cannot establish current commercial build internals. Tests inspected only; no editor execution.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|Unknown for hover-revealed actions. Hovering the Outliner routes / to scroll to the viewport selection.|
|Menu|Right-click an Outliner group. Dissolve retains the children; Delete recursively removes them.|
|Submenu|Unknown for the fillet and group-menu flows.|
|Popover|Unknown for a trigger-anchored popover in the fillet sequence.|
|Modal|Fillet has a command dialog. The viewport still accepts edge and handle input, and page-wide modality is unverified.|
|Inspector|Fillet Shell exposes parameters specific to the current edge operation in its command dialog.|
|Keyboard|B invokes Fillet on selected edges. The historical viewport keymap binds Escape to abort; initial and restored focus are unknown.|

**Sources**

- https://doc.plasticity.xyz/solid/fillet-shell#basic-usage
- https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/package.json#L2-L5
- https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/startup/default-keymap.ts#L264
- https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/commands/fillet/FilletCommand.ts#L19-L36
- https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/commands/fillet/FilletCommand.ts#L46-L64
- https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/commands/fillet/FilletCommand.ts#L125-L128
- https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/src/startup/default-keymap.ts#L374-L387
- https://github.com/nkallen/plasticity/blob/5de762059f1dcb836b2d2925d63b14820c721713/__tests__/commands/Fillet.test.ts#L44-L64
- https://doc.plasticity.xyz/plasticity-essentials/plasticity-interface/outliner#group-objects
- https://doc.plasticity.xyz/plasticity-essentials/plasticity-interface/outliner#locate-objects-in-the-outliner

## Row 22 · Bitwig Studio
Bitwig Studio desktop. Browser guide indexed with v5.3; 6/6.1 Quick Guide is separate. Default keyboard mappings.

Open Pop-up Browser with + → type in Search → Tab accepts a source/filter suggestion → Down focuses results → 0 toggles the selected result’s favorite status. The collection marker changes.

|Review field|Finding|
|---|---|
|Owner|Pop-up Browser → Search Field / Results List|
|Entry|Click an insertion + or device folder to browse in context.|
|Exit|Up on first result returns to Search. Pop-up dismissal for this sequence unverified.|
|Anchor|Floating browser from insertion point; right-click on result opens item context menu with collection actions and Sort Order submenu.|
|Focus|Search often receives initial focus; Tab acceptance retains Search focus. Down moves into Results. S returns to Search.|
|Escape|Unverified for results menu and floating browser.|
|Outside|Unverified separately for result menu and browser.|
|Data|Favorite membership toggles independently of selecting a device for audition. Hovering an active filter header reveals an × that clears the filter. Browser Settings › Use current selections for this context saves supported context defaults.|
|Evidence|Official User Guide chapter 4, Common Browser Elements › Search Field, Filters Area, Results List; Customizing the Browsers › Contexts.|
|Gaps|No DAW editor command-handler or UI tests verified. Controller extensions do not establish host widget behavior. Initial focus is conditional.|

**Surface audit**

|Surface|Finding|
|---|---|
|Hover|An active filter header reveals × on hover. Clicking × clears the filter.|
|Menu|A result’s context menu toggles collection memberships; the marker beside the item changes.|
|Submenu|Result context menu → Sort Order changes result ordering; Browser Settings offers content-visibility preferences.|
|Popover|A + or device folder opens a floating browser for that insertion/replacement context. Geometric anchoring is unverified.|
|Modal|Unknown whether the Pop-up Browser traps interaction with its parent.|
|Inspector|Footer i toggles Inspector Panel. It follows the active panel's selection, e.g. track, clip, or note.|
|Keyboard|Tab accepts autocomplete and retains Search focus; Down moves to results, and Up on the first result returns to Search.|

**Sources**

- https://www.bitwig.com/userguide/latest/common_browser_elements/
- https://www.bitwig.com/userguide/latest/browsers/
- https://www.bitwig.com/userguide/latest/customizing_the_browsers/
- https://www.bitwig.com/learnings/looking-for-info-check-the-bitwig-studio-6-quick-guide-449/
- https://www.bitwig.com/userguide/latest/meet_inspector_panel/
