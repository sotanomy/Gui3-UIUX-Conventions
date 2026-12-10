import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const SIGNALS = [
  { id: 'aclk', name: 'axi5_aclk (1.8 GHz)', kind: 'clk', values: [0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1] },
  { id: 'aresetn', name: 'axi5_areset_n', kind: 'bit', values: [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1] },
  { id: 'awvalid', name: 'm_axi_awvalid', kind: 'bit', values: [0,0,0,1,1,1,0,0,0,1,1,0,0,0,1,1] },
  { id: 'awready', name: 's_axi_awready', kind: 'bit', values: [0,0,0,0,1,1,0,0,0,0,1,0,0,0,0,1] },
  { id: 'wdata', name: 'm_axi_wdata[31:0]', kind: 'bus', hex: ['0x0000', '0x4002', '0x0618', '0x01FF', '0xDEAD', '0xBEEF', '0xCAFE', '0x1150'] },
  { id: 'cdr_lock', name: 'pam6_cdr_locked', kind: 'bit', values: [0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1] },
];

export default function App() {
  const [cursorA, setCursorA] = useState<number>(4);
  const [cursorB, setCursorB] = useState<number>(10);
  const [selectedSig, setSelectedSig] = useState<string>('wdata');
  const [zoomCycles, setZoomCycles] = useState<number>(16);

  const deltaNs = (Math.abs(cursorB - cursorA) * 0.555).toFixed(3);

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'axi-sigs',
      label: 'AXI5 & PAM6 Trace Signals (6)',
      badge: '6',
      items: SIGNALS.map((s) => ({ id: s.id, label: s.name, icon: 'pulse', badge: s.kind.toUpperCase() })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = SIGNALS.map((s) => ({
    id: s.id,
    label: `Focus Signal: ${s.name}`,
    detail: s.kind,
    icon: 'pulse',
    onSelect: () => setSelectedSig(s.id),
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-17"
      atlasTitle="Atlas-Gui3-RTL-Waveform-Studio · Multi-Lane AXI5/PAM6 Timing & STA Cursors"
      atlasIcon="pulse"
      packageBadge="RTL Waveform Studio"
      commandCenterPlaceholder="Atlas-Gui3-RTL-Waveform-Studio — Inspect AXI5/PAM6 waveforms & Delta-T cursors"
      activityItems={[{ id: 'wave', label: 'RTL Timing Canvas', icon: 'pulse', badge: '6' }]}
      activeActivityId="wave"
      onSelectActivity={() => {}}
      sidebarTitle="TRACE HIERARCHY"
      treeFilterPlaceholder="Filter RTL signals..."
      treeGroups={treeGroups}
      selectedTreeItemId={selectedSig}
      onSelectTreeItem={setSelectedSig}
      editorTabs={[{ id: 'wave', label: 'noc_axi5_pam6_trace.fst', icon: 'pulse', badge: `Δt=${deltaNs}ns` }]}
      activeTabId="wave"
      onSelectTab={() => {}}
      breadcrumbs={['rtl_sim', 'tb_top', 'u_noc_axi5', selectedSig]}
      renderTabContent={() => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', fontSize: 12 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Cursor A (Cycle {cursorA}):
              <input type="range" aria-label="Cursor A cycle" min={0} max={15} value={cursorA} onChange={(e) => setCursorA(Number(e.target.value))} />
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Cursor B (Cycle {cursorB}):
              <input type="range" aria-label="Cursor B cycle" min={0} max={15} value={cursorB} onChange={(e) => setCursorB(Number(e.target.value))} />
            </label>
            <select
              aria-label="Zoom window cycles"
              value={zoomCycles}
              onChange={(e) => setZoomCycles(Number(e.target.value))}
              style={{ height: 26, padding: '0 8px', borderRadius: 4, background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)', border: '1px solid var(--gui3-wb-surface-border)' }}
            >
              <option value={16}>16 Cycles (8.88 ns)</option>
              <option value={12}>12 Cycles (6.66 ns)</option>
              <option value={8}>8 Cycles (4.44 ns)</option>
            </select>
            <span className="monaco-monospace" style={{ fontWeight: 700, color: '#50e389' }}>
              |B - A| = {Math.abs(cursorB - cursorA)} cycles ({deltaNs} ns @ 1.8 GHz)
            </span>
          </div>

          <svg viewBox="0 0 760 280" style={{ width: '100%', borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', background: '#111418' }}>
            {SIGNALS.map((sig, row) => {
              const yTop = 20 + row * 42;
              const yLow = yTop + 24;
              const stepW = 540 / zoomCycles;
              return (
                <g key={sig.id}>
                  <text x="12" y={yTop + 16} fill={sig.id === selectedSig ? '#58a6ff' : '#c9d1d9'} fontSize="11.5" fontFamily="monospace">
                    {sig.name}
                  </text>
                  {sig.kind === 'bus' ? (
                    sig.hex!.slice(0, Math.ceil(zoomCycles / 2)).map((hx, bIdx) => {
                      const bx = 200 + bIdx * stepW * 2;
                      return (
                        <g key={bIdx}>
                          <rect x={bx + 2} y={yTop + 2} width={stepW * 2 - 4} height={22} rx="4" fill="rgba(88,166,255,0.16)" stroke="#58a6ff" />
                          <text x={bx + stepW} y={yTop + 16} textAnchor="middle" fill="#e6edf3" fontSize="10.5" fontFamily="monospace">{hx}</text>
                        </g>
                      );
                    })
                  ) : (
                    <polyline
                      fill="none"
                      stroke={sig.kind === 'clk' ? '#f5d77f' : '#50e389'}
                      strokeWidth="1.8"
                      points={sig.values!.slice(0, zoomCycles).map((v, idx) => {
                        const x0 = 200 + idx * stepW;
                        const x1 = x0 + stepW;
                        const y = v ? yTop + 2 : yLow;
                        return `${x0},${y} ${x1},${y}`;
                      }).join(' ')}
                    />
                  )}
                </g>
              );
            })}
            <line x1={200 + (cursorA / zoomCycles) * 540} y1="10" x2={200 + (cursorA / zoomCycles) * 540} y2="270" stroke="#ff7b72" strokeDasharray="4 3" strokeWidth="1.5" />
            <line x1={200 + (cursorB / zoomCycles) * 540} y1="10" x2={200 + (cursorB / zoomCycles) * 540} y2="270" stroke="#58a6ff" strokeDasharray="4 3" strokeWidth="1.5" />
          </svg>
        </div>
      )}
      inspectorTitle="STA Timing Cursor"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700 }}>Delta-T: {deltaNs} ns</div>
          <div className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)' }}>
            <div>Signal: {selectedSig}</div>
            <div>Setup Slack: +0.084 ns (MET)</div>
            <div>Hold Slack: +0.031 ns (MET)</div>
          </div>
          <button
            type="button"
            onClick={() => {
              copyTextSafe(`signal=${selectedSig} cursorA=${cursorA} cursorB=${cursorB} deltaNs=${deltaNs}`);
              notify('Copied timing marker');
            }}
            style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
          >
            Copy Timing Marker
          </button>
        </div>
      )}
      law009Summary={['[Silicon EDA Atlas] Zero-CDN vector timing diagram studio mounted cleanly on @gui3/atlas-framework/workbench-1150.']}
      bottomTabs={[{ id: 'sta', label: 'STA CRITICAL PATH', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>WNS: +0.084 ns · TNS: 0.000 ns · Clock: 1.800 GHz</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
