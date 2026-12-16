import React, { useRef, useState } from 'react';
import { REGISTERS, hex } from './data';
import { Button, Dialog, Icon, IconButton, Page, Readout, Severity, Tip, Toolbar, usePopover } from '../../../../packages/gui3-atlas-framework/core/inside-page';

export function DialogsPage() {
  const [kind, setKind] = useState<null | 'confirm' | 'danger' | 'info'>(null);
  const [last, setLast] = useState('');
  return (
    <Page label="Dialogs">
      <Toolbar label="Dialogs" title="Dialogs">
        <Button onClick={() => setKind('confirm')}>Confirm…</Button>
        <Button onClick={() => setKind('danger')}>Delete…</Button>
        <Button onClick={() => setKind('info')}>About…</Button>
      </Toolbar>
      <div className="ip-pad ip-stack">
        <p className="ip-muted" style={{ margin: 0 }}>
          A dialog belongs to its page, names the act in its default button, keeps buttons the same width, and orders them as the platform does: Cancel last on Windows, first on macOS and Linux. Enter takes the default unless it deletes. Escape always cancels and focus returns to the opener.
        </p>
      </div>
      <span className="ip-grow" />
      <Readout label="Dialog readout" items={[['Last result', last || 'None']]} />
      {kind === 'confirm' && (
        <Dialog title="Apply timing to all channels?" acceptLabel="Apply to 4 channels" onCancel={() => { setKind(null); setLast('Cancelled'); }} onAccept={() => { setKind(null); setLast('Applied to 4 channels'); }}>
          <p style={{ margin: 0 }}>The new tRCD, tRP and tRAS values replace the values on channels 0 to 3. You can undo this with Ctrl+Z.</p>
        </Dialog>
      )}
      {kind === 'danger' && (
        <Dialog title="Delete 3 registers?" acceptLabel="Delete" danger onCancel={() => { setKind(null); setLast('Cancelled'); }} onAccept={() => { setKind(null); setLast('Deleted 3 registers'); }}>
          <div className="ip-row" style={{ alignItems: 'flex-start' }}>
            <Severity sev="warning" />
            <p style={{ margin: 0 }}>LANE_EQ, ERR_STATUS and ECC_COUNT are removed from the map. Firmware that reads them will fail to build.</p>
          </div>
        </Dialog>
      )}
      {kind === 'info' && (
        <Dialog title="About this map" cancelLabel="Close" onCancel={() => setKind(null)}>
          <p style={{ margin: 0 }} className="ip-mono">14 registers · 4 blocks · revision 2026.12</p>
        </Dialog>
      )}
    </Page>
  );
}

export function FilterPopoverPage() {
  const [open, setOpen] = useState(false);
  const [access, setAccess] = useState<Record<string, boolean>>({ RW: true, RO: true, W1C: true });
  const [changed, setChanged] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const pop = usePopover(() => setOpen(false), open, opener);
  const rows = REGISTERS.filter((r) => access[r.access] && (!changed || r.reset !== r.value));
  const active = Object.values(access).some((v) => !v) || changed;
  return (
    <Page label="Anchored filter popover">
      <div style={{ position: 'relative' }}>
        <Toolbar label="Registers" title="Registers">
          <button
            ref={opener}
            type="button"
            className="ip-ibtn"
            aria-label={active ? 'Filter, active' : 'Filter'}
            title="Filter"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-pressed={active}
            onClick={() => setOpen(!open)}
          >
            <Icon name={active ? 'filter-filled' : 'filter'} />
          </button>
          <span className="ip-small ip-muted">{rows.length} of {REGISTERS.length}</span>
        </Toolbar>
        {open && (
          <div className="ip-pop ip-pad" ref={pop.ref} onKeyDown={pop.onKeyDown} role="dialog" aria-label="Filter registers" style={{ left: 120, top: 'calc(var(--ip-density-toolbar-height) - 2px)', width: 240 }}>
            <fieldset style={{ border: 0, margin: 0, padding: 0 }} className="ip-stack">
              <legend className="ip-small ip-muted" style={{ marginBottom: 4 }}>Access</legend>
              {(['RW', 'RO', 'W1C'] as const).map((a) => (
                <label key={a} className="ip-check">
                  <input type="checkbox" checked={access[a]} onChange={(e) => setAccess({ ...access, [a]: e.target.checked })} />
                  {a}
                </label>
              ))}
            </fieldset>
            <label className="ip-check" style={{ marginTop: 'var(--ip-layout-space-4)' }}>
              <input type="checkbox" checked={changed} onChange={(e) => setChanged(e.target.checked)} />
              Only changed from reset
            </label>
            <div className="ip-row" style={{ justifyContent: 'flex-end', marginTop: 'var(--ip-layout-space-4)' }}>
              <Button onClick={() => { setAccess({ RW: true, RO: true, W1C: true }); setChanged(false); }}>Clear</Button>
            </div>
          </div>
        )}
      </div>
      <div className="ip-scroll ip-grow" tabIndex={0} aria-label="Filtered registers">
        <table className="ip-table">
          <thead><tr><th scope="col">Register</th><th scope="col">Access</th><th scope="col" className="ip-num">Value</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}><td className="ip-mono">{r.label}</td><td>{r.access}</td><td className="ip-num">{hex(r.value, r.width)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Filter readout" items={[['Header moved', '0 px'], ['Filter', active ? 'Active' : 'Off']]} />
    </Page>
  );
}

