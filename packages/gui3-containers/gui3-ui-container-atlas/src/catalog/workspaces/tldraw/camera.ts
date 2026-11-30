import type { ContainerNode } from "../../types";
import { base, part } from "./parts";

export const camera: ContainerNode = {
  id: "tldraw.camera", app: "tldraw", title: "Camera & zoom menu", group: "Canvas navigation", pattern: "canvas",
  description: "A viewport can frame all page content or only selected shapes. Compare the bounds each command uses.",
  purpose: "Recover the whole drawing or focus a particular object without changing its page coordinates.",
  states: [
    {id:"menu",label:"Zoom menu",trigger:"Open the zoom menu.",description:"The zoom controls expose fit-page and fit-selection commands beside the current scale.",acceptance:"Both scopes are legible while the selected object remains identifiable."},
    {id:"fit",label:"Fit all shapes",trigger:"Choose Zoom to fit.",description:"All three shapes share the visible field with a margin around their combined bounds.",acceptance:"The entire arrangement is in view."},
    {id:"selection",label:"Frame selection",trigger:"From 100%, choose Zoom to selection with one shape selected.",description:"At 100%, the command fits the selection bounds. From another scale it requests a 100% target centered on that selection.",acceptance:"The selected item occupies more of the viewport while the scale control stays fixed."}
  ],
  elements:[
    part("viewport","Drawing viewport","region","Clips the world-space shapes to the camera’s visible rectangle.","Center of the drawing surface.","Flexible viewport with a fixed UI overlay.","Change the camera transform to reframe content."),
    part("selected-shape","Selected shape","graphics-symbol","Supplies the local bounds for the selection command.","Within the world-space drawing.","Illustrated rectangular form with four corner handles.","Selecting a shape changes the fit target."),
    part("zoom-trigger","Zoom control","button","Displays the camera scale and opens zoom actions.","Fixed near the lower left of the viewport.","Compact single-line value in the navigation cluster.","Open the zoom menu."),
    part("zoom-commands","Zoom commands","menu","Offers scale increments and framing commands.","Above the zoom control.","A single column of labeled actions.","Choose a scope and update the visible area.")
  ],
  sources:[
    {title:"Default tldraw UI 5.6.2 · zoom actions",url:base+"tldraw/src/lib/ui/context/actions.tsx#L1577-L1598",note:"The two actions have separate availability checks and invoke distinct camera commands."},
    {title:"Editor.zoomToFit",url:base+"editor/src/lib/editor/Editor.ts#L3710-L3715",note:"Fit combines bounds of visible shapes on the current page."},
    {title:"Editor.zoomToSelection",url:base+"editor/src/lib/editor/Editor.ts#L3862-L3879",note:"The command branches on the current zoom and honors the camera lock."},
    {title:"Upstream command tests · zoomToSelection",url:base+"tldraw/src/test/commands/zoomToSelection.test.ts#L16-L29",note:"The tests inspect the 100% and non-100% entry cases. Reviewed as source."},
    {title:"Camera system",url:"https://tldraw.dev/sdk-features/camera",note:"The camera API distinguishes framing all content, a selection and explicit bounds."},
    {title:"DefaultZoomMenuContent · lines 5–13",url:base+"tldraw/src/lib/ui/components/ZoomMenu/DefaultZoomMenuContent.tsx#L5-L13",note:"DefaultZoomMenuContent composes zoom in and out, 100%, fit and selection actions. The zoom step items use noClose."}
  ],
  evidence:"documented", contract:{placement:"Overlay camera controls on the viewport edge.",sizing:"Size the viewport to the host and measure the requested content bounds.",overflow:"World geometry may extend beyond the viewport.",keyboard:"Default tldraw 5.6.2 uses Shift+1 for Zoom to fit and Shift+2 for Zoom to selection. Atlas targets accept focus and Enter to inspect.",accessibility:"Label the two fit scopes distinctly.",implementation:"Keep page-space geometry independent of camera position and scale."},
  tokens:["canvas.background","selection.outline","menu.surface"],related:["tldraw.shared-styles","framer.responsive-preview"]
};
