# Two-level Activity Bar

## N07 Containers 0.1.0-alpha.5 · Iteration 0008 · Dev design contract

Use the outer rail to choose a workbench activity. Use the horizontal row at the top of the sidebar to switch views within that activity. The editor stays in place. [Iteration plan](../../../control/iterations/gui3-execution-plan-iteration-0008-n07-containers-add-a-horizontal-activity-switcher.md)   [Candidate files](.)

# What the two controls own

Primary activity — the workbench. Show a single vertical rail on the outer edge. Selecting an activity chooses the group that owns the sidebar. A group supplies a stable ID, accessible name, glyph and ordered collection of child views.  
Secondary view — the selected activity. A horizontal strip spans that activity’s sidebar. Its buttons switch the content immediately below it. Switching a child keeps the same primary activity and editor. Returning to an activity restores its last valid child and its own pinned set.  
Editor — the host. The sidebar and editor are siblings in the layout. The parent owns their allocation. A child view owns its domain-specific content, selection and drafts. A host that needs to retain an unmounted view’s domain state stores it by stable ID.

# Reading the reference

The supplied photograph shows a horizontal icon strip, a selected tile and a chevron. Its open chooser shows view labels, keyboard hints and separate pin controls. Explorer, Search, Source Control and Extensions are visible. The photograph provides the second-level interaction reference. The requested outer rail supplies the first level.  
VS Code normally uses the outer Activity Bar to switch workbench view containers. Its top/bottom option moves that bar. GUI3’s proposed composition keeps both levels visible and scopes the horizontal row to the active parent. [VS Code layout options](https://code.visualstudio.com/docs/configure/custom-layout#_activity-bar-position)   [Activity Bar guidance](https://code.visualstudio.com/api/ux-guidelines/activity-bar)

# Geometry and host placement

At 100% zoom the regular primary rail is 48 CSS px wide with 48 px activity items and 24 px glyphs. Explicit compact chrome uses a 36 px rail, 28 px item height and 16 px glyphs. Draw a leading marker for the active primary item. Keep these choices independent of content density.  
Use a 35 px sidebar header for the horizontal level, with 28 px controls and 16 px glyphs. Pinning determines eligible shortcuts. Available sidebar width determines which fit. Reserve a reachable chooser button. In a narrow sidebar a developer can still reach every registered child by name.  
In a standalone workbench preview, N07 may render both levels. Inside an existing Code‑OSS primary view container, the host supplies the active parent. Mount the nested row and panel inside that container and let the native host own the outer rail, editor, application commands, account and settings actions. [N01 geometry contract](../../../latest-standard/gui3-standards/workbench.json)   [N03 tokens](../../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/n03.-gui3-tokens-sota-high-quality-performance-ponytail-spec.md)

# Interaction contract

Select a parent. The horizontal strip and body change together. The previously selected parent remembers its last valid view. Isolate preferences by parent even when two activities use the same child ID.  
Select a child. A click or keyboard activation changes the body. Show the active state visually and expose it programmatically. Moving keyboard focus through the row is a separate action. The active child remains discoverable if it is unpinned or hidden by overflow.  
Open the chevron. Present all available child views for this parent with readable labels, supplied shortcut hints and separate pin controls. Choosing a view selects it. Toggling a pin changes shortcut visibility without activating the row. Shortcuts in this container describe commands registered by the host.  
Overflow and unpinned views. Keep the pins in the registry’s order. Include the active child even after it is unpinned. If it falls beyond the last visible shortcut, give it that slot. If no shortcut fits, the chooser still lists all children. Arrow Up/Down and Home/End in the chooser keep focus in the same select or pin column.  
Reallocate the pane or switch theme. Preserve the active parent, active child and pins across layout or theme changes. Reconcile removed entries by stable IDs. An empty group or a removed child must leave a valid and understandable panel state.  
Keyboard operation. Label both toolbars and indicate each active choice with aria-pressed. Up/Down move focus in the primary rail. Left/Right move focus in the horizontal row. Enter or Space activates a focused button. Give the chooser an accessible name, keep its pin and select actions independently reachable, and restore focus to the invoking chevron on Escape. Use the trigger’s owner document for overlay and focus handling. [WAI-ARIA toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)

# React ownership

NestedActivityBar receives the activity/view registry, renderPanel and a host-owned editor slot. Application code supplies stable IDs, human-readable names and glyphs. Use a controlled state with onStateChange if the host owns session or profile persistence. Standalone callers can initialize defaultState from their saved preferences.  
State separates activeGroupId, activeViewByGroup and pinnedViewIdsByGroup. Only application code persists preferences to a user profile or local storage. The component exposes the same state interface in standalone and host-supplied rail modes. The developer kit contains the typed example and public exports.  
Use primaryRail="host" for a native parent and supply its activeGroupId through controlled state. Removing the active child selects the first remaining registered child. An empty group supplies undefined to renderPanel so the host can render a useful empty state.

# Baseline and acceptance

Alpha.5 is a Dev candidate for this interaction. The selected standalone baseline is [Containers alpha.4](../0.1.0-alpha.4). The shared Charts, Tree, Table and Forms workbench uses the alpha.3 compatibility tarball. The [Latest Standard index](../../../latest-standard/00.-gui3-latest-standard-release-index.md) owns consumer selections.  
Independent QA should exercise the downloaded Atlas and a clean consumer of the actual tarball. Check parent → child → editor continuity, independent pins, focus on dismissal, a 320 px sidebar and narrower overflow, all four standalone color profiles, and any native host limitations. The separately filed evidence identifies what ran. [N07 implementation plan](../../../latest-standard/gui3-plans-specs/gui3-containers/N07-containers-implementation-plan.md)
