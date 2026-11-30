import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";
import { Empty, Row, surfaceState, Tool, type StateProps } from "./Parts";

export function ClaudePanel({ state, bind }: StateProps) {
  const busy = state === "loading";
  return (
    <div className="cs-content" {...bind(0)}>
      <div className="cs-title">
        <Icon name="comment-discussion" />
        <h3>Conversation</h3>
        <span className="cs-push">
          <Tool part={bind(3)} icon="ellipsis" />
        </span>
      </div>
      {state === "empty" ? (
        <Empty
          icon="comment"
          title="New session"
          detail="Ask a question about this workspace."
        />
      ) : (
        <>
          <div className="cs-bubble">Review the view contribution.</div>
          <div {...bind(1)}>
            <b>Claude</b>
            <p>
              {busy
                ? "Inspecting the workspace…"
                : state === "error"
                  ? "I couldn’t read the extension manifest."
                  : "The activity icon is declared in the extension manifest."}
            </p>
            <div
              {...bind(2)}
              className={`cs-inset cs-inline ${state === "error" ? "cs-error-text" : ""}`}
            >
              <Icon
                name={busy ? "loading" : state === "error" ? "warning" : "pass"}
              />
              {state === "error"
                ? "Read failed · package.json"
                : "Read · package.json"}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function ClaudePrompt({ node, state, bind }: RenderProps) {
  const terminal = node.id === "claude-code.terminal-prompt";
  const search = state === "history-search",
    options = state === "command-completion" || state === "mention-open";
  const text: Record<string, string> = {
    default: "Review the view contribution.",
    empty: terminal ? "Enter a request" : "Ask about this workspace",
    focused: "Ask about this workspace",
    draft: "Review keyboard focus in the Activity Bar.",
    editing: "Check the selected icon",
    "mention-open": "@src/",
    "command-completion": "/co",
    "history-search": "focus",
    attachment: "Inspect the attached file.",
  };
  return (
    <div
      className={`cs-content cs-prompt-area ${terminal ? "cs-terminal" : ""}`}
      {...bind(0)}
    >
      <div className="cs-session-head">
        <small>{terminal ? "~/ui-atlas" : "ui-atlas / main"}</small>
        <h3>{terminal ? "Terminal" : "Workspace request"}</h3>
      </div>
      {search && (
        <div className="cs-inset">
          <small>Previous request</small>Verify the focus ring in the inspector.
        </div>
      )}
      <div className={`cs-prompt-box ${surfaceState(state)}`}>
        {state === "attachment" && (
          <div className="cs-chip" {...bind(2)}>
            <Icon name="file-code" />
            extension.ts
          </div>
        )}
        <div
          className={`cs-input ${["focused", "empty"].includes(state) ? "cs-muted" : ""}`}
          {...bind(1)}
        >
          {terminal && (
            <b className="cs-prompt-symbol">{search ? "search" : "❯"} </b>
          )}
          {text[state]}
          {[
            "focused",
            "editing",
            "draft",
            "history-search",
            "mention-open",
            "command-completion",
          ].includes(state) && <i className="cs-caret" />}
        </div>
        {!terminal && (
          <div className="cs-inline">
            <Tool part={bind(2)} icon="mention" label="Mention file" />
            <span className="cs-push">
              <Tool
                part={bind(3)}
                icon="arrow-up"
                look={
                  ["focused", "empty"].includes(state)
                    ? "cs-disabled"
                    : "cs-primary"
                }
              />
            </span>
          </div>
        )}
      </div>
      {options && (
        <div className="cs-completion" {...bind(2)}>
          {(terminal
            ? [
                ["/compact", "Summarize the conversation"],
                ["/config", "Session preferences"],
              ]
            : [
                ["extension.ts", "src/"],
                ["activity.ts", "src/views/"],
              ]
          ).map(([name, hint], i) => (
            <Row
              key={name}
              icon={terminal ? "terminal" : "file-code"}
              label={name}
              end={hint}
              highlight={i === 0 ? "cs-active" : ""}
            />
          ))}
        </div>
      )}
      {terminal && (
        <div className="cs-terminal-status" {...bind(3)}>
          {search
            ? "History search · Esc to exit"
            : options
              ? "↑↓ to choose · Tab to complete"
              : "Prompt mode · ? for shortcuts"}
        </div>
      )}
    </div>
  );
}

export function ClaudeTranscript({ state, bind }: StateProps) {
  return (
    <div className="cs-content cs-terminal" {...bind(0)}>
      <div className="cs-title">
        <Icon name="terminal" />
        <h3>Transcript</h3>
      </div>
      <div className="cs-prompt-box">❯ Review the view contribution.</div>
      {state === "scrolling" && (
        <div className="cs-scroll-hint">
          <Icon name="arrow-up" /> Earlier output
        </div>
      )}
      <Row
        icon={state === "collapsed" ? "chevron-right" : "chevron-down"}
        part={bind(1)}
        label={state === "collapsed" ? "2 tool calls" : "Read · package.json"}
        end="done"
      />
      {state !== "collapsed" && (
        <div className="cs-indent">
          <code {...bind(2)}>package.json</code>
          <p>
            {state === "expanded"
              ? "contributes.viewsContainers.activitybar → analyzer"
              : state === "scrolling"
                ? "Reading the view contribution…"
                : "Found one Activity Bar contribution."}
          </p>
          {state === "expanded" && (
            <pre>id analyzer{"\n"}icon media/activity.svg</pre>
          )}
        </div>
      )}
      <div className="cs-terminal-status" {...bind(3)}>
        {state === "scrolling"
          ? "↓ Jump to latest output"
          : "Command completed"}
      </div>
    </div>
  );
}
