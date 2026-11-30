import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const colorSeed: NodeSeed = {
  id: "photocraft.color",
  app: "photocraft",
  title: "Color / Swatches panel",
  group: "Panels",
  pattern: "panel",
  description: "Choose colors for the active editing context.",
  purpose: "Choose colors for the active editing context.",
  states: ["default", "focused", "changed", "menu-open"],
  elementNames: [
    "Color selection region",
    "Color value input",
    "Foreground swatch",
    "Swatch options",
  ],
  sources: [
    {
      title: "PhotoCraft UI parity ledger",
      url: "https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md",
    },
  ],
  implementation:
    "Choose colors for the active editing context. Structural surface is source-backed; visual states and sizing are authored reference fixtures. UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.",
  notes: [],
};
