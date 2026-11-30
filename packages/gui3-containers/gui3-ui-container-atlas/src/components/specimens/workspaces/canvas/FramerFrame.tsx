import type { ReactNode, HTMLAttributes } from "react";
import { Icon } from "../../../Icon";

export function FramerFrame({children, preview = false}:{children:ReactNode; preview?:boolean}){
 return <div className="cv-framer cv-frame"><div className="cv-appbar"><Icon name="symbol-ruler"/><b>Field Editions</b><span className="cv-mode">{preview?'Preview':'Canvas'}</span><div className="cv-tools"><Icon name={preview?'close':'debug-start'}/></div></div>{children}</div>;
}
export function Contours({variant = 0}:{variant?:number}) {
 return <svg className="cv-contours" viewBox="0 0 180 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <rect width="180" height="110" fill={['#e4ecaf','#d3e7db','#f0d9bc'][variant%3]}/>
   <g fill="none" transform={`rotate(${variant*20-12} 93 54)`} stroke={['#788646','#56837b','#a77851'][variant%3]} strokeWidth="0.95">
   {Array.from({length:15},(_,i)=>{const scale=.24+i*.095;return <path key={i} transform={`translate(91 55) scale(${scale})`} d="M-99 8 C-85-37-60-57-23-47 C10-34 1-2 24-13 S55-55 84-25 C120 15 71 59 32 53 C6 52-3 40-18 33 C-44 23-77 54-99 8Z"/>})}</g>
 </svg>;
}
export function PrintPage({direction = "row", mode="wide", navProps, featureProps}:{direction?:string; mode?:string; navProps?:HTMLAttributes<HTMLElement>; featureProps?:HTMLAttributes<HTMLElement>}){
 return <div className={'cv-print '+mode}>
   <div className="cv-print-nav" {...navProps}><b>FIELD / PRESS</b><span className="cv-desktop-nav">Journal　 Editions　 Studio</span><span className="cv-tablet-nav">Editions　 Info</span><span className="cv-phone-nav">☰</span></div>
   <div className={'cv-print-feature '+direction} {...featureProps}><Contours/><div><small>FIELD NOTES　/　03</small><strong>Fault<br/>Lines</strong><i>Studies in elevation</i></div></div>
 </div>;
}
