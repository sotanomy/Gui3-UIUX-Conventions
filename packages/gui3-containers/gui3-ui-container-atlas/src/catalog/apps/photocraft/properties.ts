import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const propertiesSeed: NodeSeed = {
  id: "photocraft.properties",
  app: "photocraft",
  title: "Properties panel",
  group: "Panels",
  pattern: "panel",
  description: "Edit properties and adjustment parameters.",
  purpose: "Edit properties and adjustment parameters.",
  states: ["default", "focused", "changed", "empty"],
  elementNames: [
    "Properties panel",
    "Selected object context",
    "Adjustment control",
    "Reset property",
  ],
  sources: [
    {
      title: "PhotoCraft UI parity ledger",
      url: "https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md",
    },
  ],
  implementation:
    "Edit properties and adjustment parameters. Structural surface is source-backed; visual states and sizing are authored reference fixtures. UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.",
  notes: [],
};
