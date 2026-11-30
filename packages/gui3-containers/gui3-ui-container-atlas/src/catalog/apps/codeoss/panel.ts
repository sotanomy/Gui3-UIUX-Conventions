import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const panelSeed: NodeSeed = {
  id: "codeoss.panel",
  app: "codeoss",
  title: "Panel",
  group: "Views & panels",
  pattern: "panel",
  description:
    "Supporting View Containers such as Terminal, Problems, Output and contributed tools.",
  purpose:
    "Use for supporting work that benefits from horizontal space; content must reflow if moved to a sidebar. Avoid duplicating built-in panel controls.",
  states: [
    "default",
    "open",
    "hidden",
    "maximized",
    "split",
    "narrow",
    "tab-selected",
  ],
  elementNames: [
    "Supporting panel",
    "Panel title and tabs",
    "Panel toolbar",
    "Active supporting View",
  ],
  sources: [
    {
      title: "Panel guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/panel",
    },
    {
      title: "PanelPart source",
      url: "https://github.com/microsoft/vscode/blob/main/src/vs/workbench/browser/parts/panel/panelPart.ts",
    },
  ],
  implementation:
    "Use the host workbench contract; no direct extension API is implied for internal layout containers.. Use for supporting work that benefits from horizontal space; content must reflow if moved to a sidebar. Avoid duplicating built-in panel controls.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
