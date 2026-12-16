import React, { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Fact, Field, Icon, IconButton, Page, Readout, Section, Segmented, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';

export function InspectorPage() {
  const [v, setV] = useState({ name: 'u_ddr_ctrl', x: 240, y: 40, w: 200, h: 90, rot: '0', locked: false, layer: 'Floorplan', fill: 'Solid' });
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('left');
  const [bold, setBold] = useState(false);
  const [mono, setMono] = useState(true);
  const num = (k: 'x' | 'y' | 'w' | 'h', label: string, id: string) => (
    <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
      <span className="ip-muted ip-small" aria-hidden="true" style={{ width: 12 }}>{label}</span>
      <input id={id} aria-label={`${label === 'W' ? 'Width' : label === 'H' ? 'Height' : label} in micrometers`} className="ip-input ip-num ip-grow" disabled={v.locked} value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) || 0 })} />
    </span>
  );
  return (
    <Page label="Inspector panel">
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <div className="ip-empty ip-grow">
          <Icon name="layout" />
          <p>The canvas sits here. The inspector to the right is the subject of this page.</p>
        </div>
        <aside className="ip-col ip-inspector ip-scroll" aria-label="Inspector">
          <div className="ip-pane-head">
            <span className="ip-grow">Block</span>
            <IconButton icon={v.locked ? 'lock' : 'unlock'} label={v.locked ? 'Unlock block' : 'Lock block'} pressed={v.locked} onClick={() => setV({ ...v, locked: !v.locked })} />
          </div>
          <Section title="Identity">
            <Field label="Name">{(id) => <input id={id} className="ip-input ip-mono" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />}</Field>
            <Field label="Layer">
              {(id) => (
                <select id={id} className="ip-select" value={v.layer} onChange={(e) => setV({ ...v, layer: e.target.value })}>
                  <option>Floorplan</option>
                  <option>Clock tree</option>
                  <option>Power grid</option>
                </select>
              )}
            </Field>
            <Fact label="Instance" value="soc/u_mem/u_ddr_ctrl" />
          </Section>
          <Section title="Geometry">
            <div className="ip-field">
              <span className="ip-label">Position</span>
              <div className="ip-pair">
                {num('x', 'X', 'ip-ins-x')}
                {num('y', 'Y', 'ip-ins-y')}
              </div>
            </div>
            <div className="ip-field">
              <span className="ip-label">Size</span>
              <div className="ip-pair">
                {num('w', 'W', 'ip-ins-w')}
                {num('h', 'H', 'ip-ins-h')}
              </div>
            </div>
            <Field label="Rotation">
              {(id) => (
                <select id={id} className="ip-select" disabled={v.locked} value={v.rot} onChange={(e) => setV({ ...v, rot: e.target.value })}>
                  <option value="0">0°</option>
                  <option value="90">90°</option>
                  <option value="180">180°</option>
                  <option value="270">270°</option>
                </select>
              )}
            </Field>
            <span className="ip-hint" style={{ gridColumn: 'auto', visibility: v.locked ? 'visible' : 'hidden' }} aria-hidden={!v.locked}>
              Locked. Fields keep their place and show their value.
            </span>
          </Section>
          <Section title="Label">
            <div className="ip-field">
              <span className="ip-label">Align</span>
              <Segmented label="Label alignment" iconOnly value={align} onChange={setAlign} options={[{ value: 'left', label: 'Align left', icon: 'list-flat' }, { value: 'center', label: 'Align center', icon: 'list-selection' }, { value: 'right', label: 'Align right', icon: 'list-ordered' }]} />
            </div>
            <div className="ip-field">
              <span className="ip-label">Style</span>
              <span className="ip-tgroup" role="group" aria-label="Label style">
                <IconButton icon="bold" label="Bold" pressed={bold} onClick={() => setBold(!bold)} />
                <IconButton icon="symbol-text" label="Monospace" pressed={mono} onClick={() => setMono(!mono)} />
              </span>
            </div>
          </Section>
          <Section title="Advanced" defaultOpen={false}>
            <Fact label="Created" value="2026-12-14" />
          </Section>
        </aside>
      </div>
      <Readout label="Inspector readout" items={[['Locked', v.locked ? 'Yes' : 'No'], ['Align', align], ['Bold', bold ? 'On' : 'Off']]} />
    </Page>
  );
}

