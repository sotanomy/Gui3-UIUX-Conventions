import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const hoverCardSeed: NodeSeed = {
  id: "codeoss.hover-card",
  app: "codeoss",
  title: "Hover Card",
  group: "Overlays",
  pattern: "panel",
  description:
    "Present contextual explanation close to the focused source target.",
  purpose: "Present contextual explanation close to the focused source target.",
  states: ["default", "hover", "focused", "loading"],
  elementNames: [
    "Hover content",
    "Context heading",
    "Context action",
    "Detailed explanation",
  ],
  sources: [
    {
      title: "Accessibility",
      url: "https://code.visualstudio.com/docs/configure/accessibility/accessibility",
    },
  ],
  evidence: "curated",
  implementation:
    "Use host hover providers for editor language information. The authored reference requires focus-accessible content and viewport-constrained positioning.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
