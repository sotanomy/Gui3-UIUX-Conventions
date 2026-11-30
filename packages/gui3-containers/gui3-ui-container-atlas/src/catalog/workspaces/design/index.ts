import type { ContainerNode } from "../../types";
import autoLayout from "./motiff-auto-layout";
import aiLayout from "./motiff-ai-layout";
import spacingInspector from "./motiff-spacing-inspector";
import flexLayout from "./penpot-flex-layout";
import gridLayout from "./penpot-grid-layout";
import inspectPanel from "./penpot-inspect-panel";

export const nodes: ContainerNode[] = [autoLayout, aiLayout, spacingInspector, flexLayout, gridLayout, inspectPanel];
