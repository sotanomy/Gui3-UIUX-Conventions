import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const configSeed: NodeSeed = {
  id: "claude-code.config",
  app: "claude-code",
  title: "Terminal configuration dialog",
  group: "Overlays",
  pattern: "dialog",
  description: "Adjust terminal preferences through /config.",
  purpose: "Adjust terminal preferences through /config.",
  states: ["default", "focused", "changed", "error"],
  elementNames: [
    "Configuration dialog",
    "Preference input",
    "Cancel changes",
    "Apply preference",
  ],
  sources: [
    {
      title: "Claude Code settings",
      url: "https://code.claude.com/docs/en/settings",
    },
  ],
  implementation:
    "Documented /config terminal settings flow. This specimen models preference editing and validation without changing actual Claude Code settings.",
  notes: [],
};
