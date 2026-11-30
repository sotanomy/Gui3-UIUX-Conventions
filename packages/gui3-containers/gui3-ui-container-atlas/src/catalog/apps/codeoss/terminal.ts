import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const terminalSeed: NodeSeed = {
  id: "codeoss.terminal",
  app: "codeoss",
  title: "Integrated Terminal",
  group: "Views & panels",
  pattern: "terminal",
  description: "Host terminal sessions in a supporting panel.",
  purpose: "Host terminal sessions in a supporting panel.",
  states: ["default", "focused", "loading", "error"],
  elementNames: [
    "Terminal region",
    "Shell prompt",
    "Terminal link",
    "Session status",
  ],
  sources: [
    {
      title: "Panel guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/panel",
    },
  ],
  evidence: "curated",
  implementation:
    "Use the host terminal API when terminal behavior is needed. Keep shell output and task progress distinct from application notifications.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
