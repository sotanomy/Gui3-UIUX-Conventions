import type { RenderProps } from "../../ContainerSpecimen";
import { Dial, RiveFrame, Section, Field } from "./RiveFrame";

export function RiveInspector({ state, bind }: RenderProps) {
  const shape = state !== "stage";
  return <RiveFrame><div className="cv-main">
    <div className="cv-stage"><div className="cv-artboard"><small>Dial face</small><div {...bind(0)}><Dial selected={shape}/></div></div></div>
    <aside className="cv-inspector"><strong>{shape?'Dial shape':'Stage'}</strong>
      {shape ? <><div {...bind(2)}><Section title="Transform"><Field name="Position" value="36 × 24"/><Field name="Scale" value="1 × 1"/><Field name="Rotation" value="0°"/></Section></div>
      <div {...bind(3)}><Section title={(state==="computed"?'⌄ ':'› ')+"Computed Transform"}>{state==='computed' && <><Field name="World" value="132, 88"/><Field name="Artboard" value="132, 88"/><Field name="Local" value="36, 24"/></>}</Section></div></>:
      <div {...bind(1)}><Section title="Background"><Field name="Design" value="◼ 25272D"/><Field name="Animate" value="◼ 17242C"/></Section></div>}
    </aside></div></RiveFrame>;
}
export function RiveLayout({ state, bind }: RenderProps) {
  const column=state==="column", fill=state==="fill";
  return <RiveFrame title="Module rack"><div className="cv-main">
    <div className="cv-stage"><div className="cv-rack-board" {...bind(0)}><small>Rack</small>
      <div className={'cv-rack '+(column?'column':'row')+(fill?' child-fill':'')} {...bind(1)}>
        {['Sense','Drive','Link'].map((name,i)=><div key={name} {...(i===1?bind(2):{})} className={i===1&&fill?'cv-selected':''}><i><span style={{height:(38+i*21)+'%'}}/></i><b>{name}</b></div>)}
      </div></div></div>
    <aside className="cv-inspector" {...bind(3)}><strong>{fill?'Drive':'Rack'}</strong>
      <Section title={fill?'Layout size':'Layout children'}>{fill?<><Field name="Width" value="Fill"/><Field name="Height" value="Fixed"/></>:<><Field name="Direction" value={column?'Column':'Row'}/><Field name="Gap" value="12"/><Field name="Padding" value="16"/></>}</Section>
    </aside></div></RiveFrame>;
}
