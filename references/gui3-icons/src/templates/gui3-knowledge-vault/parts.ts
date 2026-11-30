import type { Gui3PartSpec } from "../types";

export const parts: readonly Gui3PartSpec[] = [
  { id: "vault-switcher-btn", role: "button", icon: "vault-facet", grid: "16x16 MIT (0xF6B0)", keyboard: "Enter / Space", description: "Clean-room hexagonal vault polyhedron replacing restricted Obsidian crystal logo.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
  { id: "spine-tabs-strip", role: "tablist", icon: "stacked-spine-tabs", grid: "16x16 MIT (0xF6BB)", keyboard: "ArrowLeft / Right", description: "Sliding vertical spine tabs for multi-note chains.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
  { id: "wikilink-pill", role: "button", icon: "wikilink-brackets", grid: "16x16 MIT (0xF6B2)", keyboard: "Ctrl+Click", description: "Bidirectional [[wikilink]] and incoming backlink badge.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
  { id: "canvas-graph-toggle", role: "button", icon: "canvas-edge-label", grid: "16x16 MIT (0xF6B9)", keyboard: "Enter / Space", description: "Toggles JSON Canvas labeled edges vs 1-hop local ego-graph.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
];
