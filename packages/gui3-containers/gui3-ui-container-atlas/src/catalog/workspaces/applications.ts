import type { Application } from "../types";

export type WorkspaceFamily = "Design canvas" | "Documents & boards" | "Telemetry" | "Editor & review" | "Creative workspaces";
interface WorkspaceApp extends Application { family: WorkspaceFamily; }

export const workspaceApplications: WorkspaceApp[] = [
  { id: "rive", name: "Rive", shortName: "Rive", family: "Design canvas", icon: "type-hierarchy", color: "#a45443", description: "Trace a selection from an artboard to its inspector, animation timeline and state machine.", source: "https://rive.app/docs/editor/state-machine/state-machine" },
  { id: "framer", name: "Framer", shortName: "Framer", family: "Design canvas", icon: "layout", color: "#536bd4", description: "Follow layout inheritance, breakpoint overrides and content reflow.", source: "https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints" },
  { id: "penpot", name: "Penpot", shortName: "Penpot", family: "Design canvas", icon: "layout-panel-center", color: "#148373", description: "Compare flex layout, editable grid tracks and handoff inspection.", source: "https://github.com/penpot/penpot" },
  { id: "tldraw", name: "tldraw", shortName: "tldraw", family: "Design canvas", icon: "symbol-ruler", color: "#987247", description: "Inspect how a canvas camera frames content and how a multi-selection reports style values.", source: "https://tldraw.dev/sdk-features/camera" },
  { id: "motiff", name: "Motiff (historical)", shortName: "Motiff (historical)", family: "Design canvas", icon: "layers", color: "#966143", description: "Historical editor references for auto layout, spacing and proposed layout changes.", source: "https://www.motiff.com/" },
  { id: "affine", name: "AFFiNE", shortName: "AFFiNE", family: "Documents & boards", icon: "notebook", color: "#376d9b", description: "Inspect the scope and visibility of notes and frames in document and canvas views.", source: "https://github.com/toeverything/AFFiNE" },
  { id: "craft", name: "Craft", shortName: "Craft", family: "Documents & boards", icon: "files", color: "#6266a1", description: "Follow a nested document through cards, the sidebar and window tabs.", source: "https://www.craft.do/compare/notion" },
  { id: "foxglove", name: "Foxglove", shortName: "Foxglove", family: "Telemetry", icon: "graph-line", color: "#7a54b7", description: "Study panel composition, a shared playback position and plot-specific time ranges.", source: "https://docs.foxglove.dev/docs" },
  { id: "rerun", name: "Rerun", shortName: "Rerun", family: "Telemetry", icon: "pulse", color: "#426b93", description: "Navigate blueprint containers separately from selected entities and recording time.", source: "https://github.com/rerun-io/rerun" },
  { id: "zed", name: "Zed", shortName: "Zed", family: "Editor & review", icon: "split-horizontal", color: "#4a668c", description: "Compare editor pane allocation, panel docks and multibuffer search results.", source: "https://github.com/zed-industries/zed" },
  { id: "open-design", name: "OpenDesign", shortName: "OpenDesign", family: "Editor & review", icon: "inspect", color: "#91667b", description: "Inspect an artifact, switch editing scope and track review feedback.", source: "https://github.com/nexu-io/open-design" },
  {"id": "spline-hana", "name": "Spline / Hana", "shortName": "Spline / Hana", "family": "Design canvas", "icon": "symbol-structure", "color": "#46778a", "description": "Rotate a layer in Hana", "source": "https://docs.spline.design/hana-a-canvas-for-interactivity/interactivity/effects-in-hana#3d-transform"},
  {"id": "jitter", "name": "Jitter", "shortName": "Jitter", "family": "Design canvas", "icon": "pulse", "color": "#46778a", "description": "Add a Move action", "source": "https://help.jitter.video/en/articles/14136797-create-custom-animations"},
  {"id": "graphite", "name": "Graphite", "shortName": "Graphite", "family": "Design canvas", "icon": "type-hierarchy", "color": "#46778a", "description": "Insert a Rectangle node", "source": "https://graphite.art/learn/node-catalog/vector-geometry/rectangle/"},
  {"id": "excalidraw", "name": "Excalidraw", "shortName": "Excalidraw", "family": "Design canvas", "icon": "group-by-ref-type", "color": "#46778a", "description": "Group two selected shapes", "source": "https://www.youtube.com/watch?v=UXYliwmO_so"},
  {"id": "heptabase", "name": "Heptabase", "shortName": "Heptabase", "family": "Documents & boards", "icon": "notebook", "color": "#46778a", "description": "Open a card as a popup, then a tab", "source": "https://wiki.heptabase.com/keyboard-shortcuts#popups-new-tabs-and-the-current-whiteboard"},
  {"id": "obsidian", "name": "Obsidian", "shortName": "Obsidian", "family": "Documents & boards", "icon": "type-hierarchy", "color": "#46778a", "description": "Connect cards and label the edge", "source": "https://obsidian.md/help/plugins/canvas#Connect%20two%20cards"},
  {"id": "linear", "name": "Linear", "shortName": "Linear", "family": "Documents & boards", "icon": "issues", "color": "#46778a", "description": "Save an issue draft", "source": "https://linear.app/docs/creating-issues#creating-issues"},
  {"id": "blender", "name": "Blender", "shortName": "Blender", "family": "Creative workspaces", "icon": "layout", "color": "#46778a", "description": "Add an Animation workspace through Menu Search", "source": "https://docs.blender.org/manual/en/4.5/interface/operators.html#menu-search"},
  {"id": "plasticity", "name": "Plasticity", "shortName": "Plasticity", "family": "Creative workspaces", "icon": "symbol-structure", "color": "#46778a", "description": "Fillet a solid edge", "source": "https://doc.plasticity.xyz/solid/fillet-shell#basic-usage"},
  {"id": "bitwig-studio", "name": "Bitwig Studio", "shortName": "Bitwig Studio", "family": "Creative workspaces", "icon": "list-filter", "color": "#46778a", "description": "File a browser result in Favorites", "source": "https://www.bitwig.com/userguide/latest/common_browser_elements/"},
];

export function isWorkspaceApp(id: string) {
  return workspaceApplications.some((app) => app.id === id);
}
