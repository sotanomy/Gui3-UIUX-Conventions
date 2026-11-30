import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const threadSeed: NodeSeed = {
  id: "slack.thread",
  app: "slack",
  title: "Thread pane",
  group: "Conversation",
  pattern: "thread",
  description: "Keep a focused discussion beside its originating conversation.",
  purpose: "Keep a focused discussion beside its originating conversation.",
  states: ["default", "empty", "replying", "window-open"],
  elementNames: [
    "Thread pane",
    "Parent message",
    "Reply log",
    "Thread reply composer",
  ],
  sources: [
    {
      title: "Slack threads",
      url: "https://slack.com/help/articles/115000769927-Use-threads-to-organize-discussions",
    },
  ],
  implementation:
    "A thread remains associated with its originating message. Slack supports viewing a thread and opening it in a separate window; this specimen uses a docked pane.",
  notes: [],
};
