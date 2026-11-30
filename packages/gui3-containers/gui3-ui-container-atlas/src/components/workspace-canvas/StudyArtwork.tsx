import type { ReactNode } from "react";
import { layers, type LayerId } from "./model";

type Select = (layer: LayerId) => void;
function ObjectTarget({ id, active, onSelect, children }: {id: LayerId; active: LayerId; onSelect: Select; children: ReactNode}) {
  return <g className="wc-object" role="button" tabIndex={0} aria-pressed={id === active}
      aria-label={`Select ${layers.find(layer => layer.id === id)?.name} on canvas`} data-wc-object={id}
      onClick={() => onSelect(id)}
      onKeyDown={e => {if(e.key === "Enter" || e.key === " ") {e.preventDefault();e.stopPropagation();onSelect(id);}}}>
      {children}
    </g>;
}
function SelectionFrame({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return <g className="wc-selection" fill="none" aria-hidden="true">
    <rect x={x} y={y} width={width} height={height}/>
    {[[x,y],[x+width,y],[x,y+height],[x+width,y+height]].map(([cx,cy])=>
      <rect key={cx+"-"+cy} x={cx-2} y={cy-2} width="4" height="4" fill="var(--vscode-focusBorder)"/>)}
  </g>;
}
function Ribbon({gradient}: {gradient: string}) {
  return <g fill="none" stroke={`url(#${gradient})`} strokeWidth="2.25" strokeLinecap="round">
    {Array.from({length:29},(_,i)=>{
      const t=i/28;
      return <path key={i} d={`M ${20+t*26} ${115-t*16} C ${54+t*15} ${119-t*7}, ${40+t*36} ${38-t*13}, ${78+t*20} ${41+t*3} S ${103+t*14} ${133-t*24}, ${147+t*10} ${90-t*45}`}/>;
    })}
  </g>;
}

export function StudyArtwork({active,onSelect,prefix}: {active:LayerId;onSelect:Select;prefix:string}) {
  const gradient = prefix+"-ribbon";
  return <>
    <defs>
      <linearGradient id={gradient} x1="0" y1="1" x2="1" y2="0" gradientUnits="objectBoundingBox">
        <stop offset="0" stopColor="#797bff"/><stop offset=".32" stopColor="#cda0ff"/><stop offset=".6" stopColor="#ff92b4"/><stop offset=".81" stopColor="#ffc998"/><stop offset="1" stopColor="#fff3c9"/>
      </linearGradient>
      <linearGradient id={prefix+"-paper"} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#39224c"/><stop offset=".55" stopColor="#392a59"/><stop offset="1" stopColor="#202b4b"/>
      </linearGradient>
    </defs>
    <ObjectTarget id="frame" active={active} onSelect={onSelect}>
      <g transform="translate(17 37)">
        <text className="wc-obj-label" y="-9">Responsive frame</text>
        <rect width="178" height="142" rx="3" fill={`url(#${prefix}-paper)`} stroke="#655477"/>
        <path d="M12 20v-8h8m138 0h8v8M12 122v8h8m138 0h8v-8" fill="none" stroke="#aaa0be" opacity=".65"/>
        <Ribbon gradient={gradient}/>
        {active==="frame" && <SelectionFrame x={0} y={0} width={178} height={142}/>}
      </g>
    </ObjectTarget>
    <ObjectTarget id="grid" active={active} onSelect={onSelect}>
      <g transform="translate(242 37)">
        <text className="wc-obj-label" y="-9">Tile grid</text>
        <rect width="166" height="75" rx="4" fill="#26273c" stroke="#57536f"/>
        <g transform="translate(8 8)">
          <rect width="72.5" height="27" rx="2" fill="#7866a4"/>
          <path d="M0 26 Q16 1 37 12 T72.5 0 V27 H0Z" fill="#af9bd7"/>
          <rect x="77.5" width="72.5" height="27" rx="2" fill="#594a70"/>
          <path d="M86 22 q14-18 28-6 t28-12" fill="none" stroke="#ffbb99" strokeWidth="2.5"/>
          <rect y="32" width="72.5" height="27" rx="2" fill="#594a70"/>
          <path d="M7 52 h12m4 0h10m4 0h13" stroke="#deb8d7" strokeWidth="2.5"/>
          <rect x="77.5" y="32" width="72.5" height="27" rx="2" fill="#8e627b"/>
          <circle cx="125" cy="46" r="10" fill="#efad9f"/>
        </g>
        {active==="grid" && <SelectionFrame x={0} y={0} width={166} height={75}/>}
      </g>
    </ObjectTarget>
    <ObjectTarget id="transition" active={active} onSelect={onSelect}>
      <g transform="translate(214 158)">
        <rect x="-2" y="-31" width="221" height="69" fill="transparent"/>
        <text className="wc-obj-label" x="3" y="-9">Hover transition</text>
        <rect x="0" width="58" height="26" rx="5" fill="#302e44" stroke="#665f7d"/>
        <circle cx="11" cy="13" r="3" fill="#a29ac3"/><text className="wc-state-label" x="20" y="17">Idle</text>
        <path d="M58 13H136" stroke={active==="transition"?"#e5c2ff":"#b59acc"} strokeWidth={active==="transition"?2.5:1.5}/>
        <path d="M137 13l-6-4v8z" fill="#c8a6de"/><circle cx="95" cy="13" r="3" fill="#e8bad9"/>
        <rect x="139" width="68" height="26" rx="5" fill="#40304c" stroke="#967299"/>
        <circle cx="151" cy="13" r="3" fill="#f2b4c7"/><text className="wc-state-label" x="160" y="17">Hover</text>
        {active==="transition" && <SelectionFrame x={-4} y={-4} width={215} height={34}/>}
      </g>
    </ObjectTarget>
  </>;
}
