import type { ContainerNode } from "../../types";
import { container as photoshopTaskBar } from "./photoshop-contextual-task-bar";
import { container as photoshopLayers } from "./photoshop-layers-panel";
import { container as photoshopLayerMenu } from "./photoshop-canvas-layer-menu";
import { container as photoshopFilterGallery } from "./photoshop-filter-gallery";
import { container as illustratorTaskBar } from "./illustrator-contextual-task-bar";
import { container as illustratorToolFlyout } from "./illustrator-tool-flyout";
import { container as illustratorAppearance } from "./illustrator-appearance";
import { container as illustratorProperties } from "./illustrator-properties";

export const illustrationNodes: ContainerNode[] = [
  photoshopTaskBar, photoshopLayers, photoshopLayerMenu, photoshopFilterGallery,
  illustratorTaskBar, illustratorToolFlyout, illustratorAppearance, illustratorProperties,
];
