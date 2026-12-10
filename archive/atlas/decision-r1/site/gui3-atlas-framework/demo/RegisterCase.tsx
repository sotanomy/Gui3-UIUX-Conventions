import { useState } from "react";

const registers = [
  { id: 0, name: "CTRL", label: "Control", address: "0x00", initial: "09" },
  { id: 1, name: "MASK", label: "Interrupt mask", address: "0x04", initial: "2F" },
  { id: 2, name: "MODE", label: "Capture mode", address: "0x08", initial: "03" },
];

export function RegisterCase({ fixtureState = "stored" }: { fixtureState?: "stored" | "pending" | "applied" } = {}) {
  const [selected, select] = useState(0);
  const [values, setValues] = useState(() => registers.map(register => register.id === 0 && fixtureState === "applied" ? "A5" : register.initial));
  const [drafts, setDrafts] = useState<Record<number, string>>(() => fixtureState === "pending" ? { 0: "A5" } : {});
  const [message, setMessage] = useState(fixtureState === "applied" ? "CTRL updated to 0xA5" : "");
  const register = registers.find(item => item.id === selected)!;
  const value = values[selected];
  const draft = drafts[selected] ?? value;
  const valid = /^[0-9a-f]{2}$/i.test(draft);
  const dirty = draft.toUpperCase() !== value;
  return <div className="case-example">
    <div className="case-head"><h2>Register bank</h2><span>Capture controller</span></div>
    <div className="case-bank">
      <div data-part="register-selection" className="case-registers" role="group" aria-label="Register selection">
        {registers.map(item => <button key={item.id} type="button" aria-pressed={selected === item.id}
          onClick={() => { select(item.id); setMessage(""); }}>
          <code>{item.address}</code><strong>{item.name}</strong>
        </button>)}
      </div>
      <div className="case-value">
        <div className="case-value-head"><h3>{register.label}</h3><code>{register.address}</code></div>
        <div data-part="stored-bits" className="case-bits" aria-label={"Stored value 0x" + value}>
          {parseInt(value, 16).toString(2).padStart(8, "0").split("").map((bit, index) =>
            <span key={index} className={bit === "1" ? "bit-on" : ""}><small>{7 - index}</small><code>{bit}</code></span>)}
        </div>
        <form onSubmit={event => {
          event.preventDefault();
          if (!valid || !dirty) return;
          const next = draft.toUpperCase();
          setValues(previous => previous.map((entry, index) => index === selected ? next : entry));
          setDrafts(previous => ({...previous, [selected]: next}));
          setMessage(register.name + " updated to 0x" + next);
        }}>
          <label>Draft byte <span className="case-hex"><span>0x</span><input data-part="draft-byte" value={draft} maxLength={2}
            aria-invalid={!valid} autoComplete="off" spellCheck={false}
            onChange={event => { setDrafts(previous => ({...previous, [selected]: event.target.value})); setMessage(""); }}/></span></label>
          <button data-part="apply-byte" type="submit" disabled={!valid || !dirty}>Apply byte</button>
        </form>
        <p role="status">{!valid ? "Enter two hexadecimal digits." : message || (dirty ? "Draft pending" : "Stored byte 0x" + value)}</p>
      </div>
    </div>
  </div>;
}
