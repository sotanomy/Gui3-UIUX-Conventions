import type { RenderProps } from "../../ContainerSpecimen";
import { MotiffAutoLayout } from "./MotiffAutoLayout";
import { MotiffAiLayout } from "./MotiffAiLayout";
import { MotiffSpacing } from "./MotiffSpacing";
import { PenpotFlex } from "./PenpotFlex";
import { PenpotGrid } from "./PenpotGrid";
import { PenpotInspect } from "./PenpotInspect";
import "./design.css";

const renderers: Record<string, (props: RenderProps) => React.ReactElement> = {
  "motiff.auto-layout": MotiffAutoLayout,
  "motiff.ai-layout": MotiffAiLayout,
  "motiff.spacing-inspector": MotiffSpacing,
  "penpot.flex-layout": PenpotFlex,
  "penpot.grid-layout": PenpotGrid,
  "penpot.inspect-panel": PenpotInspect,
};

export function Specimen(props: RenderProps) {
  const Renderer=renderers[props.node.id];
  return Renderer ? <Renderer {...props}/> : null;
}
