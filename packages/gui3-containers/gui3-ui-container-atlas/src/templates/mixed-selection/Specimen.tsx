import { useId, useState } from "react";
import type { TemplateProps } from "../types";

const names = ["Clock", "Enable"];
const keys = ["clock", "enable"];
export function Specimen({ state, live, part }: TemplateProps) {
  const [selected, setSelected] = useState([true, state !== "single"]);
  const [widths, setWidths] = useState(state === "applied" ? [2, 2] : [1, 3]);
  const [draft, setDraft] = useState<number | null>(null);
  const id = useId();
  const values = widths.filter((_, i) => selected[i]);
  const mixed = new Set(values).size > 1;
  const shared = values.length && !mixed ? values[0] : null;
  const field = draft ?? shared ?? "";
  const message = values.length === 1 ? "1 track selected" : `${values.length} tracks selected`;
  return <div className="g3t-body g3t-mixed">
    <div className="g3t-mixed-rows"><h4>Channels</h4>
      {names.map((name, i) => <label key={name} className={`g3t-prop-track ${selected[i] ? "is-selected" : ""}`} {...part(keys[i])}>
        {live ? <input type="checkbox" checked={selected[i]} onChange={e => {
          setSelected(selected.map((v,j) => j === i ? e.target.checked : v)); setDraft(null);
        }}/> : <span className="g3t-check" aria-hidden="true">{selected[i] ? "✓" : ""}</span>}
        <b>{name}</b><span className="g3t-stroke" style={{height:widths[i]}}/><small>{widths[i]} px</small>
      </label>)}
    </div>
    <div className="g3t-mixed-fields"><h4>Properties</h4><p {...part("scope")} aria-live="polite">{message}</p>
      <label htmlFor={live ? id : undefined}>Stroke width</label>
      {live ? <select id={id} value={field} disabled={!values.length} onChange={e => setDraft(Number(e.target.value))}>
        {field === "" && <option disabled value="">{values.length ? "Mixed" : "No selection"}</option>}
        {[1,2,3,4].map(v => <option key={v} value={v}>{v} px</option>)}
      </select> : <span className="g3t-select" {...part("value")}>{mixed ? "Mixed" : shared + " px"} <i>⌄</i></span>}
      {live ? <button className="g3t-apply" type="button" disabled={draft === null || !values.length} onClick={() => {
        if (draft === null) return;
        setWidths(widths.map((v,i) => selected[i] ? draft : v)); setDraft(null);
      }}>Apply to selection</button> : <span className="g3t-apply" {...part("apply")}>Apply to selection</span>}
    </div>
  </div>;
}
