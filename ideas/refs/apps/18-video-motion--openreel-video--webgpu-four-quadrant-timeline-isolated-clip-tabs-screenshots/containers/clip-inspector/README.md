# OpenReel Video · Clip inspector

**Card** `openreel-video/clip-inspector` · Wave 2 · [Card Issue #84](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/84) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | OpenReel Video, `Augani/openreel-video` at [`b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f`](https://github.com/Augani/openreel-video/tree/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f) (`openreel` and `@openreel/web` version `0.1.2`), web editor in `apps/web` |
| Upstream name | `InspectorPanel` and its memoized `InspectorPanelBody` in `apps/web/src/components/editor/InspectorPanel.tsx`, marked `data-tour="inspector"`. The multi-selection body is `MultiClipInspector`. |
| Parent container | The editor workspace's inspector area. The panel fills its host's height and keeps its own scroll area. Where the workspace places it was not traced. |
| Child content | One of six bodies, chosen from the current selection: an Essential Graphics inspector for a selected graphic instance; for **one clip**, a tab strip labeled "Inspector sections", a clip header (name, duration, type, track badge, thumbnail, time and source ranges, Reset) and a tab panel; for **several clips**, `MultiClipInspector`; a transition inspector; a subtitle inspector; or an empty state. |
| Aliases | Inspector. Tab IDs `transform`, `style`, `color`, `effects`, `audio`, `speed`, `animate`, `ai`, presented with labels such as Video, Image, Text, Shape, Audio, Speed, Color, Animation, Effects and AI. Navigation requests from `useInspectorNavigationStore` name a section ID. |
| Nearest excluded surfaces | The timeline that owns the selection. The implementation of each tab and effect (`TransformTab`, `ColorTab`, `EffectsTab` and the others). The batch section components hosted by `MultiClipInspector` (Essential Sound, Audio channels, Batch Text). |

`InspectorPanel` reads the selection from the UI store but holds the previous value while a clip is being dragged. It passes the selection through `useDeferredValue`, so the timeline paints a new selection before the inspector tree re-renders. [`InspectorPanel` L1161-L1180](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L1161-L1180) · [Selected clip IDs L147-L158](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L147-L158) · [Single-clip guard L218-L226](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L218-L226)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Select one clip on the timeline | The body shows the tab strip and clip header. The tabs offered depend on the clip type: for example, Video, Audio, Speed, Color and AI for video, or Text, Animation and Transform for text. A new clip, clip type or project resets the tab to the first offered one. | The selected tab is the visible tab. It is scrolled into view in the strip, and the strip fades at a clipped edge. The content region is a `tabpanel` (`tabIndex = 0`) labeled by the selected tab. | [Tab table L20-L58](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/inspector/clip-tabs.config.ts#L20-L58) · [Tab state L833-L852](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L833-L852) · [Strip, header and panel L938-L985](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L938-L985) · [`WorkspaceTabs` and `workspaceTabPanel` L5-L80](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/WorkspacePrimitives.tsx#L5-L80) |
| Switch tabs | The newly chosen tab panel mounts on its first visit and stays mounted but `hidden` while the same clip stays selected, so its open sections and drafts survive a switch. Video and image clips show their effects and animation inside the first tab. | Selection is unchanged. | [Mount on first visit L853-L862](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L853-L862) · [Tab stack L1006-L1133](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L1006-L1133) |
| Another part of the app asks to show a section | A navigation request for the selected clip maps its section ID to the owning tab for that clip type and selects it. Sections that do not apply to the clip type map to no tab. | Selection is unchanged. | [Navigation request L845-L850](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L845-L850) · [`getInspectorTabForSection` L60-L74](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/inspector/clip-tabs.config.ts#L60-L74) |
| Select two or more clips | The tab strip and clip header disappear, because no single selected clip exists. `MultiClipInspector` shows "N clips selected", Essential Sound and Audio channels when audio clips are included, and Batch Transform (align, and distribute with three or more visual layers), Batch Text and Batch Effects when they apply. A Selection Actions section offers Reset transforms, Copy, Duplicate and Delete. Batch changes run as named history groups. | The timeline selection drives the body. Delete removes the selected clips. | [Multi or single switch L1006-L1031](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L1006-L1031) · [`MultiClipInspector` sections L436-L640](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/inspector/MultiClipInspector.tsx#L436-L640) · [Delete as a history group L374-L381](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/inspector/MultiClipInspector.tsx#L374-L381) |
| Select a graphic, a transition or a subtitle, or nothing | A selected Essential Graphics instance replaces the whole body with only the controls its author exposed. Otherwise a transition shows a "Transition" heading and its inspector, a subtitle shows the subtitle inspector, and no selection shows the empty state. | Removing a transition from its inspector clears the selection. | [Graphic instance L921-L936](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L921-L936) · [Transition, subtitle and empty L1134-L1154](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L1134-L1154) |

## Evidence

`InspectorPanelBody` render, `apps/web/src/components/editor/InspectorPanel.tsx`, lines 1006–1031 at `b8f00fd`:

```tsx
{selectedClipIds.length > 1 ? (
  <MultiClipInspector clipIds={selectedClipIds} />
) : selectedClip ? (
  <InspectorTabErrorBoundary key={`${project.id}:${clipId}`}>
    <div className="workspace-inspector-tab-stack" data-clip-type={clipType}>
      {tabIds.includes("transform") && (
        <div
          className="workspace-inspector-transform-group"
          hidden={!(visibleInspectorTab === "transform")}
        >
          {tabMounted("transform") && (
            <TransformTab
              clipId={clipId}
              clipType={clipType}
              selectedClip={selectedClip}
              showTransformControls={showTransformControls}
              showVideoControls={showVideoControls}
              transform={transform}
              canvasWidth={project.settings.width}
              canvasHeight={project.settings.height}
              handleTransformChange={handleTransformChange}
              afterPrimary={effectsControls}
            />
          )}
        </div>
      )}
```

Source excerpt (outer indentation removed). Copyright (c) 2024-2026 Augustus Otu and Contributors, MIT License. [Excerpt](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/apps/web/src/components/editor/InspectorPanel.tsx#L1006-L1031) · [License](https://github.com/Augani/openreel-video/blob/b8f00fd2f1aa3b40baaf5730eb34ca7ca1cd396f/LICENSE)

The selection count chooses the body. With one clip, each applicable tab is a `hidden` wrapper whose content mounts lazily. The error boundary is keyed by project and clip, so a different clip starts a fresh tab stack.

**Evidence limits.** This card is source inspection of one pinned revision. No OpenReel build was run, so no rendered inspector, tab overflow, focus movement or screenshot was recorded. The tab strip's keyboard behavior comes from the `@openreel/ui` `Tabs` components, which were not read. Where the workspace places the inspector, and whether it can be resized or detached, was not traced. The individual tabs, effects and batch sections were read only as far as this file and `MultiClipInspector` host them. A runtime follow-up should select a video clip and a text clip and compare their tabs, switch tabs and return to confirm that a section's state survives, shift-select three clips and use Distribute, select a transition, and capture each state under the master catalog naming convention.

## Interpretation

**GUI3 takeaway.** An inspector can switch on selection cardinality: one item gets type-specific tabs that mount on first visit and keep their state, and several items get a single batch view with grouped actions. Both are fed a deferred, drag-stable selection so the timeline stays responsive.

**Candidate family.** Selection-driven inspector with per-type tabs and a multi-selection batch body. Peers: `grafana/explore-query-inspector`, the other prerequisite of `comparison/selection-inspectors` (#88), and the GridCraft task pane's Format Chart task (`gridcraft/task-pane`).

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#84](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/84) |
| Canonical path | `ideas/refs/apps/18-video-motion--openreel-video--webgpu-four-quadrant-timeline-isolated-clip-tabs-screenshots/containers/clip-inspector/README.md` |
| Claim | Slot 02 · session `22763bf3dc5d4606bc56126e27c9dd13` · [queue commit `fb01437`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/fb0143754cdc3d365e67cb520d971820e63b6b30) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0024/outputs/02.md). |
| Curator receipt | Pending Slot 03 review. |
