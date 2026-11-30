import { creativeWorkspaces } from "./creative-workspaces";
import { interactiveCanvas } from "./interactive-canvas";
import { knowledgeWorkspaces } from "./knowledge-workspaces";
import { minimalistWorkspaces } from "./minimalist-workspaces";
import { spatialCanvases } from "./spatial-canvases";
import { telemetryWorkspaces } from "./telemetry-workspaces";
import type { AtlasReference } from "./schema";

export { atlasCategories, atlasGuideUrl, atlasMatrixUrl } from "./schema";
export type { AtlasCategory, AtlasLicense, AtlasReference, AtlasStatus } from "./schema";

export const atlasReferences: AtlasReference[] = [
  ...interactiveCanvas,
  ...spatialCanvases,
  ...knowledgeWorkspaces,
  ...telemetryWorkspaces,
  ...minimalistWorkspaces,
  ...creativeWorkspaces,
];

/** Comparisons by interaction. Only an entry's example identifies its same-product fixture. */
const comparisons: Record<string, string[]> = {
  "codeoss.workbench": ["zed", "blender"],
  "codeoss.activity-bar": ["bitwig-studio"],
  "codeoss.primary-sidebar": ["craft", "bitwig-studio"],
  "codeoss.secondary-sidebar": ["bitwig-studio", "open-design"],
  "codeoss.editor-actions": ["bitwig-studio"],
  "codeoss.editor-area": ["zed", "blender"],
  "codeoss.editor-tabs": ["zed", "rerun"],
  "codeoss.panel": ["zed", "rerun"],
  "codeoss.hover-card": ["linear"],
  "codeoss.sticky-hover": ["linear"],
  "codeoss.view-container": ["rerun"],
  "codeoss.tree-view": ["motiff"],
  "atlas-templates.signal-track-actions": ["bitwig-studio", "foxglove"],
  "atlas-templates.track-settings": ["open-design", "bitwig-studio"],
  "atlas-templates.mixed-selection": ["tldraw", "penpot"],
};

export function referencesForContainer(containerId: string): AtlasReference[] {
  const productId = containerId.split(".")[0];
  const ids = comparisons[containerId] ?? [productId];
  return atlasReferences.filter((reference) => ids.includes(reference.id));
}