export function DialogFormPage() {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', base: '0x4000_0000', size: '4096', access: 'RW', irq: false });
  const [saved, setSaved] = useState<string>('');
  const errName = !f.name ? 'Enter a block name.' : !/^[a-z_][a-z0-9_]*$/.test(f.name) ? 'Use lower case letters, digits and underscores.' : '';
  const errBase = /^0x[0-9a-fA-F_]+$/.test(f.base) ? '' : 'Enter a hex address such as 0x4000_0000.';
  const errSize = Number(f.size) > 0 && (Number(f.size) & (Number(f.size) - 1)) === 0 ? '' : 'Size must be a power of two.';
  const valid = !errName && !errBase && !errSize;
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  return (
    <Page label="Dialog form">
      <Toolbar label="Blocks" title="Address map">
        <Button primary onClick={() => setOpen(true)}>
          New block…
        </Button>
      </Toolbar>
      <div className="ip-pad ip-stack">
        <p className="ip-muted" style={{ margin: 0 }}>
          The dialog uses a right-aligned label column with colons, puts each error beside its field, and keeps the default button disabled until the form is valid. Enter accepts, Escape cancels.
        </p>
        {saved && <div className="ip-bar" data-sev="info" role="status"><Icon name="pass" /> Added {saved}</div>}
      </div>
      {open && (
        <Dialog
          title="New block"
          acceptLabel="Add"
          acceptDisabled={!valid}
          onCancel={() => setOpen(false)}
          onAccept={() => {
            setSaved(`${f.name} at ${f.base}`);
            setOpen(false);
          }}
        >
          <Field right label="Name" error={touched.name ? errName : ''}>
            {(id) => <input id={id} className="ip-input ip-mono" aria-invalid={!!(touched.name && errName)} aria-describedby={touched.name && errName ? `${id}-err` : undefined} value={f.name} onBlur={() => setTouched({ ...touched, name: true })} onChange={(e) => setF({ ...f, name: e.target.value })} />}
          </Field>
          <Field right label="Base address" error={errBase}>
            {(id) => <input id={id} className="ip-input ip-mono" aria-invalid={!!errBase} value={f.base} onChange={(e) => setF({ ...f, base: e.target.value })} />}
          </Field>
          <Field right label="Size" error={errSize} hint="Bytes, a power of two.">
            {(id) => <input id={id} className="ip-input ip-num" style={{ width: 120 }} aria-invalid={!!errSize} value={f.size} onChange={(e) => setF({ ...f, size: e.target.value })} />}
          </Field>
          <Field right label="Access">
            {(id) => (
              <select id={id} className="ip-select" style={{ width: 120 }} value={f.access} onChange={(e) => setF({ ...f, access: e.target.value })}>
                <option>RW</option>
                <option>RO</option>
                <option>W1C</option>
              </select>
            )}
          </Field>
          <Field right label="Interrupt">
            {(id) => (
              <span className="ip-row">
                <input id={id} type="checkbox" checked={f.irq} onChange={(e) => setF({ ...f, irq: e.target.checked })} />
                <span className="ip-small ip-muted">Raise an interrupt on error</span>
              </span>
            )}
          </Field>
        </Dialog>
      )}
    </Page>
  );
}

/**
 * Arithmetic for number fields, parsed by hand (no eval, so it works under a strict CSP).
 * "64*2", "(3+5)/2" and "0x1F" are absolute; a leading operator ("+5", "*2", "/4") applies to the current value.
 */
