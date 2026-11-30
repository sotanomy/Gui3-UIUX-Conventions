import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";

export type StateProps = Pick<RenderProps, "bind" | "state">;
export type PartProps = HTMLAttributes<HTMLElement>;

export function Frame({
  app,
  title,
  location,
  children,
}: {
  app: string;
  title: string;
  location: string;
  children: ReactNode;
}) {
  return (
    <div className={`cs-frame cs-${app}`}>
      <div className="cs-hostbar">
        <span className="cs-appmark">
          <Icon
            name={
              app === "slack"
                ? "mention"
                : app === "gpt"
                  ? "comment-discussion"
                  : "terminal"
            }
          />
        </span>
        <strong>{title}</strong>
        <span className="cs-path">{location}</span>
      </div>
      <div className="cs-body">{children}</div>
    </div>
  );
}

export function Row({
  icon,
  label,
  end,
  highlight = "",
  part,
  children,
}: {
  icon?: string;
  label: ReactNode;
  end?: ReactNode;
  highlight?: string;
  part?: PartProps;
  children?: ReactNode;
}) {
  return (
    <div {...part} className={`cs-row ${highlight}`}>
      {icon && <Icon name={icon} />}
      <span className="cs-row-text">
        {label}
        {children && <small>{children}</small>}
      </span>
      {end && <span className="cs-end">{end}</span>}
    </div>
  );
}

export function Empty({
  icon,
  title,
  detail,
  part,
}: {
  icon: string;
  title: string;
  detail: string;
  part?: PartProps;
}) {
  return (
    <div className="cs-empty" {...part}>
      <Icon name={icon} />
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  );
}

export function surfaceState(state: string) {
  return state === "hover"
    ? "cs-hover"
    : ["focus", "focused"].includes(state)
      ? "cs-focus"
      : "";
}

export function Tool({
  icon,
  part,
  label,
  look = "",
}: {
  icon: string;
  part?: PartProps;
  label?: string;
  look?: string;
}) {
  return (
    <span {...part} className={`cs-tool ${look}`}>
      <Icon name={icon} />
      {label}
    </span>
  );
}

export function SearchSurface({
  state,
  bind,
  slack = false,
}: StateProps & { slack?: boolean }) {
  const results = state === "results";
  const empty = state === "empty";
  return (
    <div className="cs-content">
      <div className="cs-sheet" {...bind(0)}>
        <div className={`cs-field ${surfaceState(state)}`} {...bind(1)}>
          <Icon name="search" />
          {results
            ? "focus ring"
            : empty
              ? "intrinsic probe"
              : slack
                ? "Search this workspace"
                : "Search chats"}
          {state === "focused" && <i className="cs-caret" />}
          <kbd>Esc</kbd>
        </div>
        <div className="cs-filter" {...bind(3)}>
          <b>All</b>
          <span>{slack ? "Messages" : "Chats"}</span>
          <span>{slack ? "Files" : "Projects"}</span>
        </div>
        {empty ? (
          <Empty
            icon="search"
            title="No results"
            detail="Try a different search term."
          />
        ) : (
          <>
            <div className="cs-caption">{results ? "2 results" : "Recent"}</div>
            <Row
              part={bind(2)}
              icon={results ? "comment" : "history"}
              label={
                results ? (
                  <>
                    Review the <mark>focus ring</mark>
                  </>
                ) : (
                  "Component inventory"
                )
              }
              end={results ? "Today" : undefined}
            />
            <Row
              part={bind(2)}
              icon={results ? "comment" : "history"}
              label={
                results ? (
                  <>
                    <mark>Focus ring</mark> on selected rows
                  </>
                ) : (
                  "Workspace review"
                )
              }
              end={results ? "Mon" : undefined}
            />
          </>
        )}
      </div>
    </div>
  );
}
