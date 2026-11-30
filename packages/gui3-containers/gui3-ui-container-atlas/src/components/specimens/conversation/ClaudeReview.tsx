import { Icon } from "../../Icon";
import { Row, Tool, type StateProps } from "./Parts";

export function ClaudeDiff({ state, bind }: StateProps) {
  const settled = state === "accepted" || state === "rejected";
  return (
    <div className="cs-content" {...bind(0)}>
      <div className="cs-title">
        <Icon name="diff" />
        <h3>extension.ts</h3>
        <span className="cs-push cs-muted" {...bind(2)}>
          1 of 1 <Icon name="chevron-up" />
          <Icon name="chevron-down" />
        </span>
      </div>
      <div
        className={`cs-diff ${state === "selected" ? "cs-focus" : ""}`}
        {...bind(1)}
      >
        <div>
          <span>17</span>
          <code>export const activity = &#123;</code>
        </div>
        {state !== "accepted" && (
          <div className={settled ? "" : "cs-minus"}>
            <span>{settled ? "18" : "−"}</span>
            <code> icon: "graph",</code>
          </div>
        )}
        {state !== "rejected" && (
          <div className={settled ? "cs-applied" : "cs-plus"}>
            <span>{settled ? "18" : "+"}</span>
            <code> icon: "pulse",</code>
          </div>
        )}
        <div>
          <span>19</span>
          <code>&#125;</code>
        </div>
      </div>
      <div className="cs-actions" {...bind(3)}>
        {settled ? (
          <span className="cs-inline">
            <Icon name={state === "accepted" ? "check" : "discard"} />
            {state === "accepted" ? "Change accepted" : "Change rejected"}
          </span>
        ) : (
          <>
            <span className="cs-tool cs-outline">Reject</span>
            <span className="cs-tool cs-primary">Accept change</span>
          </>
        )}
      </div>
    </div>
  );
}

export function ClaudePlan({ state, bind }: StateProps) {
  const edit = state === "editing",
    approved = state === "accepted";
  return (
    <div className="cs-content" {...bind(0)}>
      <div className="cs-title">
        <Icon name="list-ordered" />
        <h3>Proposed plan</h3>
      </div>
      <div className="cs-caption">Activity icon review</div>
      <Row
        icon={approved ? "pass" : "circle-outline"}
        part={bind(1)}
        label="Inspect the contributed view container."
      />
      <div className={edit ? "cs-field cs-focus" : ""} {...bind(1)}>
        {edit ? (
          <>
            Update the icon and verify keyboard focus.
            <i className="cs-caret" />
          </>
        ) : (
          <Row
            icon={approved ? "pass" : "circle-outline"}
            label="Update the icon and run checks."
          />
        )}
      </div>
      <div className="cs-actions">
        {approved ? (
          <span className="cs-inline" {...bind(3)}>
            <Icon name="check" />
            Plan accepted
          </span>
        ) : (
          <>
            <Tool
              icon={edit ? "save" : "edit"}
              label={edit ? "Save edit" : "Edit plan"}
              part={bind(2)}
            />
            <Tool
              icon="check"
              label="Accept plan"
              part={bind(3)}
              look={edit ? "cs-disabled" : "cs-primary"}
            />
          </>
        )}
      </div>
    </div>
  );
}

export function ClaudePermission({ state, bind }: StateProps) {
  const resolved = state === "approved" || state === "denied";
  return (
    <div className="cs-content" {...bind(0)}>
      <div className="cs-sheet cs-cl-panel">
        <div className="cs-title">
          <Icon
            name={
              resolved
                ? state === "approved"
                  ? "check"
                  : "circle-slash"
                : "shield"
            }
          />
          <h3>
            {resolved
              ? state === "approved"
                ? "Permission granted"
                : "Permission denied"
              : "Allow this edit?"}
          </h3>
        </div>
        <div {...bind(1)} className="cs-inset">
          <small>Requested action</small>
          <code>Edit · src/extension.ts</code>
        </div>
        <p>
          {resolved
            ? state === "approved"
              ? "Claude can apply the requested change."
              : "The file was left unchanged."
            : state === "pending"
              ? "Waiting for your decision before continuing."
              : "Replace the activity icon in the extension contribution."}
        </p>
        {!resolved && (
          <div className="cs-actions">
            <Tool icon="close" label="Deny" part={bind(2)} look="cs-outline" />
            <Tool
              icon="check"
              label="Allow once"
              part={bind(3)}
              look={state === "pending" ? "cs-primary cs-focus" : "cs-primary"}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function ClaudeTasks({ state, bind }: StateProps) {
  const running = state === "running",
    done = state === "complete";
  const tasks = [
    ["Read the manifest", "package.json"],
    ["Update the icon", "src/extension.ts"],
    ["Verify keyboard focus", "Activity Bar"],
  ];
  return (
    <div className="cs-content cs-terminal" {...bind(0)}>
      <div className="cs-title">
        <Icon name="checklist" />
        <h3>Tasks</h3>
        <span className="cs-push">{done ? 3 : running ? 1 : 0} / 3</span>
      </div>
      {tasks.map(([title, detail], i) => (
        <div
          key={title}
          className={`cs-task ${running && i === 1 ? "cs-active" : ""}`}
          {...bind(1)}
        >
          <span {...bind(2)}>
            <Icon
              name={
                done || (running && i === 0)
                  ? "pass"
                  : running && i === 1
                    ? "loading"
                    : "circle-outline"
              }
            />
          </span>
          <b>{title}</b>
          <small {...bind(3)}>{detail}</small>
        </div>
      ))}
      <div className="cs-terminal-status">
        {done
          ? "All tasks complete"
          : running
            ? "Updating the extension contribution…"
            : "Waiting to start"}
      </div>
    </div>
  );
}
