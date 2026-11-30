import { createNode } from "../helpers";
import { menuSeed } from "./photocraft/menu";
import { toolsSeed } from "./photocraft/tools";
import { canvasSeed } from "./photocraft/canvas";
import { layersSeed } from "./photocraft/layers";
import { propertiesSeed } from "./photocraft/properties";
import { historySeed } from "./photocraft/history";
import { colorSeed } from "./photocraft/color";
import { histogramSeed } from "./photocraft/histogram";
import { dockSeed } from "./photocraft/dock";
import { layerStyleSeed } from "./photocraft/layer-style";

// Preserve catalog order; each seed is independently editable.
const seeds = [
  menuSeed,
  toolsSeed,
  canvasSeed,
  layersSeed,
  propertiesSeed,
  historySeed,
  colorSeed,
  histogramSeed,
  dockSeed,
  layerStyleSeed,
];

export const photocraftContainers = seeds.map(createNode);
