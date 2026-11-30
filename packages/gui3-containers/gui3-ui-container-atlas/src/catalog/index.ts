import { templateApplication, templateNodes } from "../templates/registry";
import { workspaceApplications } from "./workspaces/applications";
import { workspaceNodes } from "./workspaces/index";
import { acrobatNodes } from "./adobe/acrobat/index";
import { adobeApplications } from "./adobe/applications";
import { illustrationNodes } from "./adobe/illustration/index";
import { motionNodes } from "./adobe/motion/index";
import { spectrumNodes } from "./adobe/spectrum/index";
import { deepContainers, overrides } from "./deep/index";
import type { Application, ContainerNode } from "./types";
import { codeossContainers } from "./apps/codeoss-containers";
import { slackContainers } from "./apps/slack-containers";
import { chatgptContainers } from "./apps/chatgpt-containers";
import { claudecodeContainers } from "./apps/claude-code-containers";
import { photocraftContainers } from "./apps/photocraft-containers";
import { surferContainers } from "./apps/surfer-containers";
import { vaporviewContainers } from "./apps/vaporview-containers";

export const applications: Application[] = [
  {
    id: "codeoss",
    name: "Code-OSS",
    shortName: "Code-OSS",
    icon: "vscode",
    color: "#0078d4",
    description:
      "Workbench containers, editor surfaces and extension contribution points.",
    source: "https://github.com/microsoft/vscode",
  },
  {
    id: "slack",
    name: "Slack",
    shortName: "Slack",
    icon: "comment-discussion",
    color: "#6f3a7d",
    description:
      "Navigation rail + conversation sidebar + message viewport + optional thread pane",
    source:
      "https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    shortName: "ChatGPT",
    icon: "comment",
    color: "#15836f",
    description:
      "History/project sidebar + conversation + composer + optional Canvas",
    source: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt",
  },
  {
    id: "claude-code",
    name: "Claude Code",
    shortName: "Claude Code",
    icon: "terminal",
    color: "#bb7859",
    description:
      "Host editor placement + conversation panel; terminal is a separate surface",
    source: "https://code.claude.com/docs/en/ide-integrations",
  },
  {
    id: "photocraft",
    name: "PhotoCraft",
    shortName: "PhotoCraft",
    icon: "file-media",
    color: "#7c62c7",
    description: "Menu/tool options + tool rail + image canvas + docked panels",
    source: "https://github.com/storytold/photocraft",
  },
  {
    id: "surfer",
    name: "Surfer",
    shortName: "Surfer",
    icon: "pulse",
    color: "#397eae",
    description:
      "Menu/toolbar + scope/variable side panel + waveform viewports + cursor/marker windows",
    source: "https://surfer-project.org/",
  },
  {
    id: "vaporview",
    name: "Vaporview",
    shortName: "Vaporview",
    icon: "graph-line",
    color: "#586ac7",
    description:
      "Host workbench tree + waveform editor + signal list + main/alt markers",
    source: "https://github.com/Lramseyer/vaporview",
  },
  ...adobeApplications,
  ...workspaceApplications,
  templateApplication,
];

const baselineContainers: ContainerNode[] = [
  ...codeossContainers,
  ...slackContainers,
  ...chatgptContainers,
  ...claudecodeContainers,
  ...photocraftContainers,
  ...surferContainers,
  ...vaporviewContainers,
];
export const containers: ContainerNode[] = [...baselineContainers.map(node => overrides[node.id] ?? node), ...deepContainers, ...illustrationNodes, ...motionNodes, ...acrobatNodes, ...spectrumNodes, ...workspaceNodes, ...templateNodes];

export const findContainer = (id: string) =>
  containers.find((node) => node.id === id);
export const patterns = [...new Set(containers.map((node) => node.pattern))];
