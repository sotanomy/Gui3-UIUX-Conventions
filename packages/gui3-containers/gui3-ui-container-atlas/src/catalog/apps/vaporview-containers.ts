import { createNode } from "../helpers";
import { netlistSeed } from "./vaporview/netlist";
import { searchSeed } from "./vaporview/search";
import { waveformSeed } from "./vaporview/waveform";
import { signalsSeed } from "./vaporview/signals";
import { groupsSeed } from "./vaporview/groups";
import { markersSeed } from "./vaporview/markers";
import { valueSearchSeed } from "./vaporview/value-search";
import { terminalLinksSeed } from "./vaporview/terminal-links";
import { toolbarSeed } from "./vaporview/toolbar";
import { remoteSeed } from "./vaporview/remote";

// Preserve catalog order; each seed is independently editable.
const seeds = [
  netlistSeed,
  searchSeed,
  waveformSeed,
  toolbarSeed,
  signalsSeed,
  groupsSeed,
  markersSeed,
  valueSearchSeed,
  terminalLinksSeed,
  remoteSeed,
];

export const vaporviewContainers = seeds.map(createNode);
