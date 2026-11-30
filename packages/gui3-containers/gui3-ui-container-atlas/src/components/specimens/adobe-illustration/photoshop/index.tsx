import type { RenderProps } from "../../ContainerSpecimen";
import { AdjustmentBar } from "./AdjustmentBar";
import { FilterGallery } from "./FilterGallery";
import { LayersPanel, LayerMenu } from "./LayerSelection";
import "./photoshop.css";

export function PhotoshopPages(props: RenderProps) {
  switch (props.node.id) {
    case "photoshop.contextual-task-bar": return <AdjustmentBar {...props}/>;
    case "photoshop.layers-panel": return <LayersPanel {...props}/>;
    case "photoshop.canvas-layer-menu": return <LayerMenu {...props}/>;
    case "photoshop.filter-gallery": return <FilterGallery {...props}/>;
    default: return null;
  }
}
