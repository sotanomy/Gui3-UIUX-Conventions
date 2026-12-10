import {useId, useRef, useState} from 'react';
import {Button, Input, Select} from '@gui3/primitives';
import type {DemoProps} from '../scenario-types.js';

// The browser runs constraint validation and dispatches submit/reset. Handle each once on the form.
function allowNativeFormAction() {}

export function NativeSubmit({report}: DemoProps) {
  const [session, setSession] = useState('No session saved.');
  return <form className="field-fixture" aria-label="Capture session" onSubmit={e=>{
    e.preventDefault();
    const entries = new FormData(e.currentTarget);
    const summary = String(entries.get('session')).trim()+' · '+String(entries.get('clock'));
    setSession(summary); report('Saved '+summary);
  }}>
    <label>Session name<Input name="session" defaultValue="" required pattern=".*\S.*" title="Enter at least one nonspace character." maxLength={40}/></label>
    <label>Clock source<Select name="clock" defaultValue="Internal"><option>Internal</option><option>External</option></Select></label>
    <div className="field-actions"><Button type="submit" onCommand={allowNativeFormAction}>Save session</Button></div>
    <output aria-label="Saved session">{session}</output>
  </form>;
}

const decimal = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

export function OffsetDraft({report}: DemoProps) {
  const [applied, setApplied] = useState(2);
  const [draft, setDraft] = useState('2');
  const [error, setError] = useState('');
  const hint = useId();
  return <form className="field-fixture" aria-label="Trace offset" onSubmit={e=>{
    e.preventDefault();
    const text = draft.trim();
    if (!decimal.test(text) || !Number.isFinite(Number(text))) {
      setError('Enter a complete signed decimal, such as -0.5 or 0.');
      report('Offset needs a complete value.'); return;
    }
    setError(''); setApplied(Number(text)); report('Applied offset '+Number(text)+' ms.');
  }}>
    <label>Offset (ms)<Input type="text" inputMode="decimal" value={draft} aria-describedby={hint} aria-invalid={Boolean(error)}
      onCommand={c=>{setDraft(c.value);setError('');}}/></label>
    <span id={hint} className={error?'field-error':'field-note'}>{error || 'Signed decimal. Apply accepts zero.'}</span>
    <div className="field-actions"><Button type="submit" onCommand={allowNativeFormAction}>Apply offset</Button></div>
    <output aria-label="Applied offset">{applied} ms</output>
  </form>;
}

export function BufferRange({report}: DemoProps) {
  const [applied,setApplied] = useState(64);
  const [error,setError] = useState('');
  const hint = useId();
  const field = useRef<HTMLInputElement>(null);
  return <form className="field-fixture" aria-label="Buffer allocation" noValidate onSubmit={e=>{
    e.preventDefault();
    const input = field.current!;
    if (!input.validity.valid) {
      setError('Use 16–4096 samples in steps of 16.');
      input.focus(); report('Buffer allocation rejected.'); return;
    }
    setError(''); setApplied(input.valueAsNumber); report('Allocated '+input.value+' samples.');
  }}>
    <label>Buffer length (samples)<Input ref={field} name="length" type="number" defaultValue="64" min={16} max={4096} step={16} required
      onCommand={()=>setError('')} aria-invalid={Boolean(error)} aria-describedby={hint}/></label>
    <span id={hint} className={error?'field-error':'field-note'}>{error || '16 to 4096 samples, in increments of 16.'}</span>
    <div className="field-actions"><Button type="submit" onCommand={allowNativeFormAction}>Allocate buffer</Button></div>
    <output aria-label="Allocated samples">{applied} samples</output>
  </form>;
}

export function AccessMode({report}: DemoProps) {
  const [mode,setMode] = useState('edit'), [value,setValue] = useState('RX-0');
  const [payload,setPayload] = useState('No form submitted.');
  const hint = useId();
  const modes:Record<string,string> = {
    edit:'You can edit the identifier.',
    readonly:'Capture is locked. You can select and copy the current identifier.',
    unavailable:'The connector is offline. The identifier is excluded from submission.'
  };
  return <form className="field-fixture" aria-label="Channel access" onSubmit={e=>{
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const next = form.has('channel') ? 'channel = '+String(form.get('channel')) : 'No channel field';
    setPayload(next); report(next);
  }}>
    <label>Channel access<Select value={mode} onCommand={c=>{setMode(c.value);report(modes[c.value]);}}>
      <option value="edit">Writable</option><option value="readonly">Read only</option><option value="unavailable">Unavailable</option>
    </Select></label>
    <label>Channel identifier<Input name="channel" value={value} readOnly={mode==='readonly'} disabled={mode==='unavailable'} aria-describedby={hint}
      onCommand={c=>setValue(c.value)}/></label>
    <span id={hint} className="field-note">{modes[mode]}</span>
    <div className="field-actions"><Button type="submit" onCommand={allowNativeFormAction}>Inspect form data</Button></div>
    <output aria-label="Channel form payload">{payload}</output>
  </form>;
}

export function NativeReset({report}: DemoProps) {
  const [result,setResult] = useState('No export saved.');
  return <form className="field-fixture" aria-label="Export preset" onSubmit={e=>{
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = String(data.get('file'))+'.'+String(data.get('format'));
    setResult(value); report('Saved '+value);
  }} onReset={()=>report('Draft reset to capture.csv.')}>
    <label>File stem<Input name="file" required defaultValue="capture" maxLength={64}/></label>
    <label>File format<Select name="format" defaultValue="csv"><option value="csv">CSV</option><option value="json">JSON</option></Select></label>
    <div className="field-actions"><Button type="submit" onCommand={allowNativeFormAction}>Save export</Button><Button type="reset" onCommand={allowNativeFormAction}>Reset draft</Button></div>
    <output aria-label="Last export">{result}</output>
  </form>;
}
