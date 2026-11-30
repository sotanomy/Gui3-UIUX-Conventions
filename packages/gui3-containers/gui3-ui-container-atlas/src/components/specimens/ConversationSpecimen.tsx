import type { RenderProps } from "./ContainerSpecimen";
import { SlackWorkspace } from "./conversation/SlackWorkspace";
import { ChatWorkspace } from "./conversation/ChatWorkspace";
import { ClaudeWorkspace } from "./conversation/ClaudeWorkspace";

export function ConversationSpecimen(props: RenderProps) {
  if (props.node.app === "slack") return <SlackWorkspace {...props} />;
  if (props.node.app === "chatgpt") return <ChatWorkspace {...props} />;
  return <ClaudeWorkspace {...props} />;
}
