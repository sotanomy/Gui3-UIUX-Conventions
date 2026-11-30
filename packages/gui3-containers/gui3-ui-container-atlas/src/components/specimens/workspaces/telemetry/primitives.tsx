import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../../Icon";

type Target = HTMLAttributes<HTMLElement>;
interface TileProps {
  title: string;
  icon: string;
  children: ReactNode;
  header?: Target;
  accent?: boolean;
  headerAction?: ReactNode;
}
export function Tile({ title, icon, children, header, accent = false, headerAction }: TileProps) {
  return <section className={`tg-tile${accent ? " tg-selected" : ""}`}>
    <div className="tg-title" {...header}>
      <Icon name={icon}/><b>{title}</b><span className="tg-spacer"/>
      {headerAction ?? <Icon name="ellipsis"/>}
    </div>
    <div className="tg-tile-body">{children}</div>
  </section>;
}
export function velocityAt(t:number) {
  return 3.5+2*Math.sin(t*.25)+1.1*Math.sin(t*1.4)+.5*Math.cos(t*3);
}
export function Plot({domain=[0,20],cursor=8,hover,series="velocity"}:{domain?:[number,number];cursor?:number;hover?:number;series?:"velocity"|"steering"}) {
  const [start,end]=domain;
  function y(t:number){return series==="velocity"?100-10*velocityAt(t):55-15*Math.cos(t*.8)+19*Math.sin(t*.31);}
  const points=Array.from({length:100},(_,i)=>`${i/99*300},${y(start+(end-start)*i/99)}`).join(" ");
  return <div className="tg-plot"><svg viewBox="0 0 300 105" preserveAspectRatio="none" aria-label={series+" by recording time"}><path d="M0 20H300 M0 50H300 M0 80H300 M60 0V105 M120 0V105 M180 0V105 M240 0V105" fill="none" stroke="#374152" strokeWidth=".7"/><polyline points={points} fill="none" stroke={series==="velocity"?"#71e1ba":"#c5a1ff"} strokeWidth="2" vectorEffect="non-scaling-stroke"/><line x1={(cursor-start)/(end-start)*300} x2={(cursor-start)/(end-start)*300} y1="0" y2="105" stroke="#f6d993" vectorEffect="non-scaling-stroke"/>{hover!==undefined&&<line x1={(hover-start)/(end-start)*300} x2={(hover-start)/(end-start)*300} y1="0" y2="105" stroke="white" strokeDasharray="3 3"/>}</svg><div className="tg-axis"><span>{start} s</span><span>{end} s</span></div></div>;
}
export function Scene({hidden=false,point=false}:{hidden?:boolean;point?:boolean}){
  const cloud=Array.from({length:64},(_,i)=>{const a=(i%16)*Math.PI/8, r=23+(i%5)*7;return [87+Math.cos(a)*r,53+Math.sin(a)*r*.42-Math.floor(i/16)*7]});
  return <svg className="tg-scene" viewBox="0 0 160 94" aria-label={hidden?"Empty spatial grid":"Example point cloud above spatial grid"}><g fill="none" stroke="#3d475b" strokeWidth=".7">{Array.from({length:12},(_,i)=><path key={i} d={`M${-95+i*24} 94l150 -75 M${-55+i*24} 19l150 75`}/>)}</g>{!hidden&&<g>{cloud.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={point&&i===12?3.3:1.45} fill={point&&i===12?"#f8d584":i%4===0?"#d1b1ff":"#7ee3cf"}/>)}</g>}</svg>
}
export function Fields({rows}:{rows:[string,string][]}){return <div className="tg-fields">{rows.map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>}
export function Item({children,icon}:{children:ReactNode;icon:string}){return <div className="tg-item"><Icon name={icon}/>{children}</div>}
