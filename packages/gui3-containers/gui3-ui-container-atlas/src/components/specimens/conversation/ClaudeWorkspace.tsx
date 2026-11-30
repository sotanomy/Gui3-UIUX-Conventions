import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";
import {
  Empty,
  Frame,
  Row,
  surfaceState,
  Tool,
  type StateProps,
} from "./Parts";
import {
  ClaudeDiff,
  ClaudePermission,
  ClaudePlan,
  ClaudeTasks,
} from "./ClaudeReview";
import { ClaudePanel, ClaudePrompt, ClaudeTranscript } from "./ClaudeTerminal";

const surfaces = {
  "claude-code.sessions": ClaudeSessions,
  "claude-code.config": ClaudeConfig,
  "claude-code.plan": ClaudePlan,
  "claude-code.diff": ClaudeDiff,
  "claude-code.permission": ClaudePermission,
  "claude-code.task-list": ClaudeTasks,
  "claude-code.panel": ClaudePanel,
  "claude-code.prompt": ClaudePrompt,
  "claude-code.terminal-prompt": ClaudePrompt,
  "claude-code.transcript": ClaudeTranscript,
};
export function ClaudeWorkspace(props: RenderProps) {
  const id = props.node.id as keyof typeof surfaces;
  const terminal = [
    "claude-code.terminal-prompt",
    "claude-code.transcript",
    "claude-code.config",
    "claude-code.task-list",
  ].includes(id);
  const Surface = surfaces[id] ?? ClaudePanel;
  return (
    <Frame
      app="claude"
      title="Claude Code"
      location={terminal ? "Terminal · ~/ui-atlas" : "Workspace · ui-atlas"}
    >
      <Surface {...props} />
    </Frame>
  );
}

function ClaudeSessions({ state, bind }: StateProps) {
  const filtered = state === "filtered",
    empty = state === "empty";
  return (
    <div className="cs-content" {...bind(0)}>
      <div className="cs-title">
        <h3>Sessions</h3>
        <span className="cs-push">
          <Tool
            part={bind(2)}
            icon="add"
            label="New session"
            look="cs-outline"
          />
        </span>
      </div>
      <div className="cs-field">
        <Icon name="search" />
        {filtered ? "inspector" : "Search sessions"}
      </div>
      {empty ? (
        <Empty
          icon="history"
          title="No sessions yet"
          detail="Start a session in this workspace."
        />
      ) : (
        <>
          <div className="cs-caption">
            {filtered ? "1 matching session" : "Recent"}
          </div>
          <Row
            part={bind(1)}
            icon="comment"
            label="Inspector focus review"
            highlight={state === "selected" ? "cs-active" : surfaceState(state)}
            end={
              state === "hover" ? (
                <Tool part={bind(3)} icon="ellipsis" />
              ) : state === "selected" ? (
                <Icon name="check" />
              ) : (
                "10:42"
              )
            }
          >
            ui-atlas · main
          </Row>
          {!filtered && (
            <Row
              part={bind(1)}
              icon="comment"
              label="Update sidebar icons"
              end="Mon"
            >
              ui-atlas · design
            </Row>
          )}
        </>
      )}
    </div>
  );
}

function ClaudeConfig({ state, bind }: StateProps) {
  const changed = state === "changed",
    error = state === "error";
  return (
    <div className="cs-content">
      <div className="cs-sheet cs-cl-panel" {...bind(0)}>
        <div className="cs-title">
          <Icon name="settings-gear" />
          <h3>Configuration</h3>
        </div>
        <div className="cs-caption">Session preference</div>
        <label className="cs-label">Default permission mode</label>
        <div
          className={`cs-field ${surfaceState(state)} ${error ? "cs-invalid" : ""}`}
          {...bind(1)}
        >
          {error ? "review-only" : changed ? "Accept edits" : "Default"}
          <Icon name="chevron-down" />
        </div>
        {error ? (
          <div className="cs-error-text">
            Unknown mode. Choose a listed permission mode.
          </div>
        ) : (
          <p className="cs-muted">
            {changed
              ? "Unsaved change"
              : "Controls how edit requests are reviewed."}
          </p>
        )}
        <div className="cs-actions">
          <Tool part={bind(2)} icon="close" label="Cancel" />
          <Tool
            part={bind(3)}
            look={changed ? "cs-primary" : "cs-disabled"}
            icon="check"
            label="Apply"
          />
        </div>
      </div>
    </div>
  );
}
