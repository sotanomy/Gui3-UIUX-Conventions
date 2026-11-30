import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const titleBarSeed: NodeSeed = {
  id: "codeoss.title-bar",
  app: "codeoss",
  title: "Title Bar",
  group: "Workbench",
  pattern: "toolbar",
  description:
    "Hosts window identity, workspace command entry and layout controls.",
  purpose:
    "Hosts window identity, workspace command entry and layout controls.",
  states: ["default", "hover", "focused", "narrow"],
  elementNames: [
    "Title Bar",
    "Command Center",
    "Layout actions",
    "Window controls",
  ],
  sources: [
    {
      title: "VS Code UX architecture",
      url: "https://code.visualstudio.com/api/ux-guidelines/overview",
    },
  ],
  evidence: "curated",
  implementation:
    "Parent-owned window chrome; OS and web hosts differ. Suggested controls are reference composition, not an extension contribution contract.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
