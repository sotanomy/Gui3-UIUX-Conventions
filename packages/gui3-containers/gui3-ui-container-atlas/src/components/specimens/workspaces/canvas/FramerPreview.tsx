import { useEffect, useId, useRef, useState } from "react";
import type { RenderProps } from "../../ContainerSpecimen";
import { FramerFrame, PrintPage } from "./FramerFrame";

const widths = { desktop:1200, tablet:840, phone:390 } as const;
export function FramerPreview({state,bind}:RenderProps){
 const size=widths[state as keyof typeof widths]??widths.desktop;
 const mode=state==='phone'?'narrow':state==='tablet'?'mid':'wide';
 return <FramerFrame preview><div className="cv-preview-stage"><div className="cv-preview-width" {...bind(3)}>{size} px</div>
  <div className={'cv-preview-frame '+mode} {...bind(0)}><PrintPage mode={mode} direction={state==='phone'?'column':'row'} navProps={bind(1)} featureProps={bind(2)}/></div></div></FramerFrame>;
}

export function Practice() {
 const [width,setWidth]=useState(840);
 const [available,setAvailable]=useState(420);
 const stage=useRef<HTMLDivElement>(null);
 const label=useId();
 useEffect(()=>{
   const target=stage.current;
   if(!target)return;
   const measure=()=>setAvailable(Math.max(1,target.clientWidth-20));
   measure();
   const observer=new ResizeObserver(measure);
   observer.observe(target);
   return ()=>observer.disconnect();
 },[]);
 const scale=Math.min(1,available/width);
 const mode=width<640?'Phone':width<1000?'Tablet':'Desktop';
 const h=mode==='Phone'?470:340;
 return <section className="cv-practice" aria-label="Resize a responsive page">
   <h3>Resize the preview</h3><p>Move the width through the sample’s 640 px and 1000 px breakpoints. Watch the navigation and feature layout.</p>
   <div className="cv-practice-controls"><label htmlFor={label}>Viewport width</label><output htmlFor={label}>{width} px · {mode}</output>
   <input id={label} type="range" min="320" max="1280" step="1" value={width} onChange={e=>setWidth(Number(e.target.value))}/>
   <div>{Object.entries(widths).map(([name,pixels])=><button key={name} type="button" aria-pressed={width===pixels} onClick={()=>setWidth(pixels)}>{name[0].toUpperCase()+name.slice(1)} · {pixels}</button>)}</div></div>
   <div className="cv-practice-stage" ref={stage} style={{minHeight:Math.ceil(h*scale)+24}}>
     <div style={{width:width*scale,height:h*scale}}><div className="cv-practice-viewport" style={{width,height:h,transform:`scale(${scale})`}}><PrintPage mode="fluid"/></div></div>
   </div><small>These breakpoints belong to the sample page. The preview is scaled to fit this panel.</small>
 </section>;
}