export const evalExpr = (s: string, current = 0): number | null => {
  let src = s.trim().replace(/_/g, '');
  if (!src || src.length > 200) return null;
  if (/^[+*/]/.test(src) || /^-\s/.test(src)) src = `${current}${src}`;
  let i = 0;
  const peek = () => src[i];
  const skip = () => {
    while (src[i] === ' ') i++;
  };
  const num = (): number | null => {
    skip();
    const hexm = /^0x[0-9a-f]+/i.exec(src.slice(i));
    if (hexm) {
      i += hexm[0].length;
      return parseInt(hexm[0], 16);
    }
    const m = /^(\d+(\.\d*)?|\.\d+)/.exec(src.slice(i));
    if (!m) return null;
    i += m[0].length;
    return parseFloat(m[0]);
  };
  const factor = (): number | null => {
    skip();
    if (peek() === '-') {
      i++;
      const v = factor();
      return v === null ? null : -v;
    }
    if (peek() === '(') {
      i++;
      const v = expr();
      skip();
      if (v === null || peek() !== ')') return null;
      i++;
      return v;
    }
    return num();
  };
  const term = (): number | null => {
    let v = factor();
    for (;;) {
      skip();
      const op = peek();
      if (v === null || (op !== '*' && op !== '/')) return v;
      i++;
      const r = factor();
      if (r === null) return null;
      v = op === '*' ? v * r : v / r;
    }
  };
  function expr(): number | null {
    let v = term();
    for (;;) {
      skip();
      const op = peek();
      if (v === null || (op !== '+' && op !== '-')) return v;
      i++;
      const r = term();
      if (r === null) return null;
      v = op === '+' ? v + r : v - r;
    }
  }
  const v = expr();
  skip();
  return v !== null && i === src.length && Number.isFinite(v) ? v : null;
};

function NumberField(props: { label: string; value: number; onChange: (v: number) => void; unit: string; min: number; max: number; step: number; radix?: 'hex' | 'dec' }) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (props.radix === 'hex' ? `0x${props.value.toString(16).toUpperCase()}` : String(props.value));
  const bad = text !== null && evalExpr(text, props.value) === null;
  const clamp = (v: number) => Math.max(props.min, Math.min(props.max, v));
  const commit = () => {
    if (text === null) return;
    const v = evalExpr(text, props.value);
    if (v !== null) props.onChange(clamp(Math.round(v)));
    setText(null);
  };
  return (
    <Field label={props.label} error={bad ? 'Enter a number or arithmetic such as 64*2.' : ''}>
      {(id) => (
        <span className="ip-row" style={{ gap: 'var(--ip-layout-space-3)' }}>
          <input
            id={id}
            className="ip-input ip-num"
            style={{ width: 'calc(var(--ip-density-control-height) * 4)' }}
            aria-invalid={bad}
            value={shown}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              const m = e.shiftKey ? 10 : e.altKey ? 0.1 : 1;
              // Step from what the field shows, so a typed value is never silently replaced.
              const base = text !== null ? evalExpr(text, props.value) ?? props.value : props.value;
              if (e.key === 'Enter') commit();
              else if (e.key === 'Escape') setText(null);
              else if (e.key === 'ArrowUp') {
                props.onChange(clamp(Math.round(base + props.step * m)));
                setText(null);
              } else if (e.key === 'ArrowDown') {
                props.onChange(clamp(Math.round(base - props.step * m)));
                setText(null);
              }
              else return;
              e.preventDefault();
            }}
          />
          <span className="ip-unit">{props.unit}</span>
          <input type="range" className="ip-range ip-grow" aria-label={`${props.label} slider`} min={props.min} max={props.max} step={props.step} value={props.value} onChange={(e) => props.onChange(Number(e.target.value))} />
        </span>
      )}
    </Field>
  );
}

