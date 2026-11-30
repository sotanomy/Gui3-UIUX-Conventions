import { ResearchSpecimen } from "./interactions/ResearchSpecimen";
import type { RenderProps } from "../ContainerSpecimen";
import { Specimen as CanvasSpecimen } from "./canvas";
import { Specimen as DocumentSpecimen } from "./documents";
import { Specimen as TelemetrySpecimen } from "./telemetry";
import { Specimen as EditorSpecimen } from "./zed-open";
import { Specimen as DesignSpecimen } from "./design";
import { Specimen as DrawingSpecimen } from "./tldraw";

const renderers: Record<string, React.ComponentType<RenderProps>> = {
  rive: CanvasSpecimen, framer: CanvasSpecimen, affine: DocumentSpecimen, craft: DocumentSpecimen,
  foxglove: TelemetrySpecimen, rerun: TelemetrySpecimen, zed: EditorSpecimen, "open-design": EditorSpecimen,
  motiff: DesignSpecimen, penpot: DesignSpecimen, tldraw: DrawingSpecimen,
};
export function workspaceRenderer(app: string, nodeId?:string) { return nodeId?.endsWith(".interaction") ? ResearchSpecimen : renderers[app]; }
