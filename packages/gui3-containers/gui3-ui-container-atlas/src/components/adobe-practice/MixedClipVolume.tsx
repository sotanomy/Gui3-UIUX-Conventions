import { useRef, useState } from "react";
import { Icon } from "../Icon";

const clipNames = ["Opening", "Interview", "Room tone"];
const initialVolumes = [-12, -6, -6];
const limit = (value: number) => Math.min(12, Math.max(-60, value));

export function MixedClipVolume() {
  const [volumes, setVolumes] = useState(initialVolumes);
  const [selected, setSelected] = useState([0, 1]);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");
  const field = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; initial: number[]; moved: boolean; indexSet: number[] } | null>(null);
  const mixed = selected.some((index) => volumes[index] !== volumes[selected[0]]);
  const readout = mixed || !selected.length ? "—" : String(volumes[selected[0]]);
  function toggle(index: number) {
    setDraft(null);
    setError("");
    setSelected((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  }
  function adjust(delta: number, initial: number[], indices: number[]) {
    setVolumes(initial.map((value, index) => indices.includes(index) ? limit(value + delta) : value));
  }
  function commit() {
    const value = Number(draft);
    if (!draft?.trim() || !Number.isFinite(value) || limit(value) !== value) {
      setError("Enter a volume between −60 and 12 dB.");
      return;
    }
    setVolumes(volumes.map((current, index) => selected.includes(index) ? Math.round(value * 10) / 10 : current));
    closeEditor();
  }
  function closeEditor() {
    setDraft(null);
    setError("");
    requestAnimationFrame(() => field.current?.focus({ preventScroll: true }));
  }
  return (
    <>
      <p className="ap-instructions">Select clips with different levels. Drag the dash to adjust them together, or activate it to enter one volume for the selection.</p>
      <div className="ap-clips" role="group" aria-label="Audio clips">
        {clipNames.map((name, index) => (
          <button key={name} type="button" aria-pressed={selected.includes(index)} onClick={() => toggle(index)}>
            <span><Icon name={selected.includes(index) ? "check" : "circle-outline"} />{name}</span>
            <b>{volumes[index]} dB</b>
          </button>
        ))}
      </div>
      <div className="ap-volume-panel">
        <div className="ap-panel-count" role="status">{selected.length} {selected.length === 1 ? "clip" : "clips"} selected</div>
        <div className="ap-volume-control">
          <strong>Volume</strong>
          {draft !== null ? <form className="ap-volume-form" onSubmit={(event) => { event.preventDefault(); commit(); }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                closeEditor();
              }
            }}>
            <input autoFocus type="number" step="0.1" min="-60" max="12" aria-label="Set selected clip volume in dB"
              aria-invalid={!!error} value={draft} onChange={(event) => { setDraft(event.target.value); setError(""); }} />
            <button type="submit" className="subtle-button">Apply</button>
            <button type="button" className="ap-cancel" onClick={closeEditor}>Cancel</button>
          </form> :
          <button type="button" className="ap-scrub" ref={field} disabled={!selected.length}
            aria-label={mixed ? "Mixed volume. Drag to adjust or enter a value" : "Edit selected clip volume"}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { x: event.clientX, initial: volumes.slice(), moved: false, indexSet: [...selected] };
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const distance = event.clientX - start.x;
              if (!start.moved && Math.abs(distance) < 6) return;
              start.moved = true;
              adjust(Math.round(distance / 8), start.initial, start.indexSet);
            }}
            onPointerCancel={() => {
              if (drag.current) setVolumes(drag.current.initial);
              drag.current = null;
            }}
            onClick={() => {
              const moved = drag.current?.moved;
              drag.current = null;
              if (!moved) setDraft(mixed ? "" : readout);
            }}>{readout} <small>dB</small></button>}
        </div>
        {error && <div className="ap-error" role="alert">{error}</div>}
        <div className="ap-gain-step">
          <span>Adjust selection</span>
          {[-1, 1].map((delta) => <button type="button" key={delta} className="subtle-button"
            disabled={!selected.length || draft !== null} onClick={() => adjust(delta, volumes, selected)}>
            {delta > 0 ? "+1" : "−1"} dB
          </button>)}
        </div>
      </div>
    </>
  );
}
