# Grafana · Explore query inspector

**Card** `grafana/explore-query-inspector` · Wave 2 · [Card Issue #87](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/87) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | Grafana, `grafana/grafana` at [`42b201d154475377494f37f5e4f4acad0cde5d69`](https://github.com/grafana/grafana/tree/42b201d154475377494f37f5e4f4acad0cde5d69) (root `package.json` version `13.4.0-pre`), web frontend in `public/app` |
| Upstream name | `ExploreQueryInspector` in `public/app/features/explore/ExploreQueryInspector.tsx`, exported connected to the Explore store. It is hosted in `ExploreDrawer` and laid out by the `@grafana/ui` `TabbedContainer`. |
| Parent container | One Explore pane. `ExplorePaneContainer` keeps a `showQueryInspector` flag per pane and renders the inspector after the pane's `Explore` view, so in split view each pane has its own. The drawer is `position: absolute` at `bottom: 0`, full width, 400 px tall by default and resizable from its top edge up to `100vh`. |
| Child content | A `TabbedContainer`: a `tablist` with Stats, Query, JSON and Data, plus Error when the response has errors; a Close icon button with the tooltip "Close query inspector" at the right end of the tab bar; and a scroll area holding the active tab's content. The tab bodies are the shared inspector tabs `InspectStatsTab`, `QueryInspector`, `InspectJSONTab`, `InspectDataTab` and `InspectErrorTab`. |
| Aliases | Query inspector (the toolbar button's label and `aria-label`). Tab values `stats`, `query`, `json`, `data` and `error`. Interaction event `grafana_explore_query_inspector_opened`. |
| Nearest excluded surfaces | The page-level query history drawer, which reuses `ExploreDrawer` for `RichHistoryContainer` outside the panes. The dashboard panel inspector, which shares the `app/features/inspector` tabs through its own host. What each tab shows and does: stats, request and response, JSON views, data options and download, and error display. |

The inspector reads its pane's `queryResponse` from the store by pane ID, so it follows new results while it is open. Errors come from `queryResponse.errors`, or else from a single `queryResponse.error`. The Query tab derives its request ID from the pane ID, with the Mixed data source's prefix when the pane uses Mixed, and its refresh reruns this pane's queries. [Store mapping L123-L132](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L123-L132) · [Errors L41-L45](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L41-L45) · [Query tab L86-L99](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L86-L99) · [Pane container L35-L62](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExplorePaneContainer.tsx#L35-L62) · [Default height L319-L321](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/packages/grafana-data/src/themes/createComponents.ts#L319-L321)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Click Query inspector in a pane's query toolbar | The button toggles the pane's flag and shows the `active` variant while the inspector is open. The drawer mounts at the bottom and, when the user allows motion, slides up over 0.5 s. One interaction event is reported on mount. | Stats, the first tab, is selected. Where focus goes on open was not traced. | [Toggle L755-L757](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/Explore.tsx#L755-L757) · [Button L121-L129](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/SecondaryActions.tsx#L121-L129) · [Mount L53-L59](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExplorePaneContainer.tsx#L53-L59) · [`ExploreDrawer` L16-L75](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreDrawer.tsx#L16-L75) · [Event L49-L51](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L49-L51) |
| Choose a tab | Only the selected tab's content is rendered. Stats uses the request's time zone. Data starts with transforms off and field config on, and keeps option changes for as long as the inspector stays open. JSON offers Panel data and DataFrame JSON, starting on DataFrame JSON, because Explore passes no panel. | Each tab is a `button` with `role="tab"` and `aria-selected` inside a `role="tablist"`. No arrow-key handling was found in the tab components read. | [`TabbedContainer` L32-L67](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/packages/grafana-ui/src/components/TabbedContainer/TabbedContainer.tsx#L32-L67) · [Tab roles and button L81-L122](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/packages/grafana-ui/src/components/Tabs/Tab.tsx#L81-L122) · [`tablist` L27](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/packages/grafana-ui/src/components/Tabs/TabsBar.tsx#L27) · [Data options L37-L40](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L37-L40) · [Tab definitions L53-L84](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L53-L84) · [JSON sources L73-L82](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/inspector/InspectJSONTab.tsx#L73-L82) |
| Run a query that returns errors, then one that does not | An Error tab is appended after Data and is removed again when a response has no errors. The container keeps its selected value, so if Error was selected when it disappears, no tab matches and the content area is empty until another tab is chosen. This was inferred from source. | The selected value is not reset when the tab list changes. | [Tabs and Error tab L101-L110](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L101-L110) · [Selected value L33](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/packages/grafana-ui/src/components/TabbedContainer/TabbedContainer.tsx#L33) · [Active content L62-L64](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/packages/grafana-ui/src/components/TabbedContainer/TabbedContainer.tsx#L62-L64) |
| Click Close, or click Query inspector again | `onClose` clears the pane's flag and the inspector unmounts, so the selected tab and the Data options are dropped. The next open starts on Stats. The JSON tab also receives `onClose`, but calls it only after applying a panel model, which needs the panel and dashboard that Explore does not pass. | Where focus goes after closing was not traced. | [Close button L52-L60](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/packages/grafana-ui/src/components/TabbedContainer/TabbedContainer.tsx#L52-L60) · [`onClose` L56](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExplorePaneContainer.tsx#L56) · [JSON apply L90-L119](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/inspector/InspectJSONTab.tsx#L90-L119) |
| Drag the drawer's top edge | Only the top handle is enabled, so the drawer changes height and keeps the full width, up to `100vh`. The inspector passes no `onResize` or `initialHeight`, so the size is not stored and each open starts at the default height. | Not changed. | [`Resizable` L22-L44](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreDrawer.tsx#L22-L44) · [Query history drawer L125-L133](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExplorePage.tsx#L125-L133) |

## Evidence

`ExploreQueryInspector` tab list and render, `public/app/features/explore/ExploreQueryInspector.tsx`, lines 101–120 at `42b201d`:

```tsx
const tabs = [statsTab, queryTab, jsonTab, dataTab];
if (errors?.length) {
  const errorTab: TabConfig = {
    label: t('explore.explore-query-inspector.error-tab.label.error', 'Error'),
    value: 'error',
    icon: 'exclamation-triangle',
    content: <InspectErrorTab errors={errors} />,
  };
  tabs.push(errorTab);
}
return (
  <ExploreDrawer>
    <TabbedContainer
      tabs={tabs}
      onClose={onClose}
      closeIconTooltip="Close query inspector"
      testId={selectors.pages.Explore.QueryInspector.container}
    />
  </ExploreDrawer>
);
```

Source excerpt (outer indentation removed). Copyright 2014-2021 Grafana Labs, AGPL-3.0-only, the repository's default license; `packages/grafana-ui`, which provides `TabbedContainer`, is Apache-2.0. [Excerpt](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/public/app/features/explore/ExploreQueryInspector.tsx#L101-L120) · [License](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/LICENSE) · [Licensing L5-L15](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/LICENSING.md#L5-L15) · [Notice](https://github.com/grafana/grafana/blob/42b201d154475377494f37f5e4f4acad0cde5d69/NOTICE.md)

The inspector builds its tab list on every render from the current response and hands it, with the pane's close callback, to a generic tab container inside a bottom drawer. The drawer and the container know nothing about queries, and the inspector holds only the Data options.

**Evidence limits.** This card is source inspection of one pinned revision. No Grafana build was run, so no rendered drawer, animation, tab overflow, focus movement or screenshot was recorded. The bodies of the five inspector tabs were read only where this card relies on them. The ancestor the absolute drawer is positioned against, its overlap with the pane's content and the `ToolbarButton` focus behavior were not traced. The blank content after the Error tab disappears is inferred from source. A runtime follow-up should open Explore with a working and then a failing query, open the inspector, visit each tab, rerun until Error appears and disappears, resize the drawer, close and reopen it, split the view to confirm one inspector per pane, and capture each state under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** A per-view diagnostic inspector can be a bottom drawer whose tabs are computed from the current result, with a conditional tab appended only when it has something to show. When the tab set can change under the user, the host should fall back to a valid tab rather than keep a stale selection.

**Candidate family.** Result-driven tabbed inspector in a resizable bottom drawer, scoped to one view. Peers: `openreel-video/clip-inspector`, the other prerequisite of `comparison/selection-inspectors` (#88), and the Bruno request and response split (`bruno/request-response-split`), which are candidates to compare.

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#87](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/87) |
| Canonical path | `ideas/refs/apps/27-telemetry-eda--grafana--high-density-explore-query-inspector-time-series-logs-screenshots/containers/explore-query-inspector/README.md` |
| Claim | Slot 02 · session `8e41ec339ebb4d8ab854c9447814ecfb` · [queue commit `4086361`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/408636199d2e430da7ef5fb7cb8b5a4851c16613) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
