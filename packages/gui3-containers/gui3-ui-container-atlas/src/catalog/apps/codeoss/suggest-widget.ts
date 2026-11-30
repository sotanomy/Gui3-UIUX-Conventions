import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const suggestWidgetSeed: NodeSeed = {
  id: "codeoss.suggest-widget",
  app: "codeoss",
  title: "Completion Widget",
  group: "Overlays",
  pattern: "quickpick",
  description:
    "Present contextual completion candidates beside the editing caret.",
  purpose: "Present contextual completion candidates beside the editing caret.",
  states: ["default", "focused", "loading", "empty"],
  elementNames: [
    "Completion surface",
    "Completion query context",
    "Completion candidate",
    "Candidate documentation",
  ],
  sources: [
    {
      title: "Accessibility",
      url: "https://code.visualstudio.com/docs/configure/accessibility/accessibility",
    },
  ],
  evidence: "curated",
  implementation:
    "Native language completion uses completion providers; preserve editor context and announce active candidate details.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
