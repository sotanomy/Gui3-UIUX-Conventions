# Perfetto UI — Select a timeline event and inspect its details

Reference 22 for GUI3 MasterDetail. Documentation-only, revision 2, 30 November 2026. The earlier review identified Perfetto v59.1 (commit `1e9c61e`) as its release reference. The online guides describe the viewer and plugin API. The running viewer build, focus behavior and geometry are unmeasured. No trace was loaded and no PNG was captured for this revision. [Release](https://github.com/google/perfetto/releases/tag/v59.1) · [Review of r1](https://drive.google.com/file/d/1hCiSnz0B8xbBTGfMZQtUjlZgJ0L9rReX/view)

## Documented behavior

| Action | What the documentation establishes | Evidence limit |
|---|---|---|
| Open a trace | Choose an example under **New Trace** in the sidebar, or load a local trace file. | The included synthetic fixture is available for a future replay. |
| Select a slice | Click a track event to open its details in **Current Selection**. Period and comma step between adjacent slices on the same track. F fits the selection to the viewport. | The plugin API defaults to switching to this tab and leaves automatic scrolling to the event disabled. |
| Show or hide details | Q toggles the tab drawer. | Changes to time span, vertical scroll, selection, focus and narrow-width layout across a toggle are unverified. |
| Clear selection | Escape or a click on empty timeline space clears the track-event selection. | The guides leave the exact DOM focus destination unspecified. Focus return is unmeasured. |
| Find a command | Ctrl+Shift+P, Cmd+Shift+P on macOS, or typing `>` in the omnibox opens the command palette. | A future capture can record the actual command surface and focus. |

[Perfetto UI Guide, loading a trace, selections and drawer](https://perfetto.dev/docs/visualization/perfetto-ui) · [UI Plugins, Selection Options](https://perfetto.dev/docs/contributing/ui-plugins) · [Commands and Macros](https://perfetto.dev/docs/visualization/ui-automation)

The v57 blog describes a collapsible sidebar in its paragraph on the query-results grid. This observation is specific to that passage. The workbench navigation sidebar and narrow geometry are outside the evidence. [Perfetto v57, UI section](https://perfetto.dev/blog/perfetto-v57)

## Future capture

Use a shareable trace with an identifiable event. The included Chrome JSON fixture defines `FrameCommit#0` with `event_index: 0`. A reviewer can load it from disk and record the viewer build, browser, zoom level, palette and viewport. [External trace formats](https://perfetto.dev/docs/getting-started/other-formats)

| Catalog slot | Capture to collect |
|---|---|
| 01-full-workbench-shell.png | Capture the timeline, relevant track and pinned context at 1920 × 1080. |
| 02-command-palette-or-hud.png | Open the command palette and record the invoking control and resulting focus. |
| 03-high-density-inspector-or-rack.png | Select FrameCommit#0 and capture Current Selection with its identity and visible details. |
| 04-narrow-or-collapsed-drawer-state.png | At 320 CSS px, record the drawer open and closed. Measure focus, selection, scroll and time range before and after Q, then after Escape. |

## Proposed GUI3 acceptance test

**N12-MD-TAKEAWAY-001.** Compose N08 Tree or N10 Table with an N09 Inspector in an N07 pane or drawer. GUI3 should preserve the selected record when a reviewer leaves its details. [Patterns specification, PAT-REQ-001 and PAT-REQ-002](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit)

1. At 1280 CSS px in split view and 320 CSS px in drawer view, select numeric ID 0 by keyboard from a filtered, scrolled master. Record its exact trigger, selection, scroll offset and expansion. Exercise each of the four N03 palettes.
2. With an N09 field actively editing, the first Escape belongs to N09. It consumes the event and exits or cancels that edit according to the field contract. The inspector stays open and retains focus.
3. With no active field edit or child overlay, the next Escape returns focus to the invoking master control. In narrow view it dismisses the drawer. In split view the persistent detail pane stays visible. Test a direct drawer collapse separately.
4. Verify selected ID 0, the original master scroll offset, filter and expansion, zero horizontal page overflow at 320 CSS px and exact focused-element identity in the invoking window. Its document must have focus. Reopening details must show ID 0 again.
