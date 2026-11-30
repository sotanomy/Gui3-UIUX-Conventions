import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const settingsSeed: NodeSeed = {
  id: "codeoss.settings",
  app: "codeoss",
  title: "Settings",
  group: "Configuration",
  pattern: "table",
  description: "The host-rendered UI for extension configuration.",
  purpose:
    "Declare defaults and clear descriptions. Deep-link to setting IDs; use the built-in Settings experience.",
  states: [
    "default",
    "modified",
    "search-filtered",
    "validation-error",
    "reset",
  ],
  elementNames: [
    "Settings region",
    "Setting row",
    "Setting control",
    "Reset setting",
  ],
  sources: [
    {
      title: "Settings guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/settings",
    },
  ],
  implementation:
    "contributes.configuration. Declare defaults and clear descriptions. Deep-link to setting IDs; use the built-in Settings experience.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
