import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { Action, baseColor, Dialog, editedColor, PhotoSurfaceFrame } from "./PhotoSurfaceFrame";

type Bind = RenderProps["bind"];
const emptyBind: Bind = () => ({});

function Draft({ bind=emptyBind, color=baseColor, effect="Stroke", width=3, curve="Linear", child=false, selected=false, surfacePart }: {
  bind?:Bind; color?:string; effect?:string; width?:number; curve?:string; child?:boolean; selected?:boolean; surfacePart?:HTMLAttributes<HTMLElement>;
}) {
  return <Dialog title="Layer Style" className={child?"phx-parent":""} part={surfacePart ?? bind(0)}>
    <div className="phx-layer-name"><Icon name="layers"/> Foreground</div>
    <div className="phx-effect-row" {...bind(1)}><span>Blending Options</span><strong>{effect}</strong></div>
    <div className="phx-check" role="checkbox" aria-checked="true" {...bind(2)}><i>✓</i>{effect}</div>
    <div className="phx-line" {...bind(3)}><span>{effect==="Stroke"?"Size":"Contour"}</span><strong className={selected?"phx-focus":undefined}>{effect==="Stroke"?width+" px":curve}</strong></div>
    <div className="phx-line"><span>Color</span><i className="phx-swatch" style={{background:color}} {...bind(4)}/><code>{color}</code></div>
    <div className="phx-check" role="checkbox" aria-checked="true" {...bind(5)}><i>✓</i>Preview</div>
    <div className="phx-actions"><Action part={bind(7)} disabled={child}>Cancel</Action><Action primary part={bind(6)} disabled={child}>OK</Action></div>
  </Dialog>;
}

function ColorField({color,prior,bind,child,sampling,focused}: {
  color:string; prior:string; bind:Bind; child:boolean; sampling:boolean; focused:boolean;
}) {
  const selected=color===editedColor;
  return <>
    <div className="phx-color-layout">
      <div className="phx-color-map" style={{backgroundColor: selected?"#ba6c32":"#288ac0"}} {...bind(child?2:1)}><i style={{left:selected?"66%":"54%",top:selected?"30%":"43%"}}/></div>
      <div className="phx-color-compare" {...bind(child?4:2)}><span>New<i style={{background:color}}/></span><span>Current<i style={{background:prior}}/></span></div>
    </div>
    <div className="phx-line" {...bind(child?3:1)}><span>RGB</span><b>{selected?"170 · 100 · 61":"73 · 122 · 145"}</b></div>
    <div className="phx-line"><span>Hex</span><code className={focused?"phx-focus":undefined}>{color}</code></div>
    {!child && <div className="phx-color-tools"><span {...bind(3)}><Icon name="device-desktop"/>Screen</span><span {...bind(4)}><Icon name="add"/>Swatches</span><strong {...bind(5)} className={sampling?"phx-hot":undefined}><Icon name="symbol-color"/>Eyedropper</strong></div>}
  </>;
}

function Curve({edited}: {edited:boolean}) {
  return <svg viewBox="0 0 100 48" aria-label={edited?"Edited contour":"Linear contour"} className="phx-curve" role="img">
    <path fill="none" stroke="#aab1b3" strokeWidth=".5" d="M25 0v48M50 0v48M75 0v48M0 12h100M0 24h100M0 36h100"/>
    <path fill="none" stroke="#39789a" strokeWidth="2.5" d={edited?"M2 46 C34 46 34 18 55 12 S87 11 98 2":"M2 46L98 2"}/>
    {edited && <circle cx="55" cy="12" r="3" fill="#276788"/>}
  </svg>;
}

function Composite({props,parent,child}: {props: RenderProps; parent:ReactNode; child?:ReactNode}) {
  return <PhotoSurfaceFrame specimen={props} status={props.state==="second-child-refused" ? "1 color picker · parent busy" : undefined}><div className={"phx-layer"+(child?" phx-stack":"")}>{parent}{child}</div></PhotoSurfaceFrame>;
}

