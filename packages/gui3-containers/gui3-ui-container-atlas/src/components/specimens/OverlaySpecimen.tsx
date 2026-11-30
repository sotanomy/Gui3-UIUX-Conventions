import type { RenderProps } from "./ContainerSpecimen";
import { Icon } from "../Icon";
export function OverlaySpecimen({ node, state, bind }: RenderProps) {
  const p = node.pattern;
  const search = [
    "query",
    "filtering",
    "filtered",
    "results",
    "match",
    "search-filtered",
  ].includes(state);
  const isFind = node.id.includes("find-widget");
  const isSignal = node.app === "vaporview";
  const options = isFind
    ? ["ActivityBar.tsx · Line 2", "ActivityBar.tsx · Line 8"]
    : isSignal
      ? node.id.includes("value-search")
        ? ["125 ns · data[7:0] = 0x2A", "175 ns · data[7:0] = 0x2A"]
        : ["tb_chip_x.dut.data_valid", "tb_chip_x.dut.data[7:0]"]
      : node.app === "surfer"
        ? ["zoom_in", "zoom_out", "zoom_to_fit"]
        : [
            "View: Toggle Primary Side Bar Visibility",
            "View: Toggle Terminal",
            "View: Toggle Activity Bar Visibility",
          ];
  if (node.id === "codeoss.find-widget")
    return (
      <div className="sp-find-widget sp-target" {...bind(0)}>
        <div className="sp-find-query" {...bind(1)}>
          ActivityBar
        </div>
        <span {...bind(2)}>
          {state === "results" ? "1 of 2" : "No selection"}
        </span>
        <Icon name="arrow-up" />
        <Icon name="arrow-down" />
        <span {...bind(3)}>Aa</span>
        <Icon name="close" />
      </div>
    );
  if (node.id === "codeoss.suggest-widget")
    return (
      <div className="sp-completion-widget sp-target" {...bind(0)}>
        <div className="sp-completion-query" {...bind(1)}>
          View
          <span className="sp-caret" />
        </div>
        {["ViewContainer", "ViewDescriptor", "ViewPane"].map((name, i) => (
          <div
            className={i === 0 ? "sp-completion-selected" : ""}
            {...bind(2)}
            key={name}
          >
            <Icon name="symbol-class" />
            {name}
            <small>interface</small>
          </div>
        ))}
        <p {...bind(3)}>ViewContainer groups related Views in the workbench.</p>
      </div>
    );
  if (node.app === "photocraft" && p === "menu")
    return (
      <div className="sp-context-menu sp-target" {...bind(0)}>
        <div className="sp-context-item" {...bind(1)}>
          New document<kbd>Ctrl+N</kbd>
        </div>
        <div className="sp-context-item" {...bind(1)}>
          Open…<kbd>Ctrl+O</kbd>
        </div>
        <div className="sp-menu-separator" />
        <div className="sp-context-item" {...bind(1)}>
          Save<kbd>Ctrl+S</kbd>
        </div>
        <div className="sp-context-item" {...bind(1)}>
          Export image…
        </div>
        <div className="sp-context-item" {...bind(1)}>
          Close document
        </div>
      </div>
    );
  if (p === "notification")
    return (
      <div
        className={`sp-notification ${state === "error" ? "sp-notification-error" : ""}`}
        {...bind(0)}
      >
        <Icon
          name={
            state === "error"
              ? "error"
              : state === "warning"
                ? "warning"
                : "info"
          }
        />
        <div>
          <strong {...bind(1)}>
            {state === "error"
              ? "Unable to load extension"
              : state === "warning"
                ? "Extension needs attention"
                : "Your workspace is ready"}
          </strong>
          <p>
            {state === "error"
              ? "Check the connection and try again."
              : "Your changes have been saved locally."}
          </p>
          <div className="sp-notification-actions">
            <button type="button" {...bind(3)}>
              {state === "error" ? "Retry" : "Open workspace"}
            </button>
            <button type="button" {...bind(2)}>
              Dismiss
            </button>
          </div>
        </div>
        <button
          type="button"
          title="Close notification"
          className="sp-icon-button"
          {...bind(2)}
        >
          <Icon name="close" />
        </button>
      </div>
    );
  if (p === "dialog")
    return (
      <div className="sp-dialog-scrim">
        <div className="sp-dialog" {...bind(0)}>
          <Icon name={node.app === "vaporview" ? "remote" : "settings-gear"} />
          <div>
            <h3>{node.title}</h3>
            <p>
              {node.app === "vaporview"
                ? "Connect to a remote Surver waveform source."
                : "Preview the selected layer effect before applying."}
            </p>
            <div className="sp-dialog-field" {...bind(1)}>
              {node.app === "vaporview"
                ? "https://surver.example.test/trace"
                : "Shadow opacity: 45%"}
            </div>
            <div className="sp-dialog-actions">
              <button type="button" {...bind(2)}>
                Cancel
              </button>
              <button
                type="button"
                className={`sp-primary ${state === "focused" ? "sp-focus" : ""}`}
                {...bind(3)}
              >
                {node.app === "vaporview" ? "Open waveform" : "Apply effect"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  if (p === "quickpick")
    return (
      <div className="sp-quickpick sp-target" {...bind(0)}>
        <div
          className={`sp-quick-input ${state === "focused" ? "sp-focus" : ""}`}
          {...bind(1)}
        >
          <span>
            {state === "empty"
              ? "No matching query"
              : isFind
                ? "ActivityBar"
                : isSignal
                  ? node.id.includes("value-search")
                    ? "0x2A"
                    : "data"
                  : node.app === "surfer"
                    ? search
                      ? "zoom"
                      : "Type a command"
                    : search
                      ? "> toggle side"
                      : "> View: Toggle"}
            <span className="sp-caret" />
          </span>
          <Icon name="close" />
        </div>
        {state === "empty" ? (
          <div className="sp-quick-empty">No matching commands</div>
        ) : (
          <>
            <div className="sp-quick-section">
              {search
                ? `${state === "filtering" ? 1 : options.length} matching results`
                : "recently used"}
            </div>
            {(state === "filtering" ? options.slice(0, 1) : options).map(
              (label, i) => (
                <div
                  key={label}
                  className={`sp-command-option ${i === 0 ? "sp-command-selected" : ""}`}
                  {...bind(2)}
                >
                  <span>{label}</span>
                  <kbd>{["Ctrl+B", "Ctrl+`", ""][i]}</kbd>
                </div>
              ),
            )}
          </>
        )}
      </div>
    );
  return (
    <div className="sp-context-menu sp-target" {...bind(0)}>
      <div className="sp-context-item" {...bind(1)}>
        <Icon name="go-to-file" />
        Go to Definition<kbd>F12</kbd>
      </div>
      <div
        className={`sp-context-item ${state === "hover" ? "sp-command-selected" : ""}`}
        {...bind(2)}
      >
        <Icon name="references" />
        Find All References<kbd>Shift+F12</kbd>
      </div>
      <div className="sp-menu-separator" />
      <div className="sp-context-item" {...bind(1)}>
        <Icon name="edit" />
        Rename Symbol<kbd>F2</kbd>
      </div>
      <div className="sp-context-item" {...bind(3)}>
        <Icon name="symbol-method" />
        Refactor…
        <Icon name="chevron-right" />
      </div>
      <div className="sp-menu-separator" />
      <div className="sp-context-item sp-disabled" {...bind(2)}>
        <Icon name="debug-start" />
        Run Selection
      </div>
    </div>
  );
}
