import { createNode } from "../helpers";
import { navigationSeed } from "./slack/navigation";
import { sidebarSeed } from "./slack/sidebar";
import { sectionSeed } from "./slack/section";
import { headerSeed } from "./slack/header";
import { messagesSeed } from "./slack/messages";
import { messageActionsSeed } from "./slack/message-actions";
import { threadSeed } from "./slack/thread";
import { composerSeed } from "./slack/composer";
import { searchSeed } from "./slack/search";
import { activitySeed } from "./slack/activity";

// Preserve catalog order; each seed is independently editable.
const seeds = [
  navigationSeed,
  sidebarSeed,
  sectionSeed,
  headerSeed,
  messagesSeed,
  messageActionsSeed,
  threadSeed,
  composerSeed,
  searchSeed,
  activitySeed,
];

export const slackContainers = seeds.map(createNode);
