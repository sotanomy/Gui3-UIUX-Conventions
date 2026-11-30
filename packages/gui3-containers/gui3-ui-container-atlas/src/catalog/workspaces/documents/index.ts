import type { ContainerNode } from "../../types";
import { documentMode } from "./affine-document-mode";
import { noteVisibility } from "./affine-note-visibility";
import { frameOrder } from "./affine-frame-order";
import { nestedCard } from "./craft-nested-card";
import { documentSidebar } from "./craft-document-sidebar";
import { windowTabs } from "./craft-window-tabs";

export const nodes: ContainerNode[] = [documentMode,noteVisibility,frameOrder,nestedCard,documentSidebar,windowTabs];
