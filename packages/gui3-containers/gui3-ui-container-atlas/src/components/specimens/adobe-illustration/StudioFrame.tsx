import type { ReactNode } from "react";
import { Icon } from "../../Icon";
import "./studio-frame.css";

interface StudioFrameProps {
  product: "Illustrator" | "Photoshop";
  documentName: string;
  panel?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
}

/** The workspace owns canvas and dock proportions for all illustration specimens. */
export function StudioFrame({ product, documentName, panel, toolbar, children }: StudioFrameProps) {
  const vector = product === "Illustrator";
  return (
    <div className={`il-studio il-${vector ? "vector" : "raster"}`}>
      <div className="il-document-bar">
        <span className="il-product-mark" aria-hidden="true">{vector ? "Ai" : "Ps"}</span>
        <strong>{documentName}</strong><span className="il-file-meta">66.7% · RGB</span>
      </div>
      <div className="il-workarea">
        <aside className="il-tools" aria-label="Document tools">
          {toolbar || <>{["activate-breakpoints", "move", "symbol-color", "paintcan", "symbol-text", "zoom-in"].map((name) => <Icon key={name} name={name}/>)}</>}
        </aside>
        <div className="il-stage">{children}</div>
        {panel && <aside className="il-panel" aria-label="Document panel">{panel}</aside>}
      </div>
    </div>
  );
}

type Tone = "normal" | "overlay" | "solo" | "filtered" | "outline";
export function Artwork({ variant, selected, tone = "normal", className = "" }: {
  variant: "photoshop" | "illustrator"; selected?: boolean; tone?: Tone; className?: string;
}) {
  const vector = variant === "illustrator";
  return <svg viewBox="0 0 236 165" role="img" aria-label={vector ? "Vector shape study" : "Layered landscape study"} className={`il-art il-art-${variant} il-tone-${tone} ${className}`}>
    {vector ? <>
      <rect width="236" height="165" fill="#fbf5e9"/>
      <path d="M43 116 84 41l44 75z" fill="#3c5670"/>
      <circle cx="138" cy="77" r="40" fill="#f67f49"/>
      <path d="M104 116c0-19 16-34 35-34s35 15 35 34z" fill="#f6bd75"/>
      <path d="m60 126 119 0" stroke="#607985" strokeWidth="1.5"/>
      {selected && <g fill="#fff" stroke="#247bd1" strokeWidth="1"><rect x="40" y="34" width="141" height="91" fill="none" strokeDasharray="3 2"/>{[[40,34],[181,34],[40,125],[181,125]].map(([x,y])=><rect key={x+','+y} x={x-2} y={y-2} width="4" height="4"/>)}</g>}
    </> : <>
      {tone !== "solo" && <rect width="236" height="165" fill="#f5cfaa"/>}
      {tone !== "solo" && <g><circle cx="155" cy="50" r="25" fill="#ef8a59"/><path d="m0 101 44-45 32 26 36-42 47 45 33-24 44 33v71H0z" fill="#b68075"/><path d="m0 112 54-34 37 23 39-27 46 28 33-18 27 16v65H0z" fill="#7e8086"/></g>}
      <path d="M0 126q40-33 76-17t65-4q32-22 95-11v71H0z" fill="#385b65"/>
      <path d="M0 140q37-23 71-13t71-6q29-19 94-13v57H0z" fill="#294b50"/>
      {tone === "overlay" && <path d="M0 126q40-33 76-17t65-4q32-22 95-11v71H0z" fill="#ef4797" opacity=".65"/>}
      {selected && <rect x="129.5" y="24.5" width="51" height="51" fill="none" stroke="#395877" strokeDasharray="3 2"/>}
    </>}
  </svg>;
}
