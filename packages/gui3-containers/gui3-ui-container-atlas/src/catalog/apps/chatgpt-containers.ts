import { createNode } from "../helpers";
import { sidebarSeed } from "./chatgpt/sidebar";
import { projectsSeed } from "./chatgpt/projects";
import { searchSeed } from "./chatgpt/search";
import { projectSourcesSeed } from "./chatgpt/project-sources";
import { conversationSeed } from "./chatgpt/conversation";
import { composerSeed } from "./chatgpt/composer";
import { toolsSeed } from "./chatgpt/tools";
import { canvasSeed } from "./chatgpt/canvas";
import { canvasToolbarSeed } from "./chatgpt/canvas-toolbar";

// Preserve catalog order; each seed is independently editable.
const seeds = [
  sidebarSeed,
  projectsSeed,
  searchSeed,
  projectSourcesSeed,
  conversationSeed,
  composerSeed,
  toolsSeed,
  canvasSeed,
  canvasToolbarSeed,
];

export const chatgptContainers = seeds.map(createNode);
