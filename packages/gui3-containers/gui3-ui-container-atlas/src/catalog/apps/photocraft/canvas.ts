import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const canvasSeed: NodeSeed = {
  id: "photocraft.canvas",
  app: "photocraft",
  title: "Document canvas",
  group: "Editors & canvas",
  pattern: "canvas",
  description: "Edit a layered image document.",
  purpose: "Edit a layered image document.",
  states: ["default", "selection", "transform", "zoomed", "empty"],
  elementNames: [
    "Document viewport",
    "Image document",
    "Context tools",
    "Zoom and coordinates",
  ],
  sources: [
    {
      title: "PhotoCraft repository",
      url: "https://github.com/storytold/photocraft",
    },
  ],
  implementation:
    "Edit a layered image document. Structural surface is source-backed; visual states and sizing are authored reference fixtures. UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.",
  notes: [],
};
