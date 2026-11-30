import { useId } from "react";
import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { Action, AssetWorkspace } from "./AssetWorkspace";

export function PopoverSpecimen({ state, bind }: RenderProps) {
  const surfaceId = useId();
  const open = state !== "closed";
  return <AssetWorkspace bottomAnchor={state === "flipped"} endControl={
    <span className="spc-anchor">
      <Action {...bind(0)} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? surfaceId : undefined} className={open ? "spc-pressed" : ""}><Icon name="settings-gear"/> Options</Action>
      {open && <span id={surfaceId} role="dialog" className={`spc-popover ${state === "flipped" ? "spc-above" : ""}`} {...bind(1)}>
        <span className="spc-tip" {...bind(2)} />
        <span {...bind(3)} className="spc-popover-body">
          <strong>View options</strong>
          <span>Density <b>Compact <Icon name="chevron-down"/></b></span>
          <span>File types <i className="spc-toggle"><i/></i></span>
        </span>
      </span>}
    </span>
  }/>;
}
