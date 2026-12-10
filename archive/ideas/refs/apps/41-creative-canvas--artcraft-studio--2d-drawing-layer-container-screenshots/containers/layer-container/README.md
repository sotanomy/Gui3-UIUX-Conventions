# ArtCraft Studio · 2D canvas drawing layer

**Card** `artcraft-studio/layer-container` · Wave 1 · [Card Issue #40](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/40) · Evidence type: source inspection only.

## Identity and boundary

| Field | Value |
| --- | --- |
| App and revision | ArtCraft Studio (`storytold/artcraft`) at [`02f782f20aec5e375f199f0fc1030b95786d75a1`](https://github.com/storytold/artcraft/tree/02f782f20aec5e375f199f0fc1030b95786d75a1) (`frontend/package.json` version `0.0.0`, commit date 2026-12-02) |
| Upstream name | `<Layer id={DRAW_LAYER_ID} ref={leftPanelRef}>` (`DRAW_LAYER_ID = "draw-layer"`) in `PaintSurface` (`frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx`) |
| Parent container | The React-Konva `<Stage ref={stageRef}>` inside `PaintSurface`'s `<SplitPane>` viewport, mounted by `PageDraw` (`ModelPage.Canvas2D`). |
| Child content | Ordered `drawNodes: (Node \| LineNode)[]` rendered in array order (`index 0` bottom, last top)—interleaving freehand/eraser `Line` strokes, `Ellipse`, `Rect`, triangle `Line` and raster/3D-snapshot `Image` nodes—plus transient in-flight stroke (`currentLineKonvaRef`), marquee (`selectionRectRef`) and `shapePreview` overlays. |
| Aliases | 2D canvas drawing layer, `draw-layer`, `leftPanelRef`, `PageDraw` draw layer. |
| Nearest excluded surfaces | Sibling `<Layer>` hosts on the same `<Stage>`—the background/base-image layer (`BG_LAYER_ID = "bg-layer"`), the inpainting mask overlay (`INPAINT_LAYER_ID = "invis-mask-layer"`), the brush cursor layer (`cursorLayerRef`) and the unclipped `<Transformer>` handle layer (`zIndex={1000}`)—plus `Model3DOverlay` and the 3D Scene Outliner. |

`PaintSurface` receives `drawNodes` and `selectedNodeIds` from `PageDraw` (backed by Zustand `useSceneStore` in `SceneState.ts`) so pointer-move stroke updates mutate the Konva `Line` and call `layer.batchDraw()` without re-rendering React on every sample. [`PaintSurface` props & store slice L60-L126](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L60-L126) · [`Stage` & sibling layers L1683-L1905](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L1683-L1905) · [`SceneState.drawNodes` L105-L118](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/stores/SceneState.ts#L105-L118)

## Behavior

All rows below were read from source. None was exercised in a running build.

| User action | Before → after | Focus and selection | Source |
| --- | --- | --- | --- |
| Change canvas aspect ratio (`2:3`, `3:2`, `1:1`, `none`) | `clipFunc` clips `DRAW_LAYER_ID` to `(0, 0, width, height)` from `getAspectRatioDimensions()` at `pixelRatio={1}` without altering stored node coordinates. | Selection `<Transformer>` handles live in a separate unclipped `<Layer zIndex={1000}>`, remaining visible and interactive when a selected node extends beyond the clip rect. | [`AspectRatioType` L36-L41, L309-L311](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/stores/SceneState.ts#L36-L41) · [`DRAW_LAYER_ID` & `<Transformer>` layer L1762-L1775, L1876-L1905](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L1762-L1775) |
| Draw or erase inside canvas bounds | Pointer down in `"draw"` or `"eraser"` mode starts a non-inpaint `<Line>` in `DRAW_LAYER_ID` (`"source-over"` for brush, `"destination-out"` for eraser so erasing cuts only `draw-layer` pixels while sparing `BG_LAYER_ID` below); mouse up flushes strokes with ≥ 4 coordinates (`≥ 2` points) to `drawNodes`. | Node dragging and hit-selection are suppressed while drawing/erasing (`draggableIfToolsNotActive`); DOM focus is not managed by Konva nodes. | [`flushCurrentLineToStore` & `handleStageMouseDown` L260-L380](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L260-L380) · [In-flight `<Line>` L1777-L1799](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L1777-L1799) |
| Select, multi-select, drag or lock nodes | In `"select"` mode, unlocked shapes and strokes drag in `DRAW_LAYER_ID` (moving all `selectedNodeIds` together when multi-selected). `toggleLock` flips `node.locked`. | Left-click selects a node (`Ctrl`/`Cmd` toggles multi-select; clicking an already multi-selected node preserves the group for drag); clicking empty `<Stage>` clears selection (`selectNode(null)`). Locked nodes ignore left-click drag but select on right-click (`button === 2`). | [`handleNodeMouseDown` & drag handlers L1038-L1208](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L1038-L1208) · [`toggleLock` L1344-L1350](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/stores/SceneState.ts#L1344-L1350) |
| Reorder z-stack (`bringToFront`, `sendToBack`, `bringForward`, `sendBackward`) | Reorders `drawNodes` in `O(n)` and snapshots undo history (`saveState()`), keeping shapes and brush/eraser strokes interleaved in a single composited order. | Preserves `selectedNodeIds` across array reordering. | [Layer z-order actions L1232-L1291](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/stores/SceneState.ts#L1232-L1291) |
| Pan or wheel/pinch zoom | Wheel or two-finger pinch scales `<Stage>` within `[0.1, 10]` around the pointer; middle/right drag or dragging outside `isWithinLeftPanel` pans `stage.position`, transforming `DRAW_LAYER_ID` and its `clipFunc` together. | Preserves `selectedNodeIds`; counter-scales `cursorLayerRef` so brush cursors keep screen-space alignment. | [Outside-canvas & middle-click pan L332-L351, L555-L573](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L332-L351) · [Wheel zoom L805-L837](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L805-L837) |

## Evidence

`PaintSurface` clipped drawing `<Layer>`, `frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx`, lines 1762–1775 at `02f782f`:

```tsx
<Layer
  id={DRAW_LAYER_ID}
  ref={leftPanelRef}
  clipFunc={(ctx) => {
    ctx.rect(
      0,
      0,
      getAspectRatioDimensions().width,
      getAspectRatioDimensions().height,
    );
  }}
  pixelRatio={1}
>
  {drawNodes.map((node) => renderNode(node))}
```

Source excerpt (outer indentation removed) © 2026 ArtCraft Team and the ArtCraft contributors, licensed under MIT or Apache-2.0. [Excerpt](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/frontend/libs/components/pagedraw/src/lib/PaintSurface.tsx#L1762-L1775) · [Notice](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/NOTICE) · [MIT](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/LICENSE-MIT) · [Apache-2.0](https://github.com/storytold/artcraft/blob/02f782f20aec5e375f199f0fc1030b95786d75a1/LICENSE-APACHE)

**Evidence limits.** This card is source inspection of one pinned commit. No ArtCraft Studio desktop/web build was run, so no rendered canvas pixel buffer, `destination-out` compositing edge behavior, HiDPI scaling appearance (`pixelRatio={1}` vs device DPR) or screenshot was recorded. Keyboard shortcuts that trigger z-order or delete actions in surrounding `PageDraw` chrome were not traced here. A runtime follow-up should place overlapping shapes and brush/eraser strokes, switch aspect ratios to confirm non-destructive artboard clipping while `<Transformer>` handles protrude outside the clip rect, and capture a screenshot under the master catalog convention.

## Interpretation

**GUI3 takeaway.** Isolate user-authored canvas content in its own artboard-clipped `<Layer>` ordered by a flat scene array—so `"destination-out"` erasing spares the backdrop while unclipped selection handles and toggleable mask overlays live on dedicated sibling layers.

**Candidate family.** Artboard-clipped 2D scene-graph layer stack separating backdrop, ordered drawable content, auxiliary masks and unclipped manipulation handles within a pan/zoom stage. Distinct from UI panel docks (`photocraft/layers-history-dock`) and paginated document viewports (`wordcraft/page-canvas`).

## Return

| Field | Value |
| --- | --- |
| Card Issue | [#40](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/40) |
| Canonical path | `ideas/refs/apps/41-creative-canvas--artcraft-studio--2d-drawing-layer-container-screenshots/containers/layer-container/README.md` |
| Claim | Slot 02 · session `s02-artcraft-layer-b92a14` · [board commit `dcf5344`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/dcf53449f6369a8ae05e21613e140bc0ed5604e1) |
| Work PR and tested SHA | Recorded in the work PR and in [Slot 02 output](../../../../../../control/iterations/0023/outputs/02.md). |
| Curator receipt | Pending Slot 01 review. |
