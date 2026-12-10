# Bruno · Request and response split

**Card** `bruno/request-response-split` · Wave 2 · [Card Issue #78](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/78) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Bruno, `usebruno/bruno` at [`47894ec108c9c102670f611e5df847cddc3ce9eb`](https://github.com/usebruno/bruno/tree/47894ec108c9c102670f611e5df847cddc3ce9eb) (`packages/bruno-electron` and `packages/bruno-app` version `2.0.0`) |
| Upstream name | `RequestTabPanel` in `packages/bruno-app/src/components/RequestTabPanel/index.js`: the `section.main` split holding `.request-pane`, `.dragbar-wrapper` and `.response-pane`, with `CollapsedPanelIndicator` standing in for a collapsed side. |
| Parent container | The active request tab. Above the split sits the URL bar (`QueryUrl`, `GrpcQueryUrl` or `WsQueryUrl`). The panel is keyed per tab, and each tab keeps its own sizes and collapse flags in the Redux tabs slice. |
| Child content | A protocol-specific request editor on the first side (HTTP, GraphQL, gRPC or WebSocket) and a matching response viewer on the second. A GraphQL tab can also show the documentation explorer in the same panel. |
| Aliases | Request pane and response pane. Preference `layout.responsePaneOrientation`: `vertical` stacks request above response, and any other value places them side by side. Tab fields `requestPaneWidth`, `requestPaneHeight`, `requestPaneCollapsed`, `responsePaneCollapsed`. Classes `vertical-layout`, `request-collapsed`, `response-collapsed`, `dragging`. |
| Nearest excluded surfaces | The protocol editors and response viewers themselves (body, headers, timeline and so on), the URL bar, the GraphQL documentation explorer, file mode (`FileEditor`, no split) and app-preview tabs. The collection sidebar and the docked AI or Variables sidebar act on this split but are outside it. |

Side by side, the request side keeps at least 350 px and the response side at least 490 px. Stacked, each keeps at least 150 px. The 12 px drag bar draws a 1 px line that changes color on hover. [Constants L55-L62](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L55-L62) · [Orientation L84](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L84) · [Split render L699-L747](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L699-L747) · [Drag bar styles L39-L101](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/StyledWrapper.js#L39-L101) · [Per-tab sizes and defaults](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/hooks/useTabPaneBoundaries/index.js#L12-L71)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Drag the bar | Both panes visible → resized. A full-window overlay with a `col-resize` or `row-resize` cursor blocks text selection during the drag. The request side is clamped between its minimum and the container size less the response minimum, and the size is stored on the tab. | Mouse down calls `preventDefault`, which normally leaves focus where it was. | [Drag handlers L179-L261](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L179-L261) · [Overlay L758-L768](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L758-L768) |
| Drag to within 80 px of an edge | The pane on that side collapses to an indicator, and the drag bar is removed. Collapsing one pane always expands the other, so at most one side is collapsed. Collapsing the request side saves its width and height. Dragging back expands only beyond 100 px from that edge. | Not moved. | [Edge thresholds L190-L236](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L190-L236) · [Collapse and expand reducers L526-L561](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/providers/ReduxStore/slices/tabs.js#L526-L561) |
| Click, press Enter or Space on, or drag a collapsed indicator | The indicator is a `role="button"` with `tabIndex=0`, labeled "Expand Request pane" or "Expand Response pane". A click or key expands the pane. The request side gets its saved size back. When stacked, the response side is given at least 300 px by shrinking the request side. Moving the pointer more than half the pane's minimum size first expands the pane at the pointer and then continues as a drag. | The indicator is focusable from the keyboard. Expanding removes it, and where focus then goes was not traced. | [`CollapsedPanelIndicator` L5-L78](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/CollapsedPanelIndicator/index.js#L5-L78) · [Indicator handlers L280-L305](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L280-L305) · [`clampRequestHeightForResponse`](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/paneSize.js#L5-L14) |
| Double-click the bar | Both panes expand. The stacked request height resets to 380 px, and the side-by-side width to the window width less the visible collection sidebar, divided by 2.2. | Not moved. | [`handleDragbarMouseDown` L252-L261](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L252-L261) · [`reset` L57-L69](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/hooks/useTabPaneBoundaries/index.js#L57-L69) |
| Dock the AI or Variables sidebar, open the console, or narrow the window | Side by side, docking a right sidebar collapses the response pane for that tab and restores it when the sidebar closes, unless the user expanded it meanwhile. A shrinking container clamps the request width, never below 350 px. Stacked, opening the console caps the request height at 200 px and restores it when the console closes. | Not moved. | [Shrink clamp L317-L367](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L317-L367) · [Right sidebar collapse L369-L381](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L369-L381) · [Console cap L383-L404](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L383-L404) |

## Evidence

`RequestTabPanel` render, `packages/bruno-app/src/components/RequestTabPanel/index.js`, lines 725–746 at `47894ec`:

```jsx
{!requestPaneCollapsed && !responsePaneCollapsed && (
  <div
    className="dragbar-wrapper"
    onMouseDown={handleDragbarMouseDown}
  >
    <div className="dragbar-handle" />
  </div>
)}

{responsePaneCollapsed ? (
  <CollapsedPanelIndicator
    panelType="response"
    isVertical={isVerticalLayout}
    onExpand={handleResponseIndicatorClickExpand}
    onDragStart={handleResponseIndicatorDragStart}
    dragThresholdPx={isVerticalLayout ? MIN_BOTTOM_PANE_HEIGHT / 2 : MIN_RIGHT_PANE_WIDTH / 2}
  />
) : (
  <section className="response-pane flex-grow overflow-x-auto" data-testid="response-pane" style={requestPaneCollapsed ? { flex: 1 } : undefined}>
    {renderResponsePane()}
  </section>
)}
```

Source excerpt (outer indentation removed). Copyright (c) 2022 Anoop M D, Anusree P S and Contributors, MIT License. [Excerpt](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/packages/bruno-app/src/components/RequestTabPanel/index.js#L725-L746) · [License](https://github.com/usebruno/bruno/blob/47894ec108c9c102670f611e5df847cddc3ce9eb/license.md)

The drag bar exists only while both panes are open. A collapsed side becomes a labeled, focusable indicator, and the open side takes the remaining space. The request side mirrors this with its own indicator.

**Evidence limits.** This card is source inspection of one pinned revision. No Bruno build was run, so no rendered sizes, indicator appearance, focus target after expanding or screenshot were recorded. The orientation preference's default value and its settings UI were not traced. Reducers outside the collapse and size actions, such as tab close and persistence across restarts, were not read. A runtime follow-up should drag the bar into each edge in both orientations, confirm the 80 px collapse and 100 px expand hysteresis, expand each indicator by click, by Enter and by drag, double-click the bar to reset, dock the Variables sidebar side by side, and capture both orientations under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A two-pane request and response split can let either side collapse into a labeled, keyboard-focusable indicator by dragging into an edge. It allows only one side collapsed at a time, keeps sizes per tab, and lets the indicator either expand the pane on click or start a resize on drag.

**Candidate family.** Resizable two-pane master and result split with edge collapse and an expand indicator. Peers: Code-OSS panel and side bar sashes that snap closed (`code-oss/panel`). Query and result splits in other API and data tools are candidates to compare.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#78](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/78) |
| Canonical path | `ideas/refs/apps/06-workbench--bruno--git-native-api-request-tabs-bru-inspector-screenshots/containers/request-response-split/README.md` |
| Claim | Slot 02 · session `beb44f4d78eb47e683fd51ceca52bd48` · [queue commit `d5541df`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/d5541dfe8276abc88d0aeff78627b43118c2af13) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
