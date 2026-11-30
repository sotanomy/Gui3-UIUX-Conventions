export type LayerId = "frame" | "grid" | "transition";

export interface CanvasLayer {
  id: LayerId;
  name: string;
  icon: string;
  kind: string;
  properties: [string, string][];
  reference: { title: string; node: string; state: string };
}

export const layers: CanvasLayer[] = [
  {
    id: "frame", name: "Responsive frame", icon: "layout", kind: "Artboard",
    properties: [["Size", "178 × 142"], ["Width", "Fill parent"], ["Inset", "12 px"]],
    reference: { title: "Framer breakpoints", node: "framer.breakpoint-canvas", state: "override" },
  },
  {
    id: "grid", name: "Tile grid", icon: "layout-panel", kind: "Layout container",
    properties: [["Columns", "2 equal"], ["Rows", "2 equal"], ["Gap", "5 px"]],
    reference: { title: "Penpot grid tracks", node: "penpot.grid-layout", state: "tracks" },
  },
  {
    id: "transition", name: "Hover transition", icon: "git-compare", kind: "State transition",
    properties: [["From", "Idle"], ["Trigger", "Pointer enter"], ["To", "Hover"]],
    reference: { title: "Rive transitions", node: "rive.state-machine-graph", state: "transition" },
  },
];

export interface Camera { x: number; y: number; scale: number; }
export interface Size { w: number; h: number; }
export const scene = { w: 446, h: 210 };
export function fitScene(viewport: Size): Camera {
  const scale = Math.max(0.15, Math.min((viewport.w - 18) / scene.w, (viewport.h - 18) / scene.h, 1.65));
  return { x: (viewport.w - scene.w * scale) / 2, y: (viewport.h - scene.h * scale) / 2, scale };
}
export function zoomAt(camera: Camera, point: {x: number; y: number}, multiplier: number): Camera {
  const scale = Math.min(4, Math.max(0.15, camera.scale * multiplier));
  const ratio = scale / camera.scale;
  return {x: point.x - (point.x - camera.x) * ratio, y: point.y - (point.y - camera.y) * ratio, scale};
}
