import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const commandPaletteSeed: NodeSeed = {
  id: "codeoss.command-palette",
  app: "codeoss",
  title: "Command Palette",
  group: "Overlays",
  pattern: "quickpick",
  description: "A searchable command surface.",
  purpose:
    "Use clear command names and shared categories. Add suitable shortcuts without overriding existing ones.",
  states: ["default", "open", "filtering", "focused-result", "no-results"],
  elementNames: [
    "Command Palette",
    "Command query",
    "Command result",
    "Command keybinding",
  ],
  sources: [
    {
      title: "Command Palette guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/command-palette",
    },
  ],
  implementation:
    "contributes.commands + commands.registerCommand; menu commandPalette controls contextual visibility. Use clear command names and shared categories. Add suitable shortcuts without overriding existing ones.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
