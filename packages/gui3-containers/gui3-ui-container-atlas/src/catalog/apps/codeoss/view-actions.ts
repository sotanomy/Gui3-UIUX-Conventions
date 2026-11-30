import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const viewActionsSeed: NodeSeed = {
  id: "codeoss.view-actions",
  app: "codeoss",
  title: "View Actions",
  group: "Views & panels",
  pattern: "toolbar",
  description: "Commands scoped to a View or its items.",
  purpose:
    "Use when clauses to scope actions to the matching view/item; secondary actions belong in the contextual menu.",
  states: ["default", "hover", "focus", "overflow-open", "context-hidden"],
  elementNames: [
    "View action toolbar",
    "Primary view action",
    "Inline item action",
    "View overflow menu",
  ],
  sources: [
    {
      title: "Tree View API guide",
      url: "https://code.visualstudio.com/api/extension-guides/tree-view",
    },
  ],
  implementation:
    "menus['view/title'] with group navigation; menus['view/item/context'] with group inline. Use when clauses to scope actions to the matching view/item; secondary actions belong in the contextual menu.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
