import type { Gui3StateSpec } from "../types";

export const states: readonly Gui3StateSpec[] = [
  { id: "commercial-mit", trigger: "Default commercial GUI3 build", acceptance: "Renders .codicon-vault-facet, .codicon-stacked-spine-tabs, .codicon-wikilink-brackets, and .codicon-canvas-edge-label with zero restricted vendor trademarks." },
  { id: "sliding-spines", trigger: "Select Spines mode", acceptance: "Displays multi-hop vertical spine tab indicator on 16x16 pixel grid." },
  { id: "spatial-canvas", trigger: "Select JSON Canvas 1.0 mode", acceptance: "Renders .codicon-canvas-edge-label and .codicon-canvas-card-node." },
  { id: "local-graph", trigger: "Select 1-Hop Local Graph mode", acceptance: "Switches toggle icon to .codicon-graph-local." },
];
