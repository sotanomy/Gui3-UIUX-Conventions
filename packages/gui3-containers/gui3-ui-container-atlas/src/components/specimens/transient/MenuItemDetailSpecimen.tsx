import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { ClosedSurface, makeInspect, hasState, SpecimenOwnerFrame } from "./helpers";

export function MenuItemDetailSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  const inspect = makeInspect(props);
  if (node.app === "codeoss" && state === "confirmed") return <ClosedSurface {...props} kind="menu"/>;
  const separator = node.id.includes("separator");
  const check = node.id.includes("checkbox");
  const disabled = hasState(state, "disabled");
  const checked = hasState(state, "checked");
  const focused = hasState(state, "focus", "keyboard");
  return (
    <SpecimenOwnerFrame node={node} state={state} bind={bind}>
      <div className="tx-context-target">
        <Icon name="symbol-method" />
        Source item
      </div>
      <div className="tx-context-menu tx-item-detail-menu">
        <div className="tx-menu-context-label">
          Context menu · local item anatomy
        </div>
        <div className="tx-menu-row tx-menu-context-row">
          Go to Definition <kbd>F12</kbd>
        </div>
        {separator && state === "empty" ? (
          <div className="tx-menu-row" {...inspect(/following action group/,0)}>Find All References</div>
        ) : separator ? (
          <>
            <div
              className="tx-menu-separator tx-highlight-rule"
              {...inspect(/separator rule|separator/, 0)}
            />
            {hasState(state, "group-header") && (
              <div
                className="tx-menu-context-label"
                {...inspect(/group title/)}
              >
                Navigation
              </div>
            )}
            <div
              className="tx-menu-following-group"
              {...inspect(/following action group/)}
            >
              {state === "empty" ? (
                <span className="tx-menu-group-empty">
                  No actions in this group
                </span>
              ) : (
                <>
                  <div className="tx-menu-row">
                    Find References<kbd>Shift+F12</kbd>
                  </div>
                  <div className="tx-menu-row">Go to Type Definition</div>
                </>
              )}
            </div>
          </>
        ) : (
          <div
            className={`tx-menu-row tx-menu-detail-target ${focused ? "tx-focused" : ""} ${disabled ? "tx-menu-row-disabled" : ""} ${hasState(state, "hover") ? "tx-menu-row-selected" : ""}`}
            {...inspect(
              /selected.focused row|selected row|focused row|checked semantic state|disabled styling/,
            )}
            role={check ? "menuitemcheckbox" : "menuitem"}
            aria-checked={check ? checked : undefined}
            aria-disabled={disabled || undefined}
          >
            <span
              className="tx-menu-icon tx-detail-gutter"
              {...inspect(/check.*gutter|icon gutter/, 0)}
            >
              {check ? (
                checked ? (
                  <Icon name="check" />
                ) : (
                  <span className="tx-unchecked-gutter" />
                )
              ) : (
                <Icon
                  name={
                    hasState(state, "alternate") ? "references" : "go-to-file"
                  }
                />
              )}
            </span>
            <span className="tx-detail-label" {...inspect(/label|mnemonic/)}>
              {check
                ? "Word Wrap"
                : hasState(state, "alternate")
                  ? "Peek Definition"
                  : "Go to Definition"}
            </span>
            <span
              className="tx-menu-row-tail"
              {...inspect(/keybinding|shortcut/)}
            >
              <kbd>{check ? "Alt+Z" : "F12"}</kbd>
            </span>
          </div>
        )}
        <div className="tx-menu-separator" />
        <div className="tx-menu-row tx-menu-context-row">More commands…</div>
      </div>
      <div className="tx-item-part-key">
        <span>
          {separator
            ? "Rule / optional heading / following group"
            : check
              ? "Gutter / label / shortcut / checked state"
              : "Icon / label / keybinding / row state"}
        </span>
      </div>
    </SpecimenOwnerFrame>
  );
}
