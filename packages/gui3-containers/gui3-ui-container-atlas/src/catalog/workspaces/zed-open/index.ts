import type { ContainerNode } from "../../types";
import { paneGroup } from "./zed-pane-group";
import { panelDock } from "./zed-panel-dock";
import { searchMultibuffer } from "./zed-search-multibuffer";
import { artifactViewer } from "./artifact-viewer";
import { manualInspector } from "./manual-inspector";
import { reviewComments } from "./review-comments";
export const nodes: ContainerNode[] = [
  paneGroup,
  panelDock,
  searchMultibuffer,
  artifactViewer,
  manualInspector,
  reviewComments,
];
