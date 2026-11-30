import type { ContainerNode } from "../../types";
import { panelLayout } from "./panel-layout";
import { tabPanel } from "./tab-panel";
import { playback } from "./playback";
import { linkedPlots } from "./linked-plots";
import { blueprintTree } from "./blueprint-tree";
import { viewportContainer } from "./viewport-container";
import { selectionInspector } from "./selection-inspector";
import { timePanel } from "./time-panel";

export const nodes: ContainerNode[] = [panelLayout, tabPanel, playback, linkedPlots, blueprintTree, viewportContainer, selectionInspector, timePanel];
