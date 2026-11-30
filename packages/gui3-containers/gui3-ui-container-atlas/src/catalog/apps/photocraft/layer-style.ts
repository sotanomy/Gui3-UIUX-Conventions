import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const layerStyleSeed: NodeSeed = {
  id: "photocraft.layer-style",
  app: "photocraft",
  title: "Layer Style dialog",
  group: "Overlays",
  pattern: "dialog",
  description: "Configure live layer effects.",
  purpose: "Configure live layer effects.",
  states: ["default", "preview", "changed", "cancelled"],
  elementNames: [
    "Layer Style dialog",
    "Effect parameter input",
    "Cancel effect",
    "Apply live effect",
  ],
  sources: [
    {
      title: "PhotoCraft repository",
      url: "https://github.com/storytold/photocraft",
    },
  ],
  implementation:
    "Configure live layer effects. Structural surface is source-backed; visual states and sizing are authored reference fixtures. UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.",
  notes: [],
};
