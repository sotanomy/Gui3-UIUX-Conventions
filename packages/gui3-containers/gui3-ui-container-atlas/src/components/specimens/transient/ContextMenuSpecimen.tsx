import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import {
  makeInspect,
  hasState,
  SpecimenOwnerFrame,
  ClosedSurface,
  inspectOwner,
} from "./helpers";

export function ContextMenuSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  const inspect = makeInspect(props);
  if (node.app === "codeoss" && state === "confirmed") return <ClosedSurface {...props} kind="menu"/>;
  if (
    hasState(state, "closed", "dismissed", "cancelled", "idle") &&
    node.details?.kind !== "submenu" &&
    node.details?.kind !== "menu-item"
  )
    return <ClosedSurface {...props} kind="menu" />;
  const submenu =
    !hasState(
      state,
      "closed",
      "dismissed",
      "hover-delay",
      "parent-restored",
      "child-dismissed",
    ) &&
    (hasState(state, "submenu", "nested", "child-open") ||
      node.details?.kind === "submenu");
  const edge = hasState(state, "edge", "flipped", "collision");
  const focused = hasState(state, "keyboard", "focus");
  const isWave = ["vaporview", "surfer"].includes(node.app);
  const isPhoto = node.app === "photocraft";
  const checked =
    hasState(state, "checked", "toggled") || node.id.includes("checkbox");
  const disabled = hasState(state, "disabled");
  const showSeparator = node.id.includes("separator");
  const itemLabel = isWave
    ? "Signal display format"
    : isPhoto
      ? "Layer properties"
      : "View options";
  const row = (
    label: string,
    icon: string,
    query: RegExp,
    options: {
      shortcut?: string;
      disabled?: boolean;
      selected?: boolean;
      check?: boolean;
      submenu?: boolean;
    } = {},
  ) => (
    <div
      role={options.check ? "menuitemcheckbox" : "menuitem"}
      aria-checked={options.check || undefined}
      key={label}
      className={`tx-menu-row ${options.selected ? "tx-menu-row-selected" : ""} ${options.disabled ? "tx-menu-row-disabled" : ""} ${(focused && options.selected && (!submenu || options.check) || state === "parent-restored" && options.submenu) ? "tx-focused" : ""}`}
      aria-disabled={options.disabled || undefined}
      {...inspect(query)}
    >
      <span
        className="tx-menu-icon"
        {...(node.app === "codeoss"
          ? inspectOwner(
              props,
              options.check
                ? "codeoss.context-menu-checkbox"
                : "codeoss.context-menu-item",
              /gutter/,
            )
          : inspect(/gutter|icon/))}
      >
        {options.check ? <Icon name="check" /> : <Icon name={icon} />}
      </span>
      <span
        {...(node.app === "codeoss"
          ? inspectOwner(
              props,
              options.check
                ? "codeoss.context-menu-checkbox"
                : "codeoss.context-menu-item",
              /label/,
            )
          : inspect(/label|command row/))}
      >
        {label}
      </span>
      <span
        className="tx-menu-row-tail"
        {...(node.app === "codeoss"
          ? inspectOwner(props, "codeoss.context-menu-item", /keybinding/)
          : inspect(/keybinding|shortcut/))}
      >
        {options.shortcut && <kbd>{options.shortcut}</kbd>}
        {options.submenu && (
          <span
            {...(node.app === "codeoss"
              ? inspectOwner(props, "codeoss.context-menu-submenu", /chevron/)
              : inspect(/disclosure glyph|chevron/))}
          >
            <Icon name="chevron-right" />
          </span>
        )}
      </span>
    </div>
  );
  return (
    <SpecimenOwnerFrame
      node={node}
      state={state}
      bind={bind}
      variant={isWave ? "waveform" : isPhoto ? "photo" : "code"}
    >
      <div
        className="tx-context-target"
        {...inspect(/anchor|target|trigger|invoker|clicked item context/, 0)}
      >
        <Icon
          name={
            isWave ? "symbol-variable" : isPhoto ? "layers" : "symbol-method"
          }
        />
        {isWave ? "data[7:0]" : isPhoto ? "Foreground layer" : "inspectSignal"}
        <span {...inspect(/selected item set|context payload|selection/)}>
          {hasState(state, "multi-select")
            ? "3 items selected"
            : "context target"}
        </span>
      </div>
      <div
        role="menu"
        className={`tx-context-menu ${edge ? "tx-menu-edge" : ""} ${showSeparator ? "tx-menu-emphasize-separator" : ""}`}
        {...inspect(
          /context view host|menu action bar|secondary context menu|menu surface|popup|root menu|anchored context-menu host/,
        )}
      >
        <div
          className="tx-menu-context-label"
          {...inspect(/header|context label/)}
        >
          {isWave
            ? "tb_chip_x.dut.data[7:0]"
            : isPhoto
              ? "Foreground"
              : "source.ts"}
        </div>
        {row(
          isWave
            ? "Add to waveform"
            : isPhoto
              ? "Duplicate layer"
              : "Go to Definition",
          isWave ? "add" : isPhoto ? "copy" : "go-to-file",
          /copy and reveal actions|ruler.fill.animation commands|command|action item|menu item|label|enabled/,
          {
            shortcut: isWave ? "Enter" : isPhoto ? "Ctrl+J" : "F12",
            selected: focused && !submenu && !checked,
          },
        )}
        {row(
          itemLabel,
          "settings-gear",
          /parent row|format.*parent|format.render submenus|format submenu|submenu trigger|chevron|time.unit submenu/,
          { submenu: true, selected: submenu || hasState(state, "hover") || state === "parent-restored" },
        )}
        <div className="tx-menu-separator" {...inspect(/separator|divider/)} />
        {row(
          isWave
            ? "Show value at cursor"
            : isPhoto
              ? "Layer visible"
              : "Word Wrap",
          "blank",
          /check|toggle/,
          {
            check: checked,
            selected: checked,
            shortcut: isWave ? undefined : "Alt+Z",
          },
        )}
        {row(
          isWave
            ? "Remove selected signal"
            : isPhoto
              ? "Delete layer"
              : "Rename Symbol",
          isWave ? "remove" : "edit",
          /remove signal action|disabled|unavailable/,
          { shortcut: isWave ? "Delete" : isPhoto ? "Delete" : "F2", disabled },
        )}
        <div className="tx-menu-separator" {...inspect(/separator|divider/)} />
        {row("More actions…", "ellipsis", /overflow|secondary|more|footer/)}
      </div>
      {submenu && (
        <div
          role="menu"
          className={`tx-context-submenu ${edge ? "tx-submenu-left" : ""}`}
          {...inspect(
            /child fixed.position menu|child menu surface|child menu|submenu container|submenu surface|numeric format items/,
          )}
        >
          <div className="tx-menu-context-label">
            {isWave
              ? "Signal format"
              : isPhoto
                ? "Layer options"
                : "View options"}
          </div>
          {row(
            isWave
              ? state === "real-signal"
                ? "Float 64"
                : "Hexadecimal"
              : isPhoto
                ? "Normal"
                : "Show Minimap",
            "blank",
            /focused child row|numeric format items|radio|checked|selected|choice/,
            { check: true, selected: true },
          )}
          {row(
            isWave
              ? state === "real-signal"
                ? "Float 32"
                : "Binary"
              : isPhoto
                ? "Multiply"
                : "Show Breadcrumbs",
            "blank",
            /child item|menuitem|choice|label|numeric format items|text.float.fixed formats/,
          )}
          {row(
            isWave
              ? state === "real-signal"
                ? "Scientific notation"
                : "Unsigned decimal"
              : isPhoto
                ? "Screen"
                : "Show Sticky Scroll",
            "blank",
            /child item|menuitem|choice|label|numeric format items|text.float.fixed formats/,
          )}
          <div
            className="tx-menu-separator"
            {...inspect(/separator|divider/)}
          />
          {row(
            isWave ? "Custom format…" : "Reset options",
            "edit",
            /action|command/,
          )}
        </div>
      )}
      {hasState(state, "inline-actions") && (
        <div
          className="tx-inline-owner-actions"
          {...inspect(/inline action group/)}
        >
          <button type="button">
            <Icon name="add" />
          </button>
          <button type="button">
            <Icon name="ellipsis" />
          </button>
          <span {...inspect(/keybinding/)}>Enter · Shift+F10</span>
        </div>
      )}
      {isWave && node.app === "vaporview" && (
        <div className="tx-host-menu-note">
          <Icon name="vscode" />
          Menu owned by the VS Code host
        </div>
      )}
      {edge && (
        <div className="tx-placement-note">
          <Icon name="layout" />
          Submenu opens toward available space
        </div>
      )}
    </SpecimenOwnerFrame>
  );
}
