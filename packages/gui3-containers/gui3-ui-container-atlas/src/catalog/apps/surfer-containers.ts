import { createNode } from "../helpers";
import { toolbarSeed } from "./surfer/toolbar";
import { hierarchySeed } from "./surfer/hierarchy";
import { waveformSeed } from "./surfer/waveform";
import { groupsSeed } from "./surfer/groups";
import { commandSeed } from "./surfer/command";
import { cursorSeed } from "./surfer/cursor";
import { markersSeed } from "./surfer/markers";
import { multiviewSeed } from "./surfer/multiview";
import { memorySeed } from "./surfer/memory";
import { logsSeed } from "./surfer/logs";

// Preserve catalog order; each seed is independently editable.
const seeds = [
  toolbarSeed,
  hierarchySeed,
  waveformSeed,
  groupsSeed,
  commandSeed,
  cursorSeed,
  markersSeed,
  multiviewSeed,
  memorySeed,
  logsSeed,
];

export const surferContainers = seeds.map(createNode);
