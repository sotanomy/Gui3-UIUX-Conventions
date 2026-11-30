import { LayoutA } from "./layout-a";
import { LayoutB } from "./layout-b";
import { LayoutC } from "./layout-c";
import { LayoutD } from "./layout-d";
import { LayoutE } from "./layout-e";
import { LayoutF } from "./layout-f";
import type { SceneProps } from "./scene-types";
export const layouts: Record<string, React.ComponentType<SceneProps>> = {
  "spline-hana": LayoutA,
  "jitter": LayoutA,
  "graphite": LayoutA,
  "excalidraw": LayoutA,
  "heptabase": LayoutB,
  "obsidian": LayoutB,
  "linear": LayoutB,
  "blender": LayoutB,
  "plasticity": LayoutC,
  "bitwig-studio": LayoutC,
  "rive": LayoutC,
  "framer": LayoutC,
  "penpot": LayoutD,
  "motiff": LayoutD,
  "tldraw": LayoutD,
  "affine": LayoutE,
  "craft": LayoutE,
  "foxglove": LayoutE,
  "rerun": LayoutE,
  "zed": LayoutF,
  "open-design": LayoutF,
};
