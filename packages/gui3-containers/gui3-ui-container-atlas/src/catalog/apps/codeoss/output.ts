import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const outputSeed: NodeSeed = {
  id: "codeoss.output",
  app: "codeoss",
  title: "Output Channel",
  group: "Views & panels",
  pattern: "terminal",
  description:
    "Display extension diagnostics in an append-only output surface.",
  purpose: "Display extension diagnostics in an append-only output surface.",
  states: ["default", "loading", "empty", "error"],
  elementNames: [
    "Output channel",
    "Diagnostic line",
    "Referenced resource link",
    "Channel status",
  ],
  sources: [
    {
      title: "Panel guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/panel",
    },
  ],
  evidence: "curated",
  implementation:
    "Use window.createOutputChannel; do not imitate interactive terminal input for append-only diagnostics.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
