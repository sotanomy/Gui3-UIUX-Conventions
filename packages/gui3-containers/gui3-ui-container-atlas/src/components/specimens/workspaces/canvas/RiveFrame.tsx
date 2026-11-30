import type { ReactNode } from "react";
import { Icon } from "../../../Icon";

export function RiveFrame({ children, animate = false, title = "Signal dial" }: { children: ReactNode; animate?: boolean; title?: string }) {
  return <div className="cv-rive cv-frame">
    <div className="cv-appbar"><span className="cv-rive-logo">r</span><b>{title}</b><span className="cv-mode">{animate ? "Animate" : "Design"}</span><span className="cv-tools"><Icon name="symbol-ruler"/><Icon name="layers"/></span></div>
    {children}
  </div>;
}
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <div className="cv-section"><b>{title}</b>{children}</div>;
}
export function Field({ name, value }: { name: string; value: string }) {
  return <div className="cv-field"><span>{name}</span><strong>{value}</strong></div>;
}
export function Dial({ active = false, selected = false, progress = active ? 1 : 0 }: {
  active?: boolean; selected?: boolean; progress?: number;
}) {
  const angle = -77 + progress * 153;
  const illuminatedTicks = Math.round(8 + progress * 10);
  return <div className={'cv-dial'+(selected?' cv-selected':'')}>
    <svg viewBox="0 0 140 120" aria-hidden="true">
      <circle cx="70" cy="61" r="46" fill="#1a272c" stroke="#5f7f7d" strokeWidth="2"/>
      {Array.from({length: 23},(_,i)=><path key={i} d={'M70 18v'+(i%4===0?'7':'4')} stroke={i < illuminatedTicks ? '#89f2c5' : '#526368'} strokeWidth="2.4" transform={`rotate(${-132+i*12} 70 61)`}/>)}
      <circle cx="70" cy="61" r="32" fill="#223436" stroke="#3d5556"/>
      <path d="M70 64l-3-6 3-29 3 29z" fill="#c2ffdc" transform={`rotate(${angle} 70 61)`}/>
      <circle cx="70" cy="61" r="5" fill="#d6f3dd"/>
      <text x="70" y="87" textAnchor="middle" fill="#a1c1ba" fontSize="7" fontFamily="monospace">SIGNAL</text>
    </svg>
  </div>;
}
