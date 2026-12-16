import React, { useEffect, useRef, useState } from 'react';
import { Button, Icon, IconButton, Page, Readout, Section, Segmented, Severity, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import { REGISTERS, hex } from './data';

type Reading = { label: string; value: number | null; unit: string; ageS: number };

export function ReadoutPage() {
  const [link, setLink] = useState<'live' | 'stale' | 'lost'>('live');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((x) => x + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  const age = link === 'live' ? 0 : link === 'stale' ? 12 + tick % 3 : 0;
  const readings: Reading[] = [
    { label: 'Die temperature', value: link === 'lost' ? null : 70.9 + (tick % 4) * 0.1, unit: '°C', ageS: age },
    { label: 'Core rail', value: link === 'lost' ? null : 0.79, unit: 'V', ageS: age },
    { label: 'ECC events', value: link === 'lost' ? null : 0, unit: '', ageS: age },
  ];
  const fmt = (r: Reading) => (r.value === null ? 'No reading' : `${r.value.toFixed(r.unit === '°C' ? 1 : r.unit === 'V' ? 2 : 0)}${r.unit ? ` ${r.unit}` : ''}`);
  return (
    <Page label="Readout and status">
      <Toolbar label="Telemetry" title="Telemetry">
        <span className="ip-small ip-muted">Simulate link</span>
        <Segmented label="Link state" value={link} onChange={setLink} options={[{ value: 'live', label: 'Live' }, { value: 'stale', label: 'Stale' }, { value: 'lost', label: 'Lost' }]} />
      </Toolbar>
      <div className="ip-scroll ip-grow" style={{ maxWidth: 520 }}>
        <Section title="Readings">
          {readings.map((r) => (
            <div className="ip-field" key={r.label}>
              <span className="ip-label">{r.label}</span>
              <span className="ip-row" style={{ gap: 'var(--ip-layout-space-3)' }}>
                <span className="ip-fact" style={{ opacity: r.value === null || r.ageS > 5 ? 0.6 : 1 }}>{fmt(r)}</span>
                {r.ageS > 5 && <span className="ip-small ip-sev-warning"><Icon name="history" /> {r.ageS} s old</span>}
                {r.value === null && <span className="ip-small ip-muted">not zero, unknown</span>}
              </span>
            </div>
          ))}
        </Section>
      </div>
      <Readout label="Telemetry readout" items={[['Link', link === 'live' ? 'Live' : link === 'stale' ? 'Stale' : 'Lost'], ['Updated', link === 'live' ? 'now' : link === 'stale' ? `${age} s ago` : 'never']]}>
        {link !== 'live' && <span className="ip-sev-warning ip-row" style={{ gap: 4 }}><Icon name="warning" />Values may be out of date</span>}
      </Readout>
    </Page>
  );
}

export function ProgressPage() {
  const [p, setP] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const connectTimer = useRef<number | undefined>(undefined);
  const stopExport = (msg: string) => {
    window.clearInterval(timer.current);
    setP(null);
    setResult(msg);
  };
  const stopConnect = (msg: string) => {
    window.clearTimeout(connectTimer.current);
    setBusy(false);
    setResult(msg);
  };
  const stop = stopExport;
  useEffect(() => () => {
    window.clearInterval(timer.current);
    window.clearTimeout(connectTimer.current);
  }, []);
  useEffect(() => {
    if (p !== null && p >= 100) stopExport('Export finished: 14 registers');
  }, [p]);
  return (
    <Page label="Progress">
      <Toolbar label="Jobs" title="Jobs">
        <Button primary disabled={p !== null} onClick={() => {
          setResult('');
          setP(0);
          timer.current = window.setInterval(() => setP((x) => {
            if (x === null) return null;
            return Math.min(100, x + 5);
          }), 150);
        }}>Export</Button>
        <Button disabled={busy} onClick={() => {
          setBusy(true);
          setResult('');
          connectTimer.current = window.setTimeout(() => stopConnect('Connected to target'), 2500);
        }}>Connect</Button>
      </Toolbar>
      {busy && <div className="ip-progress ip-indeterminate" role="progressbar" aria-label="Connecting"><div /></div>}
      <div className="ip-pad ip-stack" style={{ maxWidth: 520 }}>
        {p !== null && (
          <div className="ip-stack">
            <div className="ip-row">
              <span className="ip-grow">Exporting register map</span>
              <span className="ip-mono">{p}%</span>
              <Button onClick={() => stop('Export cancelled; nothing was written')}>Cancel</Button>
            </div>
            <div className="ip-progress" role="progressbar" aria-label="Export" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${p}%` }} /></div>
          </div>
        )}
        {result && <div className="ip-bar" data-sev="info" role="status"><Icon name="pass" />{result}</div>}
        <p className="ip-muted" style={{ margin: 0 }}>A known length gets a percent and a Cancel. An unknown wait gets the thin bar under the toolbar and nothing that blocks the page.</p>
      </div>
    </Page>
  );
}

export function StatesPage() {
  const [state, setState] = useState<'rows' | 'empty' | 'loading' | 'error' | 'filtered'>('empty');
  const rows = state === 'rows' ? REGISTERS.slice(0, 8) : state === 'error' ? REGISTERS.slice(0, 3) : [];
  const message: Record<typeof state, string> = {
    rows: '8 registers read.',
    empty: 'No register map is open.',
    filtered: 'No registers match TIMING2.',
    loading: 'Reading registers from the target.',
    error: 'Read failed after 3 registers.',
  };
  return (
    <Page label="Empty, loading and error states">
      <Toolbar label="States" title="Results">
        <Segmented label="State" value={state} onChange={setState} options={[{ value: 'rows', label: 'Rows' }, { value: 'empty', label: 'Empty' }, { value: 'filtered', label: 'No match' }, { value: 'loading', label: 'Loading' }, { value: 'error', label: 'Error' }]} />
      </Toolbar>
      <div className="ip-progress-slot" aria-hidden={state !== 'loading'}>
        {state === 'loading' && <div className="ip-progress ip-indeterminate" role="progressbar" aria-label="Loading results"><div /></div>}
      </div>
      {state === 'error' && (
        <div className="ip-bar" data-sev="error" role="alert">
          <Severity sev="error" />
          <span className="ip-grow">Could not read the target: the JTAG adapter stopped answering after 3 registers. The rows below were read before it stopped.</span>
          <Button>Retry</Button>
          <IconButton icon="copy" label="Copy error details" />
        </div>
      )}
      <div className="ip-scroll ip-grow ip-col" aria-busy={state === 'loading'}>
        <table className="ip-table" aria-label="Registers">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col" className="ip-num">Offset</th>
              <th scope="col" className="ip-num">Reset</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.label}</td>
                <td className="ip-num ip-mono">{hex(r.offset, 16)}</td>
                <td className="ip-num ip-mono">{hex(r.reset, r.width)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {state === 'empty' && (
          <div className="ip-empty ip-grow">
            <Icon name="table" />
            <p>No register map is open.</p>
            <Button>Open map…</Button>
          </div>
        )}
        {state === 'filtered' && (
          <div className="ip-empty ip-grow">
            <Icon name="filter" />
            <p>No registers match “TIMING2”. 14 registers are hidden by the filter.</p>
            <Button onClick={() => setState('rows')}>Clear filter</Button>
          </div>
        )}
        {state === 'loading' && <div className="ip-empty ip-grow"><p>Reading registers from the target…</p></div>}
      </div>
      <div className="ip-sr-only" role="status">{message[state]}</div>
      <Readout label="States readout" items={[['State', state], ['Rows', String(rows.length)]]} />
    </Page>
  );
}

