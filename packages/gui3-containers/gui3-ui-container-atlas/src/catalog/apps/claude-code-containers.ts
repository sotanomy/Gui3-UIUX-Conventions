import { createNode } from "../helpers";
import { panelSeed } from "./claude-code/panel";
import { promptSeed } from "./claude-code/prompt";
import { sessionsSeed } from "./claude-code/sessions";
import { planSeed } from "./claude-code/plan";
import { diffSeed } from "./claude-code/diff";
import { permissionSeed } from "./claude-code/permission";
import { terminalPromptSeed } from "./claude-code/terminal-prompt";
import { transcriptSeed } from "./claude-code/transcript";
import { taskListSeed } from "./claude-code/task-list";
import { configSeed } from "./claude-code/config";

// Preserve catalog order; each seed is independently editable.
const seeds = [
  panelSeed,
  promptSeed,
  sessionsSeed,
  planSeed,
  diffSeed,
  permissionSeed,
  terminalPromptSeed,
  transcriptSeed,
  taskListSeed,
  configSeed,
];

export const claudecodeContainers = seeds.map(createNode);
