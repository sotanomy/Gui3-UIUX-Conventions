import { TabMenu, UnsavedPrompt } from "./DocumentSurfaces";
import { CanvasMenu, ControlTooltip, Submenu } from "./MenuSurfaces";
import { ColorPicker, ContourEditor, LayerStyle } from "./StyleDialogs";

const surfaces = {
  "photocraft.document-tab-context": TabMenu,
  "photocraft.unsaved-changes": UnsavedPrompt,
  "photocraft.canvas-context-menu": CanvasMenu,
  "photocraft.hover-submenu": Submenu,
  "photocraft.tooltip": ControlTooltip,
  "photocraft.layer-style": LayerStyle,
  "photocraft.layer-style-color-picker": ColorPicker,
  "photocraft.color-picker": ColorPicker,
  "photocraft.contour-editor": ContourEditor,
} as const;

export function photoSurface(nodeId: string) {
  return Object.hasOwn(surfaces, nodeId) ? surfaces[nodeId as keyof typeof surfaces] : undefined;
}
