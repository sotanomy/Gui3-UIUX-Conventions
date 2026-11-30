import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { Action, alpine, cover, Dialog, PhotoSurfaceFrame } from "./PhotoSurfaceFrame";

export function TabMenu(props:RenderProps) {
  const {state,bind}=props;
  const single=state==="single-document", dirty=state==="unsaved-document";
  const missing=state==="missing-file-path", closed=state==="target-closed";
  const name=missing?"Untitled-1":alpine;
  const tabs=closed?[{name:cover}]:[{name,dirty:dirty || missing},...(!single?[{name:cover}]:[])];
  const commands=[
    {label:"Close",part:2},{label:"Close All"},{label:"Close Others",part:3,disabled:single},
    {label:"Move to New Window",part:4},{label:"Consolidate to Tabs"},
    {label:"Reveal in File Manager",part:5,disabled:missing},
    {label:"New…"},{label:"Open…"},
  ];
  return <PhotoSurfaceFrame specimen={props} tabs={tabs} tabPart={bind(0)} status={closed?cover:missing?"No file path":dirty?"Unsaved edits":name}>
    {!closed && <div className="phx-menu phx-tab-menu" role="menu" aria-label="Document actions" {...bind(1)}>
      {commands.map((c,i)=><div key={c.label} role="menuitem" className={(i===0 && state==="open"?"phx-hot ":"")+(i===3||i===5||i===6?"phx-divider":"")} aria-disabled={c.disabled||undefined} {...(c.part!==undefined?bind(c.part):{})}>{c.label}</div>)}
    </div>}
  </PhotoSurfaceFrame>;
}

export function UnsavedPrompt(props:RenderProps) {
  const {state,bind}=props;
  const multi=state==="multiple-documents", saving=state==="saving", failed=state==="save-failed", cancelled=state==="cancelled";
  const tabs=[{name:alpine,dirty:true},...(multi?[{name:cover,dirty:true}]:[])];
  return <PhotoSurfaceFrame specimen={props} tabs={tabs} tabPart={bind(0)} status={cancelled?"Editing · unsaved changes":saving?"Background write in progress":multi?"2 modified documents":"1 modified document"}>
    {saving ? <div className="phx-save-progress" role="status" {...bind(1)}>
      <Icon name="save"/><div><strong>Saving {alpine}…</strong><progress aria-label="Saving document"/></div>
    </div> : !cancelled && <div className="phx-layer"><Dialog title="Unsaved changes">
      <p {...bind(0)}>Save changes to <strong>{alpine}</strong> before closing?</p>
      {multi && <div className="phx-pending-list"><span><Icon name="file-media"/>{alpine}</span><span><Icon name="file-media"/>{cover}</span></div>}
      {multi && <div className="phx-check" role="checkbox" aria-checked="false" {...bind(4)}><i/>Apply to All</div>}
      {failed && <p className="phx-error" role="alert" {...bind(5)}><Icon name="warning"/>Save failed. Your changes are still open.</p>}
      <div className="phx-actions"><Action part={bind(2)}>Don’t Save</Action><Action part={bind(3)}>Cancel</Action><Action part={bind(1)} primary><span className={state==="pending"?"phx-focus":undefined}>Save</span></Action></div>
    </Dialog></div>}
  </PhotoSurfaceFrame>;
}
