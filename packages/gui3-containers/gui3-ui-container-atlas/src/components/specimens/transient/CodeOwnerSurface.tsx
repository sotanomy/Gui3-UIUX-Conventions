import { Icon } from "../../Icon";
import type { RenderProps } from "../ContainerSpecimen";
import { makeInspect, SpecimenOwnerFrame } from "./helpers";

export function CodeOwnerSurface(props: RenderProps) {
  const { node, state } = props,
    inspect = makeInspect(props);
  const tree = node.id === "codeoss.tree-item-context-menu",
    host = node.id === "codeoss.context-view";
  const open = host
    ? !["dismissed", "closed"].includes(state)
    : tree
      ? ["default", "open", "multi-select"].includes(state)
      : ["default", "open"].includes(state);
  const focused = ["keyboard-focus", "cancelled", "dismissed"].includes(state);
  const edge = state === "edge-flipped";
  return (
    <SpecimenOwnerFrame {...props}>
      {tree ? (
        <div className="tx-co-file-tree">
          <strong>EXPLORER</strong>
          {["source.ts", "trace.ts", "catalog.json"].map((file, i) => (
            <div
              key={file}
              className={`tx-co-file-row ${!i || (state === "multi-select" && i === 1) ? "is-selected" : ""} ${!i && focused ? "tx-focused" : !i && state === "hover" ? "tx-co-row-hover" : ""}`}
              {...inspect(
                i === 1 ? /selected item set/ : /tree context target/,
                0,
              )}
            >
              <Icon name="file-code" />
              {file}
              {!i && state === "inline-actions" && (
                <span {...inspect(/inline action group/)}>
                  <Icon name="go-to-file" />
                  <Icon name="ellipsis" />
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`tx-co-owner-button ${focused ? "tx-focused" : ""} ${edge ? "tx-co-anchor-edge" : ""}`}
          {...inspect(host ? /anchor rectangle/ : /trigger label/, 0)}
        >
          <Icon name="ellipsis" /> View actions
        </div>
      )}
      {!tree && !host && (state === "hover" || state === "keyboard-focus") && (
        <div className="tx-co-tooltip" {...inspect(/managed hover/)}>
          More Actions
        </div>
      )}
      {open && (
        <div
          role="menu"
          className={`tx-context-menu tx-co-owner-menu ${tree ? "tx-co-tree-menu" : ""} ${edge ? "tx-co-edge-menu" : ""}`}
          {...inspect(
            tree
              ? /secondary context menu/
              : /context.view host|anchored context.menu host/,
            0,
          )}
        >
          {host && (
            <div
              className="tx-menu-context-label"
              {...inspect(
                state === "fallback-fixed"
                  ? /fallback fixed layer/
                  : state === "fixed"
                    ? /shadow host/
                    : /top.layer popover/,
              )}
            >
              {state === "fallback-fixed"
                ? "Fixed fallback"
                : state === "fixed"
                  ? "Fixed context view"
                  : "View actions"}
            </div>
          )}
          {(tree
            ? [
                state === "multi-select" ? "Open 2 Files" : "Open to the Side",
                "Copy Path",
                "Reveal in Explorer",
              ]
            : ["Split Editor", "Show Outline", "Move View…"]
          ).map((label, i) => (
            <div
              key={label}
              className={`tx-menu-row ${i === 0 ? "tx-menu-row-selected" : ""}`}
              {...inspect(
                host
                  ? /rendered child/
                  : /menu action provider|secondary context menu/,
              )}
            >
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </SpecimenOwnerFrame>
  );
}
