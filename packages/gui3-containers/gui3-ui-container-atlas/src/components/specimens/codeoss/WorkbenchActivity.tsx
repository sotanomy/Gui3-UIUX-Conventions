import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

const activities = [
  ["files", "Explorer"],
  ["search", "Search"],
  ["source-control", "Source Control"],
  ["debug-alt", "Run and Debug"],
  ["extensions", "Extensions"],
];

export function WorkbenchActivity({ node, state, bind }: RenderProps) {
  const target = node.id === "codeoss.activity-bar";
  if (target && state === "hidden") return null;
  const active =
    target && state === "active"
      ? 3
      : node.id === "codeoss.view-container" && state === "unselected"
        ? 1
        : 0;
  return (
    <aside
      className={`sp-activity co-activity ${target ? "sp-target" : ""}`}
      {...bind(0, "codeoss.activity-bar", 0)}
    >
      {activities
        .filter((_, i) => !target || state !== "overflow" || i < 2)
        .map(([icon, label], i) => (
          <button
            type="button"
            key={icon}
            title={label}
            {...bind(1, "codeoss.activity-bar", 1)}
            aria-pressed={i === active}
            className={`sp-activity-item ${i === active ? "sp-current" : ""} ${target && i === 3 && state === "hover" ? "sp-item-hover" : ""} ${target && i === 3 && state === "keyboard-focus" ? "sp-focus" : ""}`}
          >
            <Icon name={icon} />
            {target && i === 3 && state === "badge" && (
              <b className="sp-badge" {...bind(2, "codeoss.activity-bar", 2)}>
                3
              </b>
            )}
            {target && i === 3 && state === "hover" && (
              <span className="sp-tooltip">
                Run and Debug <kbd>Ctrl+Shift+D</kbd>
              </span>
            )}
          </button>
        ))}
      {target && state === "overflow" && (
        <button
          type="button"
          className="sp-activity-item"
          title="More views"
          {...bind(1, "codeoss.activity-bar", 1)}
        >
          <Icon name="ellipsis" />
        </button>
      )}
      <span className="sp-rail-spacer" />
      {[
        ["account", "Accounts"],
        ["settings-gear", "Manage"],
      ].map(([icon, label]) => (
        <button
          type="button"
          key={icon}
          className="sp-activity-item"
          title={label}
          {...bind(3, "codeoss.activity-bar", 3)}
        >
          <Icon name={icon} />
        </button>
      ))}
    </aside>
  );
}
