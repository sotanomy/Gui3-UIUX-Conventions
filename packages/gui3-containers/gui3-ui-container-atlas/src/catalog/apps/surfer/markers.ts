import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const markersSeed: NodeSeed = {
  id: "surfer.markers",
  app: "surfer",
  title: "Marker differences window",
  group: "Data & feedback",
  pattern: "table",
  description: "Compare marker and cursor time differences.",
  purpose: "Compare marker and cursor time differences.",
  states: ["default", "closed", "open", "empty", "selected"],
  elementNames: [
    "Marker differences panel",
    "Marker comparison row",
    "Reference marker",
    "Marker actions",
  ],
  sources: [
    {
      title: "Surfer cursors and markers",
      url: "https://docs.surfer-project.org/book/cursors.html",
    },
  ],
  implementation:
    "Surfer documents show_marker_window for marker differences. The table is an authored representative fixture and does not calculate live signal timing.",
  notes: [],
};
