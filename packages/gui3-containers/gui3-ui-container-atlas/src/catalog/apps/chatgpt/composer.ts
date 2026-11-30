import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const composerSeed: NodeSeed = {
  id: "chatgpt.composer",
  app: "chatgpt",
  title: "Prompt composer",
  group: "Input",
  pattern: "composer",
  description: "Enter a request and choose available tools.",
  purpose: "Enter a request and choose available tools.",
  states: ["default", "empty", "focused", "draft", "tools-open", "attachment"],
  elementNames: [
    "Prompt form",
    "Multiline prompt",
    "Tools and attachments",
    "Submit prompt",
  ],
  sources: [
    {
      title: "ChatGPT release notes",
      url: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
    },
    {
      title: "ChatGPT capabilities overview",
      url: "https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview",
    },
  ],
  implementation:
    "This is an authored prompt-entry reference. Tool availability, model controls and attachment limits vary by account and product revision; no prompt is sent from the specimen.",
  notes: [],
};
