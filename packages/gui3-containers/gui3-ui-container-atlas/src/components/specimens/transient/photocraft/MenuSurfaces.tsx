import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { PhotoSurfaceFrame } from "./PhotoSurfaceFrame";

export function CanvasMenu(props:RenderProps) {
  const {state,bind}=props;
  const stale=state==="stale-dismissed", closed=stale||state==="closed", checked=state==="checked";
  const disabled=state==="disabled";
  return <PhotoSurfaceFrame specimen={props} tool={stale?"Move":"Type"} status={stale?"Foreground":"Title layer · editing text"}>
    {!stale && <div className={"phx-canvas-type"+(checked?" phx-bold":"")} {...bind(0)}>Alpine study</div>}
    {stale && <span className="phx-tool-anchor" {...bind(0)}><Icon name="move"/>Move tool</span>}
    {!closed && <div className="phx-menu phx-canvas-menu" role="menu" {...bind(1)}>
      <div role="menuitem" {...bind(2)} className={state==="open"?"phx-hot":undefined}>Select All</div>
      <div role="separator" className="phx-rule" {...bind(4)}/>
      <div role="menuitemcheckbox" aria-checked={checked} {...bind(3)}>{checked && <Icon name="check"/>}Faux Bold</div>
      <div role="menuitemcheckbox" aria-checked="false">Faux Italic</div>
      <div role="separator" className="phx-rule"/>
      <div role="menuitem" aria-disabled={disabled||undefined} {...bind(5)}>{disabled?"Convert to Point Text":"Convert to Paragraph Text"}</div>
    </div>}
  </PhotoSurfaceFrame>;
}

export function Submenu(props:RenderProps) {
  const {state,bind}=props;
  const child=state==="submenu-open"||state==="aim-corridor";
  const disabled=state==="disabled", back=state==="child-dismissed";
  return <PhotoSurfaceFrame specimen={props} status="Layer menu">
    <div className="phx-cascade">
      <div className="phx-menu" role="menu" {...bind(0)}>
        <div role="menuitem" className={state==="open"?"phx-hot":undefined}>Duplicate Layer…</div>
        <div role="menuitem" aria-haspopup="menu" aria-expanded={child} aria-disabled={disabled||undefined} {...bind(1)}
          className={child?"phx-hot":back?"phx-focus":undefined}>Layer Style <span {...bind(2)}><Icon name="chevron-right"/></span></div>
        <div role="menuitem">New Fill Layer</div><div role="menuitem">Merge Down</div>
      </div>
      {child && <div className="phx-menu phx-submenu" role="menu" {...bind(3)}>
        <div role="menuitem" className={state==="submenu-open"?"phx-hot":undefined} {...bind(4)}>Blending Options… <kbd {...bind(5)}>Enter</kbd></div>
        <div role="menuitem">Stroke…</div><div role="menuitem">Drop Shadow…</div><div role="menuitem">Copy Layer Style</div>
      </div>}
      {state==="aim-corridor" && <svg className="phx-aim" viewBox="0 0 220 100" aria-label="Pointer moving diagonally into the open submenu" role="img"><path d="M39 66L133 44L133 81Z" fill="#32a5e22e" stroke="#208cb7" strokeDasharray="3 3"/><path d="M45 64l63-6" stroke="#208cb7" strokeWidth="2"/><circle cx="107" cy="58" r="4" fill="#185e8b"/></svg>}
    </div>
  </PhotoSurfaceFrame>;
}

export function ControlTooltip(props:RenderProps) {
  const {state,bind}=props;
  const enabled=state!=="disabled", pending=state==="hover-delay", open=state==="open"||state==="default";
  return <PhotoSurfaceFrame specimen={props} tool="Brush" status="Tool options">
    <div className="phx-tip-control" {...bind(0)}><Icon name="edit"/>Brush {pending && <Icon name="cursor"/>}
      {open && <span className="phx-tip" role="tooltip" {...bind(1)}>Brush tool <kbd>B</kbd></span>}
    </div>
    <div className="phx-preferences"><b>Tooltip preferences</b>
      {["Interface","Tools"].map((name,i)=><div key={name} role="checkbox" aria-checked={i===0||enabled} {...bind(i+2)}><i>{(i===0||enabled) && "✓"}</i>{name} · Show Tooltips</div>)}
      {pending && <small>Hover delay · 350 ms</small>}
    </div>
  </PhotoSurfaceFrame>;
}
