import { useId } from "react";
import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { AssetWorkspace } from "./AssetWorkspace";

export function SubmenuSpecimen({ state, bind }: RenderProps) {
  const childId = useId();
  const childOpen = state === "open" || state === "keyboard";
  return <AssetWorkspace><div className="spc-cascade">
    <div className="spc-menu" role="menu" {...bind(0)}>
      <div role="menuitem"><Icon name="edit" />Rename</div>
      <div role="menuitem" aria-haspopup="menu" aria-expanded={childOpen} aria-controls={childOpen ? childId : undefined}
        className={state === "parent" ? "" : "spc-hot"} {...bind(1)}>
        <Icon name="export" />Export as <Icon className="spc-chevron" name="chevron-right"/>
      </div>
      <div role="menuitem"><Icon name="copy" />Duplicate</div>
    </div>
    {childOpen && <div id={childId} role="menu" className="spc-menu spc-child-menu" {...bind(2)}>
      {["PNG", "SVG", "PDF"].map((s, i) => <div key={s} role="menuitem"
        className={state === "keyboard" && i === 0 ? "spc-focused" : ""} {...bind(3)} aria-label={s}>{s}</div>)}
    </div>}
  </div></AssetWorkspace>;
}
