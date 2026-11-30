import { useId } from "react";
import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { Action, AssetWorkspace } from "./AssetWorkspace";

export function ModalSpecimen({ state, bind }: RenderProps) {
  const titleId = useId();
  const dialogId = useId();
  const formatsId = useId();
  const open = state !== "closed";
  const childOpen = state === "child-open";
  return <AssetWorkspace backgroundInert={open} endControl={<Action {...bind(0)} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? dialogId : undefined}><Icon name="export" /> Export asset</Action>}>
    {open && <div className="spc-scrim"><div role="dialog" id={dialogId} aria-labelledby={titleId} className="spc-dialog" {...bind(1)}>
      <strong id={titleId} className="spc-dialog-title" {...bind(2)}>Export asset</strong>
      <p>Signal paths</p>
      <div className="spc-form-field"><span>Format</span>
        <div className={`spc-format ${state === "returned" ? "spc-focused" : ""}`} {...bind(3)} role="combobox" aria-haspopup="listbox" aria-expanded={childOpen} aria-controls={childOpen ? formatsId : undefined}>PNG <Icon name="chevron-down"/></div>
        {childOpen && <div id={formatsId} role="listbox" className="spc-formats" {...bind(4)}>
          <div role="option" aria-selected="true"><Icon name="check" />PNG</div><div role="option" aria-selected="false">SVG</div>
        </div>}
      </div>
      <div className="spc-dialog-footer" {...bind(5)}><span>Cancel</span><b>Export</b></div>
    </div></div>}
  </AssetWorkspace>;
}
