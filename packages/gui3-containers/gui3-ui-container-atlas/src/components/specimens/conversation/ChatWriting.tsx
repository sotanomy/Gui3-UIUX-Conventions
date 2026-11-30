import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";
import { Empty, Row, surfaceState, Tool, type StateProps } from "./Parts";

export function ChatCanvas({ node, state, bind }: RenderProps) {
  const toolbar = node.id === "chatgpt.canvas-toolbar",
    preview = state === "preview";
  const canvasPart = (index: number) => bind(index, "chatgpt.canvas", index);
  const toolbarPart = (index: number) =>
    bind(index, "chatgpt.canvas-toolbar", index);
  return (
    <div className="cs-canvas" {...canvasPart(0)}>
      <div className="cs-canvas-tools" {...toolbarPart(0)}>
        <Icon name="file-text" />
        <b>focus-review.md</b>
        <span className="cs-push" />
        <Tool
          part={toolbarPart(1)}
          icon="copy"
          look={toolbar ? surfaceState(state) : ""}
        />
        <Tool
          icon="open-preview"
          part={toolbarPart(2)}
          look={preview ? "cs-active" : ""}
        />
        <Tool
          icon="ellipsis"
          part={toolbarPart(3)}
          look={state === "overflow" ? "cs-active" : ""}
        />
        {toolbar && state === "hover" && (
          <span className="cs-tip">Copy document</span>
        )}
        {state === "overflow" && (
          <div className="cs-menu cs-menu-top">
            <Row icon="history" label="Version history" />
            <Row icon="export" label="Export document" />
          </div>
        )}
      </div>
      <div className="cs-document" {...canvasPart(1)}>
        <small {...canvasPart(3)}>
          {preview ? "Document preview" : "UI Design Atlas / Review notes"}
        </small>
        <h3>Keyboard focus review</h3>
        {preview ? (
          <>
            <p>Navigate the controls in order.</p>
            <ul>
              <li>Focus the activity icon.</li>
              <li>Open the inspector.</li>
            </ul>
          </>
        ) : (
          <>
            <p>Navigate the controls in order.</p>
            <p>
              {state === "selected-text" ? (
                <mark>Focus the activity icon.</mark>
              ) : (
                "Focus the activity icon."
              )}
            </p>
            <p>
              {state === "editing" ? (
                <>
                  Open the inspector with Enter.
                  <i className="cs-caret" />
                </>
              ) : (
                "Open the inspector."
              )}
            </p>
            {state === "selected-text" && (
              <div className="cs-inline cs-selection-tools" {...canvasPart(2)}>
                <Icon name="comment" />
                Ask ChatGPT
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function ChatConversation({ node, state, bind }: RenderProps) {
  const log = node.id === "chatgpt.conversation",
    tools = node.id === "chatgpt.tools";
  return (
    <div className="cs-chat-sheet">
      {log && state === "empty" ? (
        <Empty
          part={bind(0)}
          icon="comment-discussion"
          title="Start a conversation"
          detail="What would you like to work on?"
        />
      ) : (
        <div className="cs-chat-log" {...bind(0, "chatgpt.conversation", 0)}>
          <div className="cs-bubble">Review the keyboard behavior.</div>
          {log && state === "loading" ? (
            <div className="cs-inline cs-muted" role="status">
              <Icon name="loading" />
              Thinking…
            </div>
          ) : (
            <div {...bind(1, "chatgpt.conversation", 1)}>
              <b>ChatGPT</b>
              <p>
                {log && state === "streaming" ? (
                  <>
                    Keep focus on the invoking control
                    <i className="cs-caret" />
                  </>
                ) : (
                  "After dismissal, return focus to the control that opened the menu."
                )}
              </p>
              {(!log || state === "default") && (
                <div
                  className="cs-inline"
                  {...bind(2, "chatgpt.conversation", 2)}
                >
                  <Tool icon="copy" />
                  <Tool icon="thumbsup" />
                  <Tool icon="thumbsdown" />
                </div>
              )}
            </div>
          )}
          {log && state === "streaming" && (
            <div className="cs-jump">
              <Tool part={bind(3)} icon="arrow-down" label="Latest" />
            </div>
          )}
        </div>
      )}
      <Prompt
        state={state}
        bind={bind}
        tools={tools}
        composer={node.id === "chatgpt.composer"}
        busy={log && ["streaming", "loading"].includes(state)}
      />
    </div>
  );
}

function Prompt({
  state,
  bind,
  tools,
  composer,
  busy,
}: StateProps & { tools: boolean; composer: boolean; busy: boolean }) {
  const open = tools
    ? ["open", "hover", "focus"].includes(state)
    : composer && state === "tools-open";
  const prompt =
    composer && state === "draft"
      ? "Check the focus order in the sidebar."
      : composer && state === "default"
        ? "Review the inspector."
        : "";
  const ref = (i: number) => bind(i, "chatgpt.composer", i);
  return (
    <div
      className={`cs-composer cs-round ${composer ? surfaceState(state) : ""}`}
      {...ref(0)}
    >
      {composer && state === "attachment" && (
        <span className="cs-chip" {...ref(2)}>
          <Icon name="file-code" />
          focus-review.md
          <Icon name="close" />
        </span>
      )}
      <div className={`cs-input ${!prompt ? "cs-muted" : ""}`} {...ref(1)}>
        {composer && state === "focused" && <i className="cs-caret" />}
        {prompt || "Ask anything"}
      </div>
      <div className="cs-inline">
        <Tool
          icon="add"
          part={tools && !open ? bind(0) : ref(2)}
          label="Tools"
          look={
            open
              ? "cs-active"
              : tools && state === "default"
                ? "cs-outline"
                : ""
          }
        />
        {tools && state === "default" && (
          <span className="cs-muted cs-shortcut">Add files and tools</span>
        )}
        <span className="cs-push">
          <Tool
            icon={busy ? "debug-stop" : "arrow-up"}
            part={ref(3)}
            look={
              !busy && !prompt && state !== "attachment"
                ? "cs-disabled"
                : "cs-primary"
            }
          />
        </span>
      </div>
      {open && (
        <div
          className="cs-menu cs-menu-composer"
          {...bind(0, "chatgpt.tools", 0)}
        >
          <Row
            icon="globe"
            label="Web search"
            part={bind(1, "chatgpt.tools", 1)}
            highlight={tools ? surfaceState(state) : ""}
            end={<span {...bind(2, "chatgpt.tools", 2)}>Available</span>}
          />
          <Row
            icon="file-text"
            label="Canvas"
            part={bind(3, "chatgpt.tools", 3)}
          />
        </div>
      )}
    </div>
  );
}
