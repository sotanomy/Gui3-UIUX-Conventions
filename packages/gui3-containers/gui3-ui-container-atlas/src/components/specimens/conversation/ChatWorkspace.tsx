import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";
import { Empty, Frame, Row, SearchSurface, surfaceState, Tool } from "./Parts";
import { ChatCanvas, ChatConversation } from "./ChatWriting";

export function ChatWorkspace(props: RenderProps) {
  const { node, state } = props;
  const search = node.id === "chatgpt.search",
    sources = node.id === "chatgpt.project-sources";
  return (
    <Frame
      app="gpt"
      title="ChatGPT"
      location={
        sources
          ? "UI Design Atlas"
          : node.id.includes("canvas")
            ? "Canvas"
            : "Workspace"
      }
    >
      {search && state !== "closed" ? (
        <SearchSurface {...props} />
      ) : sources ? (
        <ProjectSources {...props} />
      ) : node.id.includes("canvas") ? (
        <ChatCanvas {...props} />
      ) : search ||
        ["chatgpt.sidebar", "chatgpt.projects"].includes(node.id) ? (
        <History {...props} />
      ) : (
        <ChatConversation {...props} />
      )}
    </Frame>
  );
}

function History({ node, state, bind }: RenderProps) {
  const projects = node.id === "chatgpt.projects",
    history = node.id === "chatgpt.sidebar",
    collapsed = history && state === "collapsed";
  return (
    <div className="cs-split">
      <div
        className={`cs-side cs-history ${collapsed ? "cs-slim" : ""}`}
        {...(history ? bind(0) : {})}
      >
        <div className="cs-side-title">
          <Tool icon="layout-sidebar-left" />
          {!collapsed && <b>Workspace</b>}
        </div>
        <Row
          icon="edit"
          label={collapsed ? "" : "New chat"}
          part={history ? bind(2) : undefined}
        />
        <Row
          icon="search"
          label={collapsed ? "" : "Search chats"}
          part={bind(1, "chatgpt.search", 1)}
          highlight={node.id === "chatgpt.search" ? "cs-active" : ""}
        />
        {!collapsed && (
          <>
            <div className="cs-caption">Projects</div>
            <div {...(projects ? bind(0) : {})}>
              {projects && state === "empty" ? (
                <Row icon="add" label="Create a project" part={bind(3)} />
              ) : (
                <>
                  <Row
                    icon="folder"
                    part={projects ? bind(1) : undefined}
                    label="UI Design Atlas"
                    highlight={
                      projects
                        ? state === "selected"
                          ? "cs-active"
                          : surfaceState(state)
                        : ""
                    }
                    end={
                      projects && state === "hover" ? (
                        <Tool icon="ellipsis" part={bind(3)} />
                      ) : (
                        <Tool
                          icon={
                            projects && state === "selected"
                              ? "chevron-down"
                              : "chevron-right"
                          }
                          part={projects ? bind(2) : undefined}
                        />
                      )
                    }
                  />
                  {projects && state === "selected" && (
                    <div className="cs-indent">
                      <Row icon="comment" label="Keyboard review" />
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="cs-caption">Recent chats</div>
            <Row
              part={history ? bind(1) : undefined}
              label="Keyboard review"
              highlight={history ? surfaceState(state) : ""}
              end={
                history && state === "hover" ? (
                  <Tool icon="ellipsis" part={bind(3)} />
                ) : undefined
              }
            />
            <Row part={history ? bind(1) : undefined} label="Icon inventory" />
            {history && state === "expanded" && (
              <>
                <Row label="Timeline controls" part={bind(1)} />
                <Row label="Inspector notes" part={bind(1)} />
              </>
            )}
          </>
        )}
      </div>
      <div className="cs-content cs-context">
        <h3>
          {projects && state === "selected"
            ? "UI Design Atlas"
            : "Keyboard review"}
        </h3>
        <p className="cs-muted">
          {projects && state === "selected"
            ? "Project chats and files"
            : "Conversation"}
        </p>
        <div className="cs-rule" />
        <p>How should focus move through the inspector?</p>
      </div>
    </div>
  );
}

function ProjectSources({ state, bind }: RenderProps) {
  return (
    <div {...bind(0)} className="cs-content">
      <div className="cs-title">
        <h3>Project sources</h3>
        <span className="cs-push">
          <Tool
            part={bind(2)}
            icon="add"
            label="Add source"
            look="cs-outline"
          />
        </span>
      </div>
      <div className="cs-rule" />
      {state === "empty" ? (
        <Empty
          icon="files"
          title="No sources yet"
          detail="Add files for conversations in this project."
        />
      ) : state === "loading" ? (
        <div role="status" className="cs-loading">
          <Icon name="loading" />
          Loading sources…
          <div className="cs-skeleton" />
          <div className="cs-skeleton" />
        </div>
      ) : state === "error" ? (
        <div className="cs-error">
          <Icon name="warning" />
          <b>Couldn’t load sources</b>
          <p>Check your connection and try again.</p>
          <span className="cs-tool cs-outline">Retry</span>
        </div>
      ) : (
        <>
          <Row
            icon="file-text"
            label="focus-review.md"
            end={<Tool icon="ellipsis" part={bind(3)} />}
            part={bind(1)}
          >
            Markdown · 4 KB
          </Row>
          <Row
            icon="file-pdf"
            label="icon-inventory.pdf"
            end={<Tool icon="ellipsis" part={bind(3)} />}
            part={bind(1)}
          >
            PDF · 148 KB
          </Row>
        </>
      )}
    </div>
  );
}
