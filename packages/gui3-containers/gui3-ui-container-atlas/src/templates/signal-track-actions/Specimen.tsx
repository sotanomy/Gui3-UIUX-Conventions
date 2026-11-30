import { useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import type { TemplateProps } from "../types";
import { Waveform } from "../Waveform";

export function Specimen({ state, live, part }: TemplateProps) {
  const [hover, setHover] = useState(state === "hover");
  const [focus, setFocus] = useState(state === "focused");
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pinned, setPinned] = useState(false);
  const name = useRef<HTMLButtonElement>(null);
  const revealed = !dismissed && (hover || focus);
  const track = part("track");
  return <div className="g3t-body g3t-tracks">
    <div className="g3t-ruler"><span>Channels</span><span>0 μs</span><span>4 μs</span><span>8 μs</span></div>
    <div className={`g3t-track ${revealed ? "is-revealed" : ""} ${focus ? "is-focused" : ""}`}
      {...track}
      onPointerEnter={live ? () => { setHover(true); setDismissed(false); } : track.onPointerEnter}
      onPointerLeave={live ? () => setHover(false) : undefined}
      onFocus={live ? (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDismissed(false); setFocus(true); } : track.onFocus}
      onBlur={live ? (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false); } : undefined}
      onKeyDown={live ? (event) => {
        if (event.key === "Escape") { name.current?.focus(); setDismissed(true); }
      } : track.onKeyDown}>
      {live ? <button type="button" ref={name} className="g3t-trackname" aria-expanded={revealed} onClick={() => { setDismissed(false); setFocus(true); }}>
        {pinned && <Icon name="pin"/>}Clock
      </button> : <span className="g3t-trackname">Clock</span>}
      <div className="g3t-wave-cell" {...part("wave")}>{visible ? <Waveform/> : <small>Hidden</small>}</div>
      <div className="g3t-actioncell">{revealed && <div className="g3t-actions" {...part("actions")} role="group" aria-label="Clock actions">
        {live ? <>
          <button type="button" aria-label="Show clock waveform" aria-pressed={visible} onClick={() => setVisible(!visible)}><Icon name={visible ? "eye" : "eye-closed"}/></button>
          <button type="button" aria-label="Pin clock" aria-pressed={pinned} onClick={() => setPinned(!pinned)}><Icon name="pin"/></button>
        </> : <>
          <span className="g3t-icon" {...part("visibility")}><Icon name="eye"/></span>
          <span className="g3t-icon" {...part("pin")}><Icon name="pin"/></span>
        </>}
      </div>}</div>
    </div>
    <div className="g3t-track g3t-secondary"><span className="g3t-trackname">Enable</span><div className="g3t-wave-cell"><Waveform variant={1}/></div><div/></div>
  </div>;
}
