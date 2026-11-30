import type { RenderProps } from "../../ContainerSpecimen";
import { ZedPanes } from "./ZedPanes";
import { ZedDock } from "./ZedDock";
import { ZedMultibuffer } from "./ZedMultibuffer";
import { ArtifactViews } from "./ArtifactViews";
import { FloatingInspector } from "./FloatingInspector";
import { ReviewComments } from "./ReviewComments";
import "./workspace.css";

const samples = {
  "zed.pane-group": ZedPanes,
  "zed.panel-dock": ZedDock,
  "zed.search-multibuffer": ZedMultibuffer,
  "open-design.artifact-viewer": ArtifactViews,
  "open-design.manual-inspector": FloatingInspector,
  "open-design.review-comments": ReviewComments,
};
export function Specimen(props: RenderProps) {
  const Page = samples[props.node.id as keyof typeof samples];
  return Page ? <Page {...props} /> : null;
}
