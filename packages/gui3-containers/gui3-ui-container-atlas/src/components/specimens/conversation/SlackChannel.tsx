import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";
import { Empty, Row, surfaceState, Tool, type StateProps } from "./Parts";

function Message({
  name = "Maya Chen",
  children,
}: {
  name?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="cs-message">
      <span className="cs-avatar">{name.slice(0, 1)}</span>
      <div>
        <b>{name}</b> <small>10:42</small>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function SlackChannel(props: RenderProps) {
  const { node, state, bind } = props;
  const thread = node.id === "slack.thread",
    header = node.id === "slack.header";
  return (
    <div className="cs-channel-view">
      <div className="cs-channel-head" {...(header ? bind(0) : {})}>
        <div className="cs-title">
          <h3 {...(header ? bind(1) : {})}># design-system</h3>
          <span className="cs-push">
            <Tool
              part={header ? bind(3) : undefined}
              icon="ellipsis"
              look={header ? surfaceState(state) : ""}
            />
          </span>
        </div>
        <div className="cs-filter" {...(header ? bind(2) : {})}>
          <b>Messages</b>
          <span>Files</span>
          <span>Pins</span>
        </div>
        {header && state === "hover" && (
          <span className="cs-tip">More channel actions</span>
        )}
        {header && state === "overflow" && (
          <div className="cs-menu cs-menu-top">
            <Row icon="info" label="Channel details" />
            <Row icon="bell" label="Notifications" />
            <Row icon="link" label="Copy channel link" />
          </div>
        )}
      </div>
      {thread ? (
        <Thread {...props} />
      ) : node.id === "slack.composer" ? (
        <div className="cs-message-body">
          <Message>Can you share the review notes?</Message>
          <SlackComposer {...props} />
        </div>
      ) : (
        <MessageLog {...props} />
      )}
    </div>
  );
}

function MessageLog({ node, state, bind }: RenderProps) {
  const log = node.id === "slack.messages",
    actions = node.id === "slack.message-actions";
  const toolbar = actions
    ? state !== "default"
    : log && ["hover", "focus"].includes(state);
  const actionPart = (n: number) =>
    actions ? bind(n) : bind(n, "slack.message-actions", n);
  return (
    <div className="cs-message-body" {...(log ? bind(0) : {})}>
      {log && state === "empty" ? (
        <Empty
          icon="comment-discussion"
          title="Welcome to #design-system"
          detail="Start the first conversation in this channel."
        />
      ) : log && state === "loading" ? (
        <div className="cs-loading" role="status">
          <Icon name="loading" />
          Loading channel history…
          <div className="cs-skeleton" />
          <div className="cs-skeleton" />
        </div>
      ) : (
        <>
          <div className="cs-date">Today</div>
          {log && state === "unread" && (
            <div className="cs-new">New messages</div>
          )}
          <div
            className={`cs-message-wrap ${toolbar ? "cs-hover" : ""} ${log && state === "focus" ? "cs-focus" : ""}`}
            {...(log ? bind(1) : {})}
          >
            <Message>
              The updated keyboard focus states are ready to review.
            </Message>
            {toolbar && (
              <div
                className="cs-actionbar"
                {...(log ? bind(2) : actionPart(0))}
              >
                <Tool
                  icon="smiley"
                  part={actionPart(1)}
                  look={actions ? surfaceState(state) : ""}
                />
                <Tool icon="comment" part={actionPart(2)} />
                <Tool
                  icon="ellipsis"
                  part={actionPart(3)}
                  look={state === "menu-open" ? "cs-active" : ""}
                />
              </div>
            )}
            {actions && state === "hover" && (
              <span className="cs-tip">Add reaction</span>
            )}
            {actions && state === "menu-open" && (
              <div className="cs-menu cs-menu-top">
                <Row icon="bookmark" label="Save for later" />
                <Row icon="mail" label="Mark unread" />
                <Row icon="link" label="Copy message link" />
              </div>
            )}
            {actions && state === "default" && (
              <div className="cs-threadlink" {...bind(0, "slack.messages", 1)}>
                3 replies
              </div>
            )}
          </div>
          {log && state === "unread" && (
            <div className="cs-inline cs-jump" {...bind(3)}>
              <Icon name="arrow-down" />
              Jump to latest
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SlackComposer({ state, bind }: StateProps) {
  const empty = state === "empty" || state === "focused",
    sending = state === "sending";
  return (
    <div {...bind(0)} className={`cs-composer ${surfaceState(state)}`}>
      <div className="cs-format">
        <b>B</b>
        <i>I</i>
        <u>U</u>
        <Icon name="link" />
        <Icon name="list-unordered" />
      </div>
      {state === "attachment" && (
        <div className="cs-chip" {...bind(2)}>
          <Icon name="file-pdf" />
          focus-review.pdf<small>148 KB</small>
        </div>
      )}
      <div {...bind(1)} className={`cs-input ${empty ? "cs-muted" : ""}`}>
        {state === "focused" && <i className="cs-caret" />}
        {empty
          ? "Message #design-system"
          : state === "draft"
            ? "The arrow keys now move focus between rows."
            : "Here are the review notes."}
      </div>
      <div className="cs-inline">
        <Tool icon="add" part={bind(2)} />
        <Tool icon="mention" />
        <span className="cs-push">
          <Tool
            icon={sending ? "loading" : "send"}
            label={sending ? "Sending…" : undefined}
            part={bind(3)}
            look={empty ? "cs-disabled" : "cs-primary"}
          />
        </span>
      </div>
    </div>
  );
}

function Thread({ state, bind }: StateProps) {
  const detached = state === "window-open";
  return (
    <div className={`cs-thread-host ${detached ? "cs-detached" : ""}`}>
      <div className="cs-thread" {...bind(0)}>
        <div className="cs-title">
          <h4>{detached ? "# design-system · Thread" : "Thread"}</h4>
          <span className="cs-push">
            <Icon name={detached ? "chrome-restore" : "link-external"} />
          </span>
        </div>
        <div {...bind(1)}>
          <Message>Can we include keyboard focus?</Message>
        </div>
        <div {...bind(2)} className="cs-replies">
          {state === "empty" ? (
            <span className="cs-muted">No replies yet</span>
          ) : (
            <Row icon="reply" label="Jamie · Yes, it’s in the review." />
          )}
        </div>
        <div
          className={`cs-field ${state === "replying" ? "cs-focus" : ""}`}
          {...bind(3)}
        >
          {state === "replying" ? "I’ll check the contrast." : "Reply…"}
          {state === "replying" && <i className="cs-caret" />}
          <span className="cs-push">
            <Icon name="send" />
          </span>
        </div>
      </div>
    </div>
  );
}
