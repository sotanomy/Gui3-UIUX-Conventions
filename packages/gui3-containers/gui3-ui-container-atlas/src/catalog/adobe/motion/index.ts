import type { ContainerNode } from "../../types";
import { premiereProperties } from "./premiere-properties";
import { premiereComparisonView } from "./premiere-comparison-view";
import { premiereMarkers } from "./premiere-markers";
import { premiereOverlaySettings } from "./premiere-overlay-settings";
import { afterEffectsCompositionMiniFlowchart } from "./after-effects-composition-mini-flowchart";
import { afterEffectsGraphEditor } from "./after-effects-graph-editor";
import { afterEffectsProperties } from "./after-effects-properties";
import { afterEffectsPreview } from "./after-effects-preview";

export const motionNodes: ContainerNode[] = [
  premiereProperties,
  premiereComparisonView,
  premiereMarkers,
  premiereOverlaySettings,
  afterEffectsCompositionMiniFlowchart,
  afterEffectsGraphEditor,
  afterEffectsProperties,
  afterEffectsPreview,
];