export function TooltipsPage() {
  const long = 'soc_top/u_noc/u_axi5_interconnect/u_slave_port_3/u_async_fifo/rd_ptr_gray_sync_q';
  return (
    <Page label="Tooltips and truncation">
      <Toolbar label="Tooltips" title="Tooltips">
        <Tip text="Run simulation">
          <button type="button" className="ip-ibtn" aria-label="Run simulation"><Icon name="play" /></button>
        </Tip>
        <Tip text="Step over">
          <button type="button" className="ip-ibtn" aria-label="Step over"><Icon name="debug-step-over" /></button>
        </Tip>
      </Toolbar>
      <div className="ip-pad ip-stack" style={{ maxWidth: 520 }}>
        <p className="ip-muted" style={{ margin: 0 }}>Hover or Tab to each item. Tooltips appear on keyboard focus as well as hover, and a cut-off value shows its full text.</p>
        <div className="ip-field">
          <span className="ip-label">Signal</span>
          <Tip text={long}>
            <span tabIndex={0} className="ip-fact ip-ellipsis" style={{ display: 'block', maxWidth: 260 }}>{long}</span>
          </Tip>
        </div>
        <div className="ip-field">
          <span className="ip-label">Slack</span>
          <Tip text="Worst setup slack across 1,204 paths, measured at the slow corner.">
            <span tabIndex={0} className="ip-fact">+0.084 ns</span>
          </Tip>
        </div>
      </div>
    </Page>
  );
}

export function NotificationsPage() {
  const [bars, setBars] = useState([
    { id: 1, sev: 'error' as const, text: 'Build failed: 2 registers overlap at 0x0100.', action: 'Show overlap' },
    { id: 2, sev: 'warning' as const, text: 'Register map has unsaved changes.', action: 'Save' },
    { id: 3, sev: 'info' as const, text: 'A newer register description is available.', action: 'Reload' },
  ]);
  const [last, setLast] = useState('');
  return (
    <Page label="Notifications and message bars">
      <Toolbar label="Messages" title="Message bars">
        <IconButton icon="refresh" label="Show all messages again" onClick={() => setBars([
          { id: 1, sev: 'error', text: 'Build failed: 2 registers overlap at 0x0100.', action: 'Show overlap' },
          { id: 2, sev: 'warning', text: 'Register map has unsaved changes.', action: 'Save' },
          { id: 3, sev: 'info', text: 'A newer register description is available.', action: 'Reload' },
        ])} />
      </Toolbar>
      <div className="ip-pad ip-stack">
        {bars.map((b) => (
          <div key={b.id} className="ip-bar" data-sev={b.sev} role={b.sev === 'error' ? 'alert' : 'status'}>
            <Severity sev={b.sev} />
            <span className="ip-grow">{b.text}</span>
            <Button onClick={() => setLast(b.action)}>{b.action}</Button>
            <IconButton icon="close" label={`Dismiss: ${b.text}`} onClick={() => setBars(bars.filter((x) => x.id !== b.id))} />
          </div>
        ))}
        {!bars.length && <p className="ip-muted" style={{ margin: 0 }}>No messages. Bars sit inside the page they belong to; they never float over the data or time out.</p>}
      </div>
      <span className="ip-grow" />
      <Readout label="Message readout" items={[['Open', String(bars.length)], ['Last action', last || 'None']]} />
    </Page>
  );
}

