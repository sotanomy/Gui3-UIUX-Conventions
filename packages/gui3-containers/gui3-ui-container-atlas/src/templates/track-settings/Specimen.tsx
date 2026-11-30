import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import type { TemplateProps } from "../types";

export function Specimen({ state, live, part }: TemplateProps) {
  const [open, setOpen] = useState(state !== "closed");
  const [invalid, setInvalid] = useState(state === "invalid");
  const [scale, setScale] = useState(20);
  const [draft, setDraft] = useState(state === "invalid" ? "0" : "20");
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = (restore: boolean) => {
    setOpen(false);
    if (restore) trigger.current?.focus();
  };
  useEffect(() => {
    if (!open || !live) return;
    field.current?.focus();
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !anchor.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open, live]);

  return <div className="g3t-body g3t-analog">
    <div className="g3t-scope-label">Oscilloscope <span>CH 01</span></div>
    <div className="g3t-analog-head"><b>Analog A</b><span className="g3t-readout" {...part("scale")}>{scale} mV/div</span>
      <div className="g3t-anchor" ref={anchor}>
        {live ? <button className="g3t-icon" type="button" ref={trigger} aria-label="Track settings" aria-expanded={open} aria-haspopup="dialog" aria-controls={open ? id + "-panel" : undefined} onClick={() => {
          if (open) close(true);
          else { setDraft(String(scale)); setInvalid(false); setOpen(true); }
        }}><Icon name="settings-gear"/></button> : <span className="g3t-icon" {...part("trigger")}><Icon name="settings-gear"/></span>}
        {open && <div id={id + "-panel"} className="g3t-pop" {...part("panel")} role="dialog" aria-label="Track settings">
          <strong>Track settings</strong>
          <form onSubmit={event => {
            event.preventDefault();
            if (!live) return;
            const value = Number(draft);
            if (!/^\d+$/.test(draft) || value < 1 || value > 100) { setInvalid(true); field.current?.focus(); return; }
            setScale(value); close(true);
          }}>
            <label htmlFor={live ? id + "-field" : undefined}>Vertical scale</label>
            <div className="g3t-inputline">{live ? <input id={id+"-field"} ref={field} inputMode="numeric" value={draft} onChange={e => { setDraft(e.target.value); setInvalid(false); }} aria-invalid={invalid} aria-describedby={invalid ? id+"-error" : undefined}/> : <span className={invalid ? "is-invalid" : ""} {...part("field")}>{draft}</span>}<small>mV/div</small></div>
            {invalid && <small className="g3t-error" role="status" id={id+"-error"} {...part("error")}>Enter a whole number from 1 to 100.</small>}
            {live ? <button className="g3t-apply" type="submit">Apply</button> : <span className="g3t-apply" {...part("apply")}>Apply</span>}
          </form>
        </div>}
      </div>
    </div>
    <div className="g3t-analog-grid"><svg viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" transform={`translate(0 45) scale(1 ${20 / scale}) translate(0 -45)`} d="M0 45 Q12 12 24 45 T48 45 T72 45 T96 45 T120 45 T144 45 T168 45 T192 45 T216 45 T240 45 T264 45 T288 45 T312 45 T336 45 T360 45 T384 45 T408 45"/></svg></div>
  </div>;
}
