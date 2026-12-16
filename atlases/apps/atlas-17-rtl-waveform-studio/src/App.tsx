import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, IconButton, Page, Readout, Segmented, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const SIGNALS = [
  { id: 'aclk', name: 'axi5_aclk (1.8 GHz)', kind: 'clk', values: [0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1] },
  { id: 'aresetn', name: 'axi5_areset_n', kind: 'bit', values: [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1] },
  { id: 'awvalid', name: 'm_axi_awvalid', kind: 'bit', values: [0,0,0,1,1,1,0,0,0,1,1,0,0,0,1,1] },
  { id: 'awready', name: 's_axi_awready', kind: 'bit', values: [0,0,0,0,1,1,0,0,0,0,1,0,0,0,0,1] },
  { id: 'wdata', name: 'm_axi_wdata[31:0]', kind: 'bus', hex: ['0x0000', '0x4002', '0x0618', '0x01FF', '0xDEAD', '0xBEEF', '0xCAFE', '0x1150'] },
  { id: 'cdr_lock', name: 'pam6_cdr_locked', kind: 'bit', values: [0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1] },
];

const CYCLES = 16;
const NS_PER_CYCLE = 0.555;
const ZOOMS = [
  { value: '16', label: '16 cycles' },
  { value: '12', label: '12 cycles' },
  { value: '8', label: '8 cycles' },
] as const;

// Drawing geometry in SVG user units; the SVG is drawn 1:1 so token text sizes stay true.
const NAME_W = 200;
const PLOT_W = 540;
const ROW_H = 42;
const SVG_W = NAME_W + PLOT_W + 20;
const SVG_H = 20 + SIGNALS.length * ROW_H + 8;

const C = {
  text: 'var(--gui3-wb-foreground)',
  selected: 'var(--gui3-wb-textLink-foreground)',
  clk: 'var(--gui3-wb-charts-yellow)',
  bit: 'var(--gui3-wb-charts-green)',
  bus: 'var(--gui3-wb-charts-blue)',
  busFill: 'var(--gui3-wb-list-hoverBackground)',
  grid: 'var(--gui3-wb-charts-lines)',
  cursorA: 'var(--gui3-wb-charts-red)',
  cursorB: 'var(--gui3-wb-charts-blue)',
};

