import type { RenderProps } from "../ContainerSpecimen";
import { MiniFlowchart } from "./MiniFlowchart";
import { GraphEditor } from "./GraphEditor";
import { LayerProperties } from "./LayerProperties";
import { PreviewPanel } from "./PreviewPanel";
import { PremiereProperties } from "./PremiereProperties";
import { ComparisonView } from "./ComparisonView";
import { Markers } from "./Markers";
import { OverlaySettings } from "./OverlaySettings";
import "./motion-specimens.css";

const pages = {
  "premiere.properties": PremiereProperties,
  "premiere.comparison-view": ComparisonView,
  "premiere.markers": Markers,
  "premiere.overlay-settings": OverlaySettings,
  "after-effects.composition-mini-flowchart": MiniFlowchart,
  "after-effects.graph-editor": GraphEditor,
  "after-effects.properties": LayerProperties,
  "after-effects.preview": PreviewPanel,
};

export function MotionSpecimen({ node, state, bind }: RenderProps) {
  const Page = pages[node.id as keyof typeof pages];
  return Page ? <Page state={state} bind={bind} /> : null;
}
