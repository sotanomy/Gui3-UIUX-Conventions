import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../../Icon";

export type PartBinding = HTMLAttributes<HTMLElement>;
export const guide = "Coast field guide";
export const kit = "Field kit";

export function DocumentFrame({app,title,tools,children}:{app:"AFFiNE"|"Craft";title:string;tools?:ReactNode;children:ReactNode}) {
  return <div className={`dw-host dw-${app.toLowerCase()}`}>
    <div className="dw-doc-bar"><span className="dw-wordmark">{app === "AFFiNE" ? "A" : "C"}</span><span className="dw-host-file">{title}</span><span className="dw-doc-tools">{tools}</span></div>
    <div className="dw-document-room">{children}</div>
  </div>;
}
export function Chip({children,active=false}:{children:ReactNode;active?:boolean}) {
  return <span className={`dw-chip ${active ? "is-active" : ""}`}>{children}</span>;
}
export function NoteBlock({name,children,attrs}:{name:string;children?:ReactNode;attrs?:PartBinding}) {
  return <div {...attrs} className="dw-prose-block"><strong>{name}</strong><p>{children}</p></div>;
}
export function ShoreMap() {
  return <svg className="dw-map" viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden="true">
    <rect width="240" height="76" fill="#a6d6c7"/>
    <path fill="#eee2ab" d="M0 0H42C31 17 72 15 74 27S51 42 81 54S100 67 106 76H0z"/>
    {[0,1,2,3,4].map(i=><path key={i} stroke={i===0?"#457765":"#63a898"} strokeWidth={i===0?1.8:1.05} fill="none" transform={`translate(${i*15} 0)`} d="M42 -3C32 17 72 15 74 27S51 42 81 54S100 67 106 80"/>)}
    <path d="M22 34L50 23L90 42L144 21L177 32" fill="none" stroke="#644f39" strokeWidth="1.4" strokeDasharray="3 3"/>
    <circle cx="50" cy="23" r="3" fill="#554e3f"/><circle cx="144" cy="21" r="3" fill="#554e3f"/>
  </svg>;
}
export function CraftPaper({child=false,children,attrs}:{child?:boolean;children?:ReactNode;attrs?:PartBinding}) {
  return <div className="dw-craft-sheet" {...attrs}><small>{child ? "GUIDE / INSIDE THE BAG" : "RESEARCH NOTE"}</small><h3>{child?kit:guide}</h3>
    {child?<><p>Pack these before the shore walk.</p><div className="dw-check"><Icon name="check"/>Field notebook</div><div className="dw-check"><Icon name="circle-outline"/>Hand lens</div><div className="dw-check"><Icon name="circle-outline"/>Tide chart</div></>
      :<><p>Notes for the next shoreline survey.</p>{children ?? <><ShoreMap/><NoteBlock name="Tide pools">Record the change at the waterline.</NoteBlock></>}</>}
  </div>;
}