export default function App() {
  const [cursorA, setCursorA] = useState<number>(4);
  const [cursorB, setCursorB] = useState<number>(10);
  const [selectedSig, setSelectedSig] = useState<string>('wdata');
  const [zoom, setZoom] = useState<(typeof ZOOMS)[number]['value']>('16');
  const zoomCycles = Number(zoom);

  const deltaCycles = Math.abs(cursorB - cursorA);
  const deltaNs = (deltaCycles * NS_PER_CYCLE).toFixed(3);
  const stepW = PLOT_W / zoomCycles;
  const cursorX = (c: number) => NAME_W + c * stepW;
  const clampCycle = (v: string) => Math.max(0, Math.min(CYCLES - 1, Math.round(Number(v) || 0)));
  const marker = `signal=${selectedSig} cursorA=${cursorA} cursorB=${cursorB} deltaNs=${deltaNs}`;

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'axi-sigs',
      label: 'AXI5 and PAM6 signals',
      badge: SIGNALS.length,
      items: SIGNALS.map((s) => ({ id: s.id, label: s.name, icon: 'pulse', badge: s.kind })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = SIGNALS.map((s) => ({
    id: s.id,
    label: s.name,
    detail: s.kind,
    icon: 'pulse',
    onSelect: () => setSelectedSig(s.id),
  }));

  const cursorField = (name: string, value: number, set: (n: number) => void) => (
    <label className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
      <span className="ip-small">{name}</span>
      <input
        type="number"
        className="ip-input ip-num ip-w-num"
        min={0}
        max={CYCLES - 1}
        value={value}
        aria-label={`${name} cycle`}
        onChange={(e) => set(clampCycle(e.target.value))}
      />
      <input
        type="range"
        className="ip-range"
        min={0}
        max={CYCLES - 1}
        value={value}
        aria-label={`${name} cycle slider`}
        onChange={(e) => set(clampCycle(e.target.value))}
      />
    </label>
  );

  const wavePage = (
    <Page label="Waveform">
      <Toolbar
        label="Waveform actions"
        trailing={
          <span className="ip-small ip-mono" role="status">
            {`B - A = ${deltaCycles} cycles, ${deltaNs} ns`}
          </span>
        }
      >
        {cursorField('Cursor A', cursorA, setCursorA)}
        {cursorField('Cursor B', cursorB, setCursorB)}
        <Sep />
        <Segmented label="Window" value={zoom} options={ZOOMS} onChange={setZoom} />
        <Sep />
        <IconButton icon="copy" label="Copy timing marker" onClick={() => copyTextSafe(marker)} />
      </Toolbar>
      <div className="ip-scroll ip-grow ip-canvas">
        <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} role="img" aria-label={`Waveform of ${SIGNALS.length} signals over ${zoomCycles} cycles`}>
          {Array.from({ length: zoomCycles + 1 }, (_, i) => (
            <line key={i} x1={cursorX(i)} y1={10} x2={cursorX(i)} y2={SVG_H - 6} stroke={C.grid} strokeOpacity={0.35} />
          ))}
          {SIGNALS.map((sig, row) => {
            const yTop = 20 + row * ROW_H;
            const yLow = yTop + 24;
            return (
              <g key={sig.id}>
                <text
                  x={12}
                  y={yTop + 16}
                  className="ip-mono ip-small"
                  fill={sig.id === selectedSig ? C.selected : C.text}
                  style={{ cursor: 'pointer', fontWeight: sig.id === selectedSig ? 600 : undefined }}
                  onClick={() => setSelectedSig(sig.id)}
                >
                  {sig.name}
                </text>
                {sig.kind === 'bus' ? (
                  sig.hex!.slice(0, Math.ceil(zoomCycles / 2)).map((hx, bIdx) => {
                    const bx = NAME_W + bIdx * stepW * 2;
                    return (
                      <g key={bIdx}>
                        <rect x={bx + 2} y={yTop + 2} width={stepW * 2 - 4} height={22} rx={3} fill={C.busFill} stroke={C.bus} />
                        <text x={bx + stepW} y={yTop + 17} textAnchor="middle" className="ip-mono ip-small" fill={C.text}>
                          {hx}
                        </text>
                      </g>
                    );
                  })
                ) : (
                  <polyline
                    fill="none"
                    stroke={sig.kind === 'clk' ? C.clk : C.bit}
                    strokeWidth={1.8}
                    points={sig.values!
                      .slice(0, zoomCycles)
                      .map((v, idx) => {
                        const x0 = NAME_W + idx * stepW;
                        const y = v ? yTop + 2 : yLow;
                        return `${x0},${y} ${x0 + stepW},${y}`;
                      })
                      .join(' ')}
                  />
                )}
              </g>
            );
          })}
          {cursorA <= zoomCycles && (
            <line x1={cursorX(cursorA)} y1={10} x2={cursorX(cursorA)} y2={SVG_H - 6} stroke={C.cursorA} strokeDasharray="4 3" strokeWidth={1.5} />
          )}
          {cursorB <= zoomCycles && (
            <line x1={cursorX(cursorB)} y1={10} x2={cursorX(cursorB)} y2={SVG_H - 6} stroke={C.cursorB} strokeDasharray="4 3" strokeWidth={1.5} />
          )}
        </svg>
      </div>
      <Readout
        label="Waveform readout"
        items={[
          ['A', cursorA],
          ['B', cursorB],
          ['Delta', `${deltaNs} ns`],
          ['Window', `${(zoomCycles * NS_PER_CYCLE).toFixed(2)} ns`],
          ['Signal', selectedSig],
        ]}
      />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-17"
      atlasIcon="pulse"
      commandCenterPlaceholder="Search signals"
      activityItems={[{ id: 'wave', title: 'Waveform', railLabel: 'Waves', icon: 'pulse' }]}
      activeActivityId="wave"
      onSelectActivity={() => {}}
      sidebarTitle="Signals"
      treeFilterPlaceholder="Filter signals"
      treeGroups={treeGroups}
      selectedTreeItemId={selectedSig}
      onSelectTreeItem={setSelectedSig}
      editorTabs={[{ id: 'wave', label: 'noc_axi5_pam6_trace.fst', icon: 'pulse' }]}
      activeTabId="wave"
      onSelectTab={() => {}}
      breadcrumbs={['rtl_sim', 'tb_top', 'u_noc_axi5', selectedSig]}
      fillEditor
      renderTabContent={() => wavePage}
      inspectorTitle="Timing cursors"
      renderInspector={(notify) => (
        <>
          <Fact label="Signal" value={selectedSig} />
          <Fact label="Delta" value={deltaNs} unit="ns" />
          <Fact label="Setup slack" value="+0.084" unit="ns, met" />
          <Fact label="Hold slack" value="+0.031" unit="ns, met" />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(marker);
                notify('Copied the timing marker');
              }}
            >
              Copy marker
            </Button>
          </span>
        </>
      )}
      law009Summary={['RTL waveform atlas: AXI5 and PAM6 traces with two timing cursors.']}
      bottomTabs={[
        {
          id: 'sta',
          label: 'Critical path',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Critical path">
              <li>WNS: +0.084 ns</li>
              <li>TNS: 0.000 ns</li>
              <li>Clock: 1.800 GHz</li>
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