export function NumberFieldsPage() {
  const [freq, setFreq] = useState(1600);
  const [volt, setVolt] = useState(790);
  const [mask, setMask] = useState(0x10);
  const [radix, setRadix] = useState<'hex' | 'dec'>('hex');
  return (
    <Page label="Number fields and units">
      <Toolbar label="Operating point" title="Operating point">
        <span className="ip-small ip-muted">Mask shown as</span>
        <Segmented label="Mask number format" value={radix} onChange={setRadix} options={[{ value: 'hex', label: 'Hex' }, { value: 'dec', label: 'Dec' }]} />
      </Toolbar>
      <div className="ip-scroll ip-grow" style={{ maxWidth: 560 }}>
        <Section title="Clock and rail">
          <NumberField label="Frequency" value={freq} onChange={setFreq} unit="MHz" min={400} max={3200} step={100} />
          <NumberField label="Core voltage" value={volt} onChange={setVolt} unit="mV" min={600} max={1000} step={5} />
          <NumberField label="IRQ mask" value={mask} onChange={setMask} unit="bits" min={0} max={0xffff} step={1} radix={radix} />
        </Section>
        <Section title="Keys">
          <Fact label="Arrow Up/Down" value="one step" />
          <Fact label="Shift+Arrow" value="ten steps" />
          <Fact label="Enter" value="commit, also evaluates 64*2" />
          <Fact label="Escape" value="drop the typed text" />
        </Section>
      </div>
      <Readout label="Operating point readout" items={[['Frequency', `${freq} MHz`], ['Voltage', `${volt} mV`], ['Mask', `0x${mask.toString(16).toUpperCase()}`]]} />
    </Page>
  );
}

type Phase = 'applied' | 'draft' | 'pending';

export function DraftStatePage() {
  const applied = { depth: 128, width: 32 };
  const [base, setBase] = useState(applied);
  const [draft, setDraft] = useState(applied);
  const [phase, setPhase] = useState<Phase>('applied');
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const applyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(applyTimer.current), []);
  const err = draft.depth * draft.width > 2048 * 32 ? `Depth × width is ${draft.depth * draft.width} bits, above the 65,536-bit macro.` : '';
  const dirty = draft.depth !== base.depth || draft.width !== base.width;
  const set = (p: Partial<typeof draft>) => {
    setDraft({ ...draft, ...p });
    setPhase('draft');
  };
  return (
    <Page label="Validation and draft state">
      <Toolbar label="FIFO" title="FIFO configuration" trailing={<span className="ip-small" role="status">{phase === 'applied' ? 'Applied' : phase === 'pending' ? 'Applying…' : 'Draft, not applied'}</span>}>
        <Button primary disabled={!dirty || !!err || phase === 'pending'} onClick={() => {
          const sent = draft;
          setPhase('pending');
          window.clearTimeout(applyTimer.current);
          applyTimer.current = window.setTimeout(() => {
            setBase(sent);
            setPhase(JSON.stringify(sent) === JSON.stringify(draftRef.current) ? 'applied' : 'draft');
          }, 700);
        }}>
          Apply
        </Button>
        <Button disabled={!dirty || phase === 'pending'} onClick={() => {
          setDraft(base);
          setPhase('applied');
        }}>
          Revert
        </Button>
        <Sep />
        <span className="ip-small ip-muted">Changing a field never applies it. Apply commits once.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow" style={{ maxWidth: 520 }}>
        <Section title="Size">
          <Field label="Depth" error={err} hint="Entries, 2 to 2048.">
            {(id) => (
              <select id={id} className="ip-select" style={{ width: 120 }} value={draft.depth} onChange={(e) => set({ depth: Number(e.target.value) })}>
                {[16, 32, 64, 128, 256, 512, 1024, 2048].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            )}
          </Field>
          <Field label="Width">
            {(id) => (
              <select id={id} className="ip-select" style={{ width: 120 }} value={draft.width} onChange={(e) => set({ width: Number(e.target.value) })}>
                {[8, 16, 32, 64, 128].map((d) => <option key={d} value={d}>{d} bits</option>)}
              </select>
            )}
          </Field>
        </Section>
        <Section title="Compare">
          <Fact label="Applied" value={`${base.depth} × ${base.width}`} />
          <Fact label="Draft" value={`${draft.depth} × ${draft.width}${dirty ? ' (changed)' : ''}`} />
        </Section>
      </div>
    </Page>
  );
}
