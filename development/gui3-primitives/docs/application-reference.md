# N06 application reference

Use these 39 applications to answer different design questions about the same controls. Each row links to the product team's documentation, release notes or source repository. The design decision belongs to GUI3. For the shipped API and acceptance cases, use the [N06 control standard](control-standard.md).

## Seven references for design reviews

| Reference | Review question | Concrete test in GUI3 |
| --- | --- | --- |
| [Zed](https://zed.dev/docs/tab-switcher) | Can I explore a different target and still cancel? | Open a picker on Signal A, highlight B, press Escape. The caller still holds A. |
| [Eclipse Theia](https://theia-ide.org/docs/commands_keybindings/) | Do entry points agree on what a command does and when it is available? | Invoke Inspect from the toolbar and its alternate command entry on entity 0. Both should reach the same host handler with the same ID. |
| [Unreal Engine 5](https://dev.epicgames.com/documentation/unreal-engine/unreal-editor-interface) | Does a temporary inspection have a clear path to a persistent surface? | Open a transient inspector, then pin the subject. The shell keeps that ID through a later selection change. |
| [Plasticity](https://www.plasticity.xyz/) | Can the user see the effect of a precise edit before finishing it? | Enter a new dimension as a draft. Show the preview against its target and let the controller define acceptance and cancellation. |
| [Foxglove](https://docs.foxglove.dev/changelog/foxglove/v2.50.0) | Is looking at a time point distinct from seeking to it? | Moving a candidate position updates the preview. Only a committed seek updates shared playback time. |
| [Perfetto](https://perfetto.dev/docs/visualization/perfetto-ui) | Can I change which entities participate without losing the current inspection? | Change a track's region membership and verify the inspector still identifies its selected object. |
| [Bitwig Studio](https://www.bitwig.com/userguide/latest/the_unified_modulation_system/) | Can the operator distinguish the base setting from an externally driven value? | Show the requested value and live readback with labels. A telemetry update must preserve a partially entered value and the caret. |

The tests above are transfer cases for a GUI3 host. The gallery and verification report identify which cases this candidate actually exercises.

## Code and modular workbenches

| Application | Documented interaction | GUI3 design decision |
| --- | --- | --- |
| [Zed](https://zed.dev/docs/tab-switcher) | The tab switcher previews highlighted tabs. Enter accepts and Escape returns to the original tab. | Use the same distinction in a Combobox. Arrow movement changes its active option. Confirming selects the value. Escape preserves the existing value. |
| [Eclipse Theia](https://theia-ide.org/docs/commands_keybindings/) | One registered command can run from a keybinding, menu or palette, with availability based on context. | Let the host supply an action and its availability to Button or IconButton. Command discovery and shortcut registration belong to the shell. |
| [Cursor](https://cursor.com/help/ai-features/agent) | The Agent panel supports both a mode picker and a shortcut to change modes. | Bind compact and expanded mode selectors to the same host value. Register shortcuts once at the workbench level. |
| [Warp](https://docs.warp.dev/terminal/blocks/block-actions) | A block’s actions can be opened from a hover-revealed button or by right-clicking the block. | Give row actions named buttons reachable on keyboard focus and touch. Pass the block ID to the action owner. |
| [TablePlus](https://tableplus.com/docs/gui-tools/manage-connections) | A connection’s status area opens a popover with Edit, Reconnect and Disconnect actions. | Use an anchored popover for interactive connection actions. Its trigger identifies the connection and regains focus after Escape. |
| [Bruno](https://docs.usebruno.com/variables/environment-variables) | During environment-variable filtering, Bruno keeps the row being edited visible if the edit temporarily stops matching. | Keep an in-progress field edit attached to its stable record ID. The list owner decides when a refilter may remove the row. |

## 3D, CAD and procedural engines

| Application | Documented interaction | GUI3 design decision |
| --- | --- | --- |
| [Unreal Engine 5](https://dev.epicgames.com/documentation/unreal-engine/unreal-editor-interface) | The Content Drawer minimizes on focus loss. Dock in Layout opens a persistent Content Browser instance. | Use N06 buttons to request temporary or persistent access. N07 owns drawer lifetime, docking and keyboard focus across panes. |
| [Blender](https://docs.blender.org/manual/en/latest/interface/controls/buttons/fields.html) | A numeric field supports adjustment with pointer movement and direct keyboard entry. | When a feature adds a drag handle for a bounded parameter, place an exact-value Input alongside it. Resolve units, range and model value in the host. |
| [Plasticity](https://www.plasticity.xyz/) | Live dimensions update model geometry during direct editing. | Let a host preview a dimension while a numeric field is being edited and define when the model change becomes final. |
| [Shapr3D](https://support.shapr3d.com/hc/en-us/articles/7873882619548-Adaptive-user-interface) | Selecting a face, sketch profile or body yields a different set of suggested tools. | Recompute available actions from selection type. Preserve a stable action label and keyboard access as toolbar contents change. |
| [Spline](https://docs.spline.design/basics/understanding-splines-ui) | Its property panel displays scene settings for an empty selection and object properties when an object is selected. | Have the inspector bind field values to the active object. Define where focus moves if a selection change removes the focused field. |
| [Rive](https://rive.app/docs/editor/data-binding/property-types) | View model properties have explicit types, including Boolean, Enum and Trigger for one-shot events. | Use a ToggleButton for a persistent two-state action, a Select for a fixed choice and a Button for a one-shot event. Let the host map each to its domain type. |
| [SideFX Houdini](https://www.sidefx.com/docs/houdini/basics/panes.html) | Unpinned parameter editors follow selection. Pinning lets an editor continue inspecting a specific node. | Represent pinning with a named toggle. The inspector owner binds values to the pinned node ID even as the global selection changes. |

## Audio and live signal control

| Application | Documented interaction | GUI3 design decision |
| --- | --- | --- |
| [Bitwig Studio](https://www.bitwig.com/userguide/latest/the_unified_modulation_system/) | Routing mode visually distinguishes assigned modulation destinations from eligible ones. A parameter's editable base value and relative modulation amount can differ. | In a live inspector, label the setpoint and measured value separately and expose a text or icon cue for a mapped parameter. The host supplies the mapping. |
| [Ableton Live 12](https://www.ableton.com/en/live-manual/12/accessibility-and-keyboard-navigation/) | Device View exposes a track's device chain. Tab and Shift+Tab move through a selected device's controls. | Make compact inspector fields reachable in their reading order. A field handles editing keys locally so the surrounding workbench can own navigation. |
| [TouchDesigner](https://docs.derivative.ca/Getting_started) | Enabling Viewer Active on a node allows interaction with its contents, including operating embedded panels. | Give an embedded control an explicit activation state. When it is active, consuming its input must leave the parent canvas selection intact. |

## Video editing and motion

| Application | Documented interaction | GUI3 design decision |
| --- | --- | --- |
| [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve/cut/) | The Cut viewer has a short strip for common adjustments alongside a more detailed clip inspector. | Bind quick controls and inspector fields to the same host-owned value and command. Keep names and units consistent across surfaces. |
| [OpenReel Video](https://github.com/Augani/openreel-video) | The editor exposes independent track visibility and lock controls alongside track ordering and undo/redo. | Expose visibility and edit lock through separately named toggles. An invisible track and a locked track must remain distinguishable to keyboard and assistive-technology users. |
| [OpenCut](https://opencut.app/changelog) | The editor's changelog records grouped undo for a drop that creates both a track and a clip, and preserving selection when a drag or resize ends. | Treat a continuous edit as one commit. The host groups its undo entry and keeps the edited target selected after pointer release. |
| [CapCut](https://www.capcut.com/help/keyframes-in-capcut-pc) | Keyframe actions appear for supported selected clips. A diamond beside a property adds its keyframe. | Tie an adjacent icon action to the field and selected object. Name it for the operation, for example “Add opacity keyframe”. Recompute availability after selection changes. |
| [Descript](https://help.descript.com/descript-tour/view-menu) | The View menu offers compact, default and large track heights plus timeline and storyboard views. | Keep density and view selection independent. Changing density preserves the current item, focus and edited value. |

## Telemetry, tracing, finance and EDA

| Application | Documented interaction | GUI3 design decision |
| --- | --- | --- |
| [Perfetto UI](https://perfetto.dev/docs/visualization/perfetto-ui) | Event selection opens its details. Track checkboxes change which tracks participate in an area selection. | Represent track membership with an explicit checked state distinct from keyboard focus and the active event. The trace host owns the selection set. |
| [Foxglove](https://docs.foxglove.dev/changelog/foxglove/v2.50.0) | With Message path as the plot X axis, hover previews a point's time across panels and click seeks playback to it. | Split transient preview from committed selection. Keyboard traversal can preview while explicit activation commits. The playback clock belongs to the host. |
| [Rerun](https://rerun.io/docs/viewer/ui/overview) | The timeline chooses the time coordinate for viewer panes, while the selection panel shows details and configuration for selected items. | Use controlled values for time and selection. A time tick refreshes the readout without moving focus or resetting the operator's draft. |
| [TradingView](https://www.tradingview.com/support/solutions/43000629992-how-to-sync-the-charts-of-my-layout/) | A multi-chart layout can synchronize symbol, crosshair, interval, time or date range. | Represent each synchronization dimension as an independently named toggle. The host applies a change to its selected group of views. |
| [Flux.ai](https://docs.flux.ai/reference/reference-inspector-schematic) | The schematic inspector changes scope with the selected object and shows project information when the canvas selection is empty. | Display the active scope beside editable fields. On a scope change, resolve pending edits for the previous target before binding the new one. |
| [Grafana](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/panel-inspector/) | A panel's resizable inspect drawer exposes underlying data, queries and diagnostics. | Use a named Inspect action that passes the panel identity to the host. N07 owns the drawer footprint and pane layout. |
| [Palantir Foundry](https://www.palantir.com/docs/foundry/workshop/widgets-object-table) | Workshop Object Table supports single and multiple selection, selection events and inline cell editing. | Keep the edit target independent of the selected set. A bulk-action control gets its applicable count and enabled state from the table host. |

## Knowledge, spatial and command tools

| Application | Documented interaction | GUI3 design decision |
| --- | --- | --- |
| [Obsidian](https://obsidian.md/help/plugins/canvas) | Canvas selection controls change an edge’s direction or label. Follow connection moves the viewport to the opposite card. | Give an edge action an accessible verb and destination. Let the host resolve the selected edge and perform navigation. |
| [Giraffe](https://help.giraffe.build/en/articles/12282251-urban) | The Urban panel can group current metrics by usage, building or group. It recalculates values as geometry changes. | Keep the grouping selector controlled by the host. Updating a readout must preserve the selector’s focus and selected option. |
| [Autodesk Forma](https://app.learn-one.autodesk.com/learn/ondemand/curated/forma-quick-start-guide/5SmnIXPsjcQylpi88dOoqJ) | Selecting a previous wind analysis updates both panel and canvas. Inspecting a point reveals comfort and direction information. | Bind the picker to a stable result ID shared by the host. Provide point details through a focusable inspection target as well as pointer inspection. |
| [n8n](https://docs.n8n.io/data/data-pinning/) | During workflow development the output view labels pinned data and offers an unpin action so subsequent executions can fetch fresh data. | Accompany a pinned control with persistent status text and an explicit unpin action. The host owns the stored snapshot. |
| [Langflow](https://docs.langflow.org/concepts-components) | The node shows common parameters. Selecting it opens an inspector that also shows its advanced parameters. | Use one field ID and value for inline and inspector presentations. Give simultaneous instances unique DOM label IDs. |
| [ComfyUI](https://docs.comfy.org/interface/features/subgraph) | The subgraph parameter panel can reorder widgets and change their visibility without entering the subgraph. | Bind values to stable parameter keys so moving or hiding a field preserves the host value. The parent determines display order. |
| [Figma](https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables) | A variable collection can use its default mode or a mode explicitly selected on an object or page. | Resolve semantic tokens within the host scope. Exercise a nested preview in another palette, then remove the override and verify inheritance. |
| [Penpot](https://help.penpot.app/user-guide/design-systems/design-tokens/) | Theme groups combine active sets across dimensions such as density and color. Later active sets take precedence for matching names. | Keep geometry and color as independent theme dimensions. Test the same control at each supported density in each supported theme. |
| [Framer](https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints) | Smaller breakpoints inherit the primary layout and can override individual properties such as direction, spacing and visibility. | Let the parent adjust layout to pane width. Preserve the control’s value, label, semantic role and keyboard behavior when it moves. |
| [Linear](https://linear.app/docs/creating-issues) | Selected issues share actions across the command menu, contextual menu and bulk-action toolbar. Highlight and selection are distinct. | Invoke the same host action for toolbar and command entries. Read selection when invoked and keep keyboard focus distinct from committed selection. |
| [Raycast](https://developers.raycast.com/api-reference/user-interface/action-panel) | Action panels list contextual commands in sections. List items and forms use different default shortcuts for their primary action. | Let the host assign and format the contextual shortcut. Display it consistently on the button and in the palette while preserving native form submission. |

## Applying the references

For a signal picker, combine Zed’s reversible exploration with Foxglove’s preview/seek distinction. For a pinned signal inspector, use Houdini’s stable inspection target and Grafana’s explicit inspection command. For a dense property editor, use Ableton’s keyboard order, Bitwig’s separate base and modulated values and Blender’s precise numeric entry. The [control standard](control-standard.md) assigns each behavior to the primitive, N07 layout or feature controller.

**OpenCut scope.** The cited OpenCut changelog documents editor behavior. Its main repository identifies an editor API and MCP server as planned parts of its Rust rewrite. The OpenReel row links to a separate editor. For N06, use the documented interactions as the reference. [OpenCut repository status](https://github.com/OpenCut-app/OpenCut/blob/main/README.md)
