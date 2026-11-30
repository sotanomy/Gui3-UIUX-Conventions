import type { RenderProps } from "../../ContainerSpecimen";
import { Field, Section } from "./RiveFrame";
import { FramerFrame, PrintPage, Contours } from "./FramerFrame";

export function FramerBreakpoints({state,bind}:RenderProps) {
 const multi=state!=="primary", override=state==="override";
 return <FramerFrame><div className="cv-main"><div className={'cv-fr-stage cv-frames '+(multi?'multiple':'')}>
  <div className={'cv-bp '+(!multi?'selected':'')} {...bind(0)}><small>Desktop · Primary</small><PrintPage featureProps={!multi?bind(2):undefined}/></div>
  {multi&&<div className="cv-bp secondary selected" {...bind(1)}><small>Tablet · 768</small><PrintPage mode="mid" direction={override?'column':'row'} featureProps={bind(2)}/></div>}
 </div><aside className="cv-inspector" {...bind(3)}><strong>{multi?'Tablet':'Desktop'}</strong><Section title="Feature · Stack"><Field name="Direction" value={override?'Vertical':'Horizontal'}/><Field name="Value" value={override?'Override':multi?'Inherited':'Primary'}/></Section></aside></div></FramerFrame>;
}
export function FramerFlow({state,bind}:RenderProps) {
 return <FramerFrame><div className="cv-main"><div className="cv-fr-stage cv-frame-center"><div className="cv-editions"><small>FIELD / EDITIONS</small><div className={'cv-tiles '+state} {...bind(0)}>
   {['Field','Ridge','Coast'].map((n,i)=><div key={n} {...(i===0?bind(1):{})}><Contours variant={i}/><b>{n}</b></div>)}</div></div></div>
  <aside className="cv-inspector"><strong>Editions</strong><div {...bind(2)}><Section title="Layout"><Field name="Type" value={state==='grid'?'Grid':'Stack'}/></Section></div><div {...bind(3)}><Section title="Arrangement"><Field name={state==='grid'?'Columns':'Direction'} value={state==='grid'?'2':state==='row'?'Horizontal':'Vertical'}/><Field name="Gap" value="12"/></Section></div></aside></div></FramerFrame>;
}
export function FramerGuides({state,bind}:RenderProps){
 const shown=state!=="hidden";
 return <FramerFrame><div className="cv-main"><div className="cv-fr-stage cv-frame-center"><div className="cv-bp cv-guided-page selected" {...bind(0)}><small>Desktop · Primary</small><PrintPage/>{shown&&<div className={'cv-guides '+state} {...bind(1)}>{[0,1,2,3].map(n=><i key={n}/>)}</div>}</div></div>
  <aside className="cv-inspector"><strong>Desktop</strong><div {...bind(2)}><Section title="Guides"><Field name="Visible" value={shown?'On':'Off'}/>{shown&&<Field name="Type" value={state==='columns'?'Columns':'Rows'}/>}</Section></div>
  {shown && <div {...bind(3)}><Section title="Spacing"><Field name="Margin" value="16"/><Field name="Gap" value="12"/></Section></div>}</aside></div></FramerFrame>;
}
