import type { ReactNode, HTMLAttributes } from "react";
import type { RenderProps } from "../ContainerSpecimen";

export type MotionProps = Pick<RenderProps, "bind" | "state">;
export type Hit = HTMLAttributes<HTMLElement>;

export function Glyph({ name }: { name: string; }) {
  return <i className={`codicon codicon-${name}`} aria-hidden="true" />;
}

export function Frame({ title, children, app = "Pr" }: { title: string; children: ReactNode; app?: string; }) {
  return <div className="ad-motion">
    <div className="mo-title">
      <b className={app === "Ae" ? "mo-ae" : ""}>{app}</b>
      <strong>{title}</strong>
      <span className="mo-title-rule" />
      <Glyph name="ellipsis" />
    </div>
    <div className="mo-content">{children}</div>
  </div>;
}

export function Film({ cool = false, fixed = false }: { cool?: boolean; fixed?: boolean; }) {
  return <svg className="mo-film" viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-label={cool ? "Blue-hour mountain frame" : "Sunlit mountain frame"} role="img">
    <rect width="360" height="160" fill={cool ? "#799aa9" : "#e8cba0"} />
    <circle cx={cool && !fixed ? 259 : 236} cy="42" r="21" fill={cool ? "#cad9ce" : "#ffecae"} />
    <path d="M0 94 36 81 73 88 108 56 136 68 172 42 195 64 220 51 273 87 325 60 360 72V160H0Z" fill={cool ? "#5c808f" : "#c09b77"} />
    <path d="M0 110 46 87 69 103 127 72 145 79 163 70 228 114 278 87 313 94 360 76V160H0Z" fill={cool ? "#3e6676" : "#92796b"} />
    <path d="M0 119 42 112 92 125 129 104 161 115 202 91 261 107 293 99 360 118V160H0Z" fill={cool ? "#294956" : "#59665d"} />
    <path d="M0 160V135L49 123 99 137 153 120 197 129 259 118 295 121 360 108V160Z" fill={cool ? "#1e3540" : "#354940"} />
    <path d="M60 160 131 134 192 128 211 123 244 122 212 127 194 132 157 139 123 147 106 160Z" fill={cool ? "#709da5" : "#d8c59d"} />
  </svg>;
}

export function CompositionArt() {
  return <div className="mo-composition">
    <svg viewBox="0 0 260 145" preserveAspectRatio="xMidYMid meet" aria-label="Illustrative composition of overlapping vector shapes" role="img">
      <path d="M25 94 68 22H113L69 94Z" fill="#f09b58" />
      <path d="M76 94 120 22H164L120 94Z" fill="#f4bd82" />
      <circle cx="184" cy="70" r="42" fill="#b8afd6" />
      <circle cx="184" cy="70" r="21" fill="#424554" />
      <path d="M30 117H231" stroke="#80a9b0" strokeWidth="2" />
    </svg>
  </div>;
}

export function Rail({ audio = false, multi = false, comp = false }: { audio?: boolean; multi?: boolean; comp?: boolean; }) {
  return <div className="mo-rail">
    <div className="mo-ruler">
      <span>00:00</span>
      <span>00:04</span>
      <span>00:08</span>
      <span>00:12</span>
    </div>
    <div className="mo-track">
      <small>{comp ? "02" : "V1"}</small>
      <div className={`mo-clip ${audio ? "" : "mo-selected"}`}>{comp ? "Title" : "Ridge 01"}</div>
      <div className={`mo-clip alt ${multi ? "mo-selected" : ""}`}>{comp ? "Shapes" : "Ridge 02"}</div>
    </div>
    <div className="mo-track">
      <small>{comp ? "01" : "A1"}</small>
      <div className={`mo-clip sound ${audio ? "mo-selected" : ""}`}>{comp ? "Background" : "Location tone"}</div>
    </div>
    <div className="mo-cti" />
  </div>;
}

export function Field({ label, children, hit }: { label: string; children: ReactNode; hit?: Hit; }) {
  return <div className="mo-field">
    <span>{label}</span>
    <span className="mo-value" {...hit}>{children}</span>
  </div>;
}

export function Group({ title, children, hit }: { title: string; children: ReactNode; hit?: Hit; }) {
  return <section className="mo-group" {...hit}>
    <strong>
      <Glyph name="chevron-down" />{title}</strong>{children}</section>;
}

export function Chip({ name, children, hit, active = false }: { name?: string; children?: ReactNode; hit?: Hit; active?: boolean; }) {
  return <span className={`mo-chip ${active ? "mo-active" : ""}`} {...hit}>{name && <Glyph name={name} />}{children}</span>;
}
