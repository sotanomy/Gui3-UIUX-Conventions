import type { Application } from "../catalog/types";
import type { AtlasTemplate } from "./types";
import { template as signalTrackActions } from "./signal-track-actions/index";
import { template as trackSettings } from "./track-settings/index";
import { template as mixedSelection } from "./mixed-selection/index";
import { template as template_capture_properties } from "./capture-properties/index";
// End template imports

export const templates: readonly AtlasTemplate[] = [
  signalTrackActions,
  trackSettings,
  mixedSelection,
  template_capture_properties,
  // End template entries
];

export const templateApplication: Application = {
  id: "atlas-templates",
  name: "GUI3 templates",
  shortName: "GUI3 templates",
  icon: "symbol-structure",
  color: "#447c72",
  description: "Original, reusable workspace interactions with editable React specimens and design contracts.",
  source: "https://www.w3.org/WAI/ARIA/apg/patterns/",
};

export const templateNodes = templates.map(({ node }) => node);
export const templateRenderer = (nodeId: string) =>
  templates.find(({ node }) => node.id === nodeId)?.Specimen;
