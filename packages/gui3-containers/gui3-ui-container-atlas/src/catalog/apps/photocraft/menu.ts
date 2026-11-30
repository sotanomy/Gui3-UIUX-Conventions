import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const menuSeed: NodeSeed = {
  id: "photocraft.menu",
  app: "photocraft",
  title: "Application menu",
  group: "Overlays",
  pattern: "menu",
  description: "Access editing, image, layer and window commands.",
  purpose: "Access editing, image, layer and window commands.",
  states: ["default", "focused", "open", "disabled"],
  elementNames: [
    "Application menu bar",
    "File menu",
    "Edit menu",
    "Window menu",
  ],
  sources: [
    {
      title: "PhotoCraft UI parity ledger",
      url: "https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md",
    },
  ],
  implementation:
    "Access editing, image, layer and window commands. Structural surface is source-backed; visual states and sizing are authored reference fixtures. UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.",
  notes: [],
};
