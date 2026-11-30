import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const conversationSeed: NodeSeed = {
  id: "chatgpt.conversation",
  app: "chatgpt",
  title: "Conversation viewport",
  group: "Conversation",
  pattern: "chat",
  description: "Read prompts and assistant responses in one thread.",
  purpose: "Read prompts and assistant responses in one thread.",
  states: ["default", "streaming", "loading", "empty"],
  elementNames: [
    "Conversation log",
    "Assistant response",
    "Response action row",
    "Jump to latest",
  ],
  sources: [
    {
      title: "ChatGPT capabilities overview",
      url: "https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview",
    },
  ],
  implementation:
    "Read prompts and assistant responses in one thread. Structural surface is source-backed; visual states and sizing are authored reference fixtures. The official help center documents features rather than a stable public component API. Exact controls, labels and placement vary by account, workspace and device.",
  notes: [],
};
