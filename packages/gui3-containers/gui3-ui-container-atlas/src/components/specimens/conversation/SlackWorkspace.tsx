import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";
import {
  Empty,
  Frame,
  Row,
  SearchSurface,
  surfaceState,
  Tool,
  type StateProps,
} from "./Parts";
import { SlackChannel } from "./SlackChannel";

export function SlackWorkspace(props: RenderProps) {
  const id = props.node.id;
  return (
    <Frame
      app="slack"
      title="Design workspace"
      location={
        id === "slack.search"
          ? "Search"
          : id === "slack.activity"
            ? "Activity"
            : "Home"
      }
    >
      {id === "slack.search" ? (
        <SearchSurface {...props} slack />
      ) : id === "slack.activity" ? (
        <SlackActivity {...props} />
      ) : ["slack.navigation", "slack.sidebar", "slack.section"].includes(
          id,
        ) ? (
        <SlackNavigation {...props} />
      ) : (
        <SlackChannel {...props} />
      )}
    </Frame>
  );
}

function SlackNavigation({ node, state, bind }: RenderProps) {
  const rail = node.id === "slack.navigation";
  const section = node.id === "slack.section";
  const activitySelected = rail && state === "selected";
  const slim = !rail && !section && state === "collapsed";
  const disclosureClosed = section && state === "collapsed";
  const expanded = state === "expanded";
  const chrome = (index: number) =>
    rail ? bind(index) : bind(index, "slack.navigation", index);
  return (
    <div className="cs-split">
      <div className="cs-rail" {...chrome(0)}>
        <div
          {...chrome(1)}
          className={`cs-railitem ${!activitySelected ? "cs-on" : ""} ${rail ? surfaceState(state) : ""}`}
        >
          <Icon name="home" />
          Home
          {rail && state === "hover" && (
            <span className="cs-rail-tip">Home</span>
          )}
        </div>
        <div className="cs-railitem">
          <Icon name="comment-discussion" />
          DMs
        </div>
        <div className={`cs-railitem ${activitySelected ? "cs-on" : ""}`}>
          <Icon name="bell" />
          Activity
          <b className="cs-count" {...chrome(2)}>
            3
          </b>
        </div>
        <div className="cs-railitem" {...chrome(3)}>
          <Icon name="ellipsis" />
          More
        </div>
      </div>
      {!slim && (
        <div className="cs-side" {...(rail ? {} : bind(0))}>
          <div className="cs-side-title">
            <b>{activitySelected ? "Activity" : "Home"}</b>
            <Tool icon="edit" part={!rail && !section ? bind(2) : undefined} />
          </div>
          {activitySelected ? (
            <>
              <Row icon="mention" label="Mentions" />
              <Row icon="comment" label="Threads" />
            </>
          ) : (
            <>
              <Row icon="comment-discussion" label="Threads" />
              <div
                className={`cs-section-label ${section ? surfaceState(state) : ""}`}
                {...(section ? bind(1) : {})}
              >
                <Icon
                  name={disclosureClosed ? "chevron-right" : "chevron-down"}
                />
                {section ? "Design team" : "Channels"}
                <span className="cs-end">
                  <Tool icon="ellipsis" part={!rail ? bind(3) : undefined} />
                </span>
              </div>
              {!disclosureClosed && (
                <>
                  <Row
                    part={!rail ? bind(section ? 2 : 1) : undefined}
                    icon="symbol-number"
                    label="design-system"
                    highlight={
                      section ? "cs-active" : `cs-active ${surfaceState(state)}`
                    }
                    end={
                      state === "hover" && !section ? (
                        <Icon name="ellipsis" />
                      ) : undefined
                    }
                  />
                  <Row
                    part={!rail ? bind(section ? 2 : 1) : undefined}
                    icon="symbol-number"
                    label="engineering"
                    highlight={state === "unread" ? "cs-emphasis" : ""}
                    end={
                      state === "unread" ? (
                        <b className="cs-badge">3</b>
                      ) : undefined
                    }
                  />
                  {expanded && (
                    <Row
                      part={bind(section ? 2 : 1)}
                      icon="symbol-number"
                      label="accessibility"
                    />
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}
      <div className="cs-content cs-context">
        {slim && (
          <div className="cs-inline" {...bind(0)}>
            <Tool icon="layout-sidebar-left" />
            <b>Show sidebar</b>
          </div>
        )}
        <h3>{activitySelected ? "Mentions" : "# design-system"}</h3>
        <p className="cs-muted">
          {activitySelected
            ? "Maya mentioned you in #design-system."
            : "Review notes and component updates"}
        </p>
        <div className="cs-rule" />
        <b>{activitySelected ? "Maya  ·  10:42" : "Maya Chen"}</b>
        <p>The keyboard focus review is ready.</p>
      </div>
    </div>
  );
}

function SlackActivity({ state, bind }: StateProps) {
  const dense = state === "dense";
  return (
    <div className={`cs-content ${dense ? "cs-dense" : ""}`} {...bind(0)}>
      <div className="cs-title">
        <h3>Activity</h3>
        <span className="cs-push">
          <Tool
            part={bind(2)}
            icon="filter"
            label={state === "unread" ? "Unread" : "All"}
          />
        </span>
      </div>
      {state === "empty" ? (
        <Empty
          icon="bell"
          title="You’re all caught up"
          detail="Mentions and thread replies will appear here."
        />
      ) : (
        <>
          <div className="cs-caption">Today</div>
          <Row
            part={bind(1)}
            icon="mention"
            label="Maya mentioned you"
            highlight={state === "unread" ? "cs-emphasis" : ""}
            end={
              <Tool
                icon={state === "unread" ? "mail" : "mail-read"}
                part={bind(3)}
              />
            }
          >
            {dense ? null : "#design-system · 10:42"}
          </Row>
          {state === "detailed" && (
            <div className="cs-quote">
              “Can you check the keyboard focus on the selected tree row?”
              <small>3 replies · View thread</small>
            </div>
          )}
          {state !== "unread" && (
            <Row
              part={bind(1)}
              icon="comment"
              label="Jamie replied to a thread"
              end="09:18"
            >
              {dense ? null : "#engineering"}
            </Row>
          )}
          {dense && (
            <Row
              part={bind(1)}
              icon="mention"
              label="Robin mentioned you"
              end="08:46"
            />
          )}
        </>
      )}
    </div>
  );
}
