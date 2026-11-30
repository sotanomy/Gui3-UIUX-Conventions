import {useEffect, useId, useRef, useState} from "react";
import {Icon} from "@gui3/ux-core/icons";
import {trackStates, type TrackStateId} from "./states";
import "./track.css";

const validationMessage = "Enter a whole number from 1 to 100.";
const amplitudeMv = 35;
const divisions = 24;

function Waveform({scale}: {scale: number}) {
  const title = useId();
  const clip = useId();
  const points = Array.from({length: 361}, (_, index) => {
    const x = index * 2;
    const millivolts = Math.sin(index / 19) * amplitudeMv;
    const y = 84 - millivolts / scale * divisions;
    return x + "," + y.toFixed(2);
  }).join(" ");
  return <svg viewBox="0 0 720 168" role="img" aria-labelledby={title}>
    <title id={title}>{`Analog A · 35 mV peak sine wave at ${scale} mV per division`}</title>
    <defs><clipPath id={clip}><rect width="720" height="168"/></clipPath></defs>
    <g className="track-grid" aria-hidden="true">
      {[12,36,60,84,108,132,156].map(y => <line x1={0} x2={720} y1={y} y2={y} key={y}/>)}
      {[0,72,144,216,288,360,432,504,576,648,720].map(x => <line x1={x} x2={x} y1={0} y2={168} key={x}/>)}
    </g>
    <line className="track-zero" x1={0} x2={720} y1={84} y2={84}/>
    <polyline data-part="waveform" points={points} className="track-trace" clipPath={"url(#"+clip+")"}/>
  </svg>;
}

export function TrackSettings({initialState = "closed"}: {initialState?: TrackStateId}) {
  const fixture = trackStates[initialState];
  const [scale, setScale] = useState<number>(fixture.committed);
  const [draft, setDraft] = useState<string>(fixture.draft);
  const [open, setOpen] = useState<boolean>(fixture.expanded);
  const [invalid, setInvalid] = useState<boolean>(fixture.invalid);
  const id = useId();
  const panel = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    field.current?.focus();
    const doc = trigger.current?.ownerDocument;
    if (!doc) return;
    function outside(event: PointerEvent) {
      if (event.composedPath().includes(trigger.current!) || event.composedPath().includes(panel.current!)) return;
      setOpen(false);
      setDraft(String(scale));
      setInvalid(false);
    }
    doc.addEventListener("pointerdown", outside, true);
    return () => doc.removeEventListener("pointerdown", outside, true);
  }, [open, scale]);

  function close() {
    setOpen(false);
    setInvalid(false);
    trigger.current?.focus();
  }
  function apply() {
    const value = Number(draft.trim());
    if (!/^\d+$/.test(draft.trim()) || !Number.isInteger(value) || value < 1 || value > 100) {
      setInvalid(true);
      field.current?.focus();
      return;
    }
    setScale(value);
    close();
  }
  return <section className="track-settings" aria-label="Analog A track">
    <header className="track-head"><div><span aria-hidden="true" className="track-channel"/> <strong>Analog A</strong></div>
      <div><output data-part="scale" aria-live="polite">{scale} mV/div</output>
        <button type="button" className="track-gear" ref={trigger} data-part="trigger" aria-label="Track settings" title="Track settings"
          aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id+"-panel" : undefined}
          onClick={() => {setDraft(String(scale)); setInvalid(false); setOpen(previous => !previous);}}><Icon name="settings" size={16}/></button>
      </div>
      {open && <form ref={panel} className="track-panel" data-part="panel" role="dialog" aria-labelledby={id+"-title"} id={id+"-panel"}
        onSubmit={event => {event.preventDefault(); apply();}} onKeyDown={event => {
          if (event.key === "Escape") {event.preventDefault(); event.stopPropagation(); setDraft(String(scale)); close();}
        }}>
        <h3 id={id+"-title"}>Track settings</h3>
        <label htmlFor={id+"-scale"}>Vertical scale</label>
        <div className="track-value"><input ref={field} data-part="field" id={id+"-scale"} inputMode="numeric" type="text" value={draft}
          aria-invalid={invalid || undefined} aria-describedby={id+"-unit"+(invalid ? " "+id+"-error" : "")}
          onChange={event => {setDraft(event.target.value); setInvalid(false);}}/><span id={id+"-unit"}>mV/div</span></div>
        {invalid && <p className="track-error" data-part="error" id={id+"-error"} role="alert">{validationMessage}</p>}
        <div className="track-actions"><button type="button" onClick={() => {setDraft(String(scale)); close();}}>Cancel</button><button type="submit" data-part="apply">Apply</button></div>
      </form>}
    </header>
    <Waveform scale={scale}/>
    <footer><span>Amplitude <strong>35 mV peak</strong></span><span>Synthetic signal</span></footer>
  </section>;
}
