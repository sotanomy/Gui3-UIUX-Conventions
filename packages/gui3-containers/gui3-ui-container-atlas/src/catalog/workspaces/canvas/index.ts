import type { ContainerNode } from "../../types";
import { machine } from "./rive-state-machine-graph";
import { layout } from "./rive-layout-inspector";
import { selection } from "./rive-selection-inspector";
import { timeline } from "./rive-timeline";
import { breakpoint } from "./framer-breakpoint-canvas";
import { flow } from "./framer-stack-grid";
import { preview } from "./framer-responsive-preview";
import { guides } from "./framer-layout-guides";

export const nodes: ContainerNode[] = [machine, layout, selection, timeline, breakpoint, flow, preview, guides];