export function LayerStyle(props:RenderProps) {
  const {state,bind}=props;
  if (["cancelled","confirmed","stale-target"].includes(state)) {
    const applied=state==="confirmed", stale=state==="stale-target";
    return <PhotoSurfaceFrame specimen={props} layer={stale?"Sky":"Foreground"} status={stale?"Sky · selected":applied?"Foreground · Stroke 8 px":"Foreground · Stroke 3 px"}>
      <div className="phx-layer-result" {...bind(4)}><b>Layers</b>{!stale && <span><Icon name="layers"/>Foreground</span>}
        {!stale && <strong><Icon name="symbol-color"/>Stroke <code>{applied ? "8 px" : "3 px"}</code></strong>}<span className={stale?"phx-hot":undefined}>Sky</span>
      </div></PhotoSurfaceFrame>;
  }
  const nested=state==="child-open";
  return <Composite props={props} parent={<Draft bind={bind} width={state==="preview-edited"?8:3} selected={state==="open"} child={nested}/>}
    child={nested && <PickerDialog props={props} bind={(index)=>bind(index,"photocraft.layer-style-color-picker",index)} child/>}/>;
}

function PickerDialog({props,bind,child=false}: {props:RenderProps; bind:Bind; child?:boolean}) {
  const {state}=props;
  const edited=["preview-edited","preview-color","sampling"].includes(state);
  return <Dialog title="Color Picker" className={child?"phx-child":""} part={bind(child?1:0)}>
    <ColorField color={edited?editedColor:baseColor} prior={baseColor} bind={bind} child={child} sampling={state==="sampling"} focused={state==="open"}/>
    <div className="phx-actions"><Action part={bind(6)}>Cancel</Action><Action part={bind(child?5:6)} primary>OK</Action></div>
  </Dialog>;
}

export function ColorPicker(props:RenderProps) {
  const {state,bind,node}=props;
  const child=node.id==="photocraft.layer-style-color-picker";
  const resolved=state==="confirmed" || state==="cancelled";
  const edited=state==="confirmed", color=edited?editedColor:baseColor;
  if(child) return <Composite props={props}
    parent={<Draft color={color} child={!resolved} surfacePart={bind(0)} bind={(index)=>bind(index,"photocraft.layer-style",index)}/>}
    child={!resolved && <PickerDialog props={props} bind={bind} child/>}/>;
  if (resolved) return <PhotoSurfaceFrame specimen={props} color={color} status="Foreground color">
    <div className="phx-color-result" {...bind(2)}><i style={{background:color}}/><div>Foreground color<strong>{color}</strong></div></div>
  </PhotoSurfaceFrame>;
  return <PhotoSurfaceFrame specimen={props} tool={state==="sampling"?"Eyedropper":"Move"} status={state==="sampling"?"Sample from canvas":"Foreground color"}>
    {state==="sampling" && <div className="phx-sample" {...bind(5)}><Icon name="symbol-color"/><code>{editedColor}</code></div>}
    <div className={"phx-layer"+(state==="sampling"?" phx-pick-sampling":"")}><PickerDialog props={props} bind={bind}/></div>
  </PhotoSurfaceFrame>;
}

export function ContourEditor(props:RenderProps) {
  const {state,bind}=props;
  const resolved=state==="confirmed" || state==="cancelled", edited=state==="editing"||state==="confirmed";
  return <Composite props={props}
    parent={<Draft effect="Bevel & Emboss" curve={edited?"Custom":"Linear"} child={!resolved} bind={(index)=>bind(index,"photocraft.layer-style",index)}/>}
    child={!resolved && <Dialog title="Contour Editor" className="phx-child" part={bind(0)}>
      <div className={state==="open"?"phx-focus":undefined} {...bind(1)}><Curve edited={edited}/></div>
      <div className="phx-line" {...bind(2)}><span>Input</span><b>{edited?"55":"0"}%</b><span>Output</span><b>{edited?"75":"0"}%</b></div>
      <div className="phx-line" {...bind(3)}><span>Preset</span><b>{edited?"Custom":"Linear"}</b></div>
      <div className="phx-actions"><Action part={bind(5)}>Cancel</Action><Action part={bind(4)} primary>OK</Action></div>
    </Dialog>}/>;
}
