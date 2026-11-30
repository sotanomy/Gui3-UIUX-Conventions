import { useId } from "react";
import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { Action, AssetWorkspace } from "./AssetWorkspace";

export function ActionMenuSpecimen({ state, bind }: RenderProps) {
  const open = state !== "closed";
  const menuId = useId();
  return <AssetWorkspace firstRowControl={
    <div className="spc-anchor spc-row-anchor">
      <Action {...bind(0)} aria-label="More actions for Signal paths" aria-haspopup="menu"
        aria-expanded={open} aria-controls={open ? menuId : undefined} className={open ? "spc-pressed" : ""}>
        <Icon name="ellipsis" />
      </Action>
      {open && <div id={menuId} role="menu" className="spc-menu spc-root-menu" {...bind(1)}>
        <div role="menuitem" {...bind(2)} aria-label="Rename" className={state === "first" ? "spc-focused" : ""}>
          <Icon name="edit" />Rename
        </div>
        <div role="menuitem" aria-disabled="true" {...bind(3)} aria-label="Duplicate" className="spc-unavailable">
          <Icon name="copy" />Duplicate
        </div>
        <div role="menuitem" {...bind(2)} aria-label="Move to folder" className={state === "last" ? "spc-focused" : ""}>
          <Icon name="folder-opened" />Move to folder
        </div>
      </div>}
    </div>
  } />;
}
