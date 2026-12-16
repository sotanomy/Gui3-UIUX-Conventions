import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  Fact,
  Icon,
  IconButton,
  Page,
  Readout,
  Segmented,
  Sep,
  Toolbar,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type {
  AtlasQuickOpenItem,
  AtlasTreeGroup,
} from '../../../../packages/gui3-atlas-framework/core/types';

// Deterministic 50,000-sample VRM rail trace held in memory.
const TOTAL_50K = 50000;
const TELEMETRY_50K_CORE = new Float32Array(TOTAL_50K);
const TELEMETRY_50K_SOC = new Float32Array(TOTAL_50K);
for (let i = 0; i < TOTAL_50K; i++) {
  const t = i / 500;
  const transient = i > 22000 && i < 24500 ? -0.055 * Math.exp(-(i - 22000) / 900) : 0;
  TELEMETRY_50K_CORE[i] =
    0.78 + 0.035 * Math.sin(t * 0.9) + 0.014 * Math.cos(t * 4.3) + ((i % 97) - 48) * 0.00025 + transient;
  TELEMETRY_50K_SOC[i] =
    0.85 + 0.022 * Math.cos(t * 0.65) + 0.009 * Math.sin(t * 3.1) + ((i % 53) - 26) * 0.0002;
}

// Bucket min/max decimation that keeps transient spikes visible across 50,000 samples.
function decimateSeries(
  arr: Float32Array,
  startIdx: number,
  endIdx: number,
  buckets: number,
  sparseGaps: boolean
): { idx: number; val: number | null }[] {
  const span = Math.max(1, endIdx - startIdx);
  const step = Math.max(1, Math.floor(span / buckets));
  const out: { idx: number; val: number | null }[] = [];
  for (let i = startIdx; i < endIdx; i += step) {
    if (sparseGaps && Math.floor(i / 2500) % 7 === 3) {
      out.push({ idx: i, val: null });
      continue;
    }
    let minV = arr[i];
    let maxV = arr[i];
    let minI = i;
    let maxI = i;
    const stop = Math.min(endIdx, i + step);
    for (let j = i; j < stop; j++) {
      const v = arr[j];
      if (v < minV) {
        minV = v;
        minI = j;
      }
      if (v > maxV) {
        maxV = v;
        maxI = j;
      }
    }
    if (minI <= maxI) {
      out.push({ idx: minI, val: minV });
      if (maxI !== minI) out.push({ idx: maxI, val: maxV });
    } else {
      out.push({ idx: maxI, val: maxV });
      out.push({ idx: minI, val: minV });
    }
  }
  return out;
}

const FAMILIES = [
  { id: 'LineChart', title: 'VRM rail transient', intent: 'Trend over continuous time', icon: 'graph-line' },
  { id: 'BarChart', title: 'IRQ dispatch latency, p50 and p99', intent: 'Comparison across categories', icon: 'chart-bar-square' },
  { id: 'AreaChart', title: 'Stacked DMA ring throughput', intent: 'Cumulative magnitude', icon: 'chart-area' },
  { id: 'ScatterChart', title: 'Package power against junction temperature', intent: 'Correlation of two measures', icon: 'graph-scatter' },
  { id: 'Heatmap', title: 'VDD and frequency shmoo', intent: 'Dense matrix, pass and fail window', icon: 'ir-drop-heatmap' },
  { id: 'Sparkline', title: 'Inline trend in a table cell', intent: 'Trend inside a row, no axis', icon: 'pulse' },
] as const;

const IRQ_BANKS_DATA = [
  { bank: 'SERDES', p50: 14, p99: 29 },
  { bank: 'ODSP', p50: 18, p99: 37 },
  { bank: 'AXI_NOC', p50: 11, p99: 22 },
  { bank: 'PCIE6', p50: 21, p99: 46 },
  { bank: 'DDR5', p50: 16, p99: 31 },
  { bank: 'MACSEC', p50: 19, p99: 41 },
];

const SPARK_ROWS = [
  { rail: 'PLL_LOCK_MARGIN', val: '18.4', unit: 'ps', pts: '0,14 14,12 28,13 42,8 56,9 70,5 84,6' },
  { rail: 'DESKEW_RESIDUAL', val: '2.1', unit: 'UI', pts: '0,6 14,9 28,7 42,11 56,10 70,12 84,8' },
  { rail: 'TDECQ_EYE_PENALTY', val: '1.38', unit: 'dB', pts: '0,11 14,10 28,11 42,9 56,8 70,9 84,7' },
];

// Series colours come from the workbench theme, never from literals.
const C = {
  blue: 'var(--gui3-wb-charts-blue)',
  green: 'var(--gui3-wb-charts-green)',
  purple: 'var(--gui3-wb-charts-purple)',
  red: 'var(--gui3-wb-charts-red)',
  yellow: 'var(--gui3-wb-charts-yellow)',
  lines: 'var(--gui3-wb-charts-lines)',
  text: 'var(--gui3-wb-charts-foreground)',
};

type Tab = 'gallery' | 'telemetry50k' | 'decision' | 'echarts';
type FamilyId = (typeof FAMILIES)[number]['id'];
type DataState = 'ready' | 'loading' | 'empty';
const TAB_LABEL: Record<Tab, string> = { gallery: 'Chart families', telemetry50k: 'Telemetry', decision: 'Chart choice', echarts: 'ECharts option' };

// Gallery charts draw in a 640 x 300 user space that scales to the pane.
const GW = 640;
const GH = 300;
const Y0 = 0.68;
const Y1 = 0.92;
const LINE_CORE = decimateSeries(TELEMETRY_50K_CORE, 0, TOTAL_50K, 160, false);
const LINE_SOC = decimateSeries(TELEMETRY_50K_SOC, 0, TOTAL_50K, 160, false);
const toPolyline = (pts: { idx: number; val: number | null }[]) =>
  pts.map((p) => `${(48 + (p.idx / TOTAL_50K) * (GW - 64)).toFixed(1)},${(16 + ((Y1 - (p.val ?? Y0)) / (Y1 - Y0)) * (GH - 56)).toFixed(1)}`).join(' ');

function railStats(arr: Float32Array, s: number, e: number) {
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (let i = s; i < e; i++) {
    const v = arr[i];
    if (v < min) min = v;
    if (v > max) max = v;
    sum += v;
  }
  return { min, max, avg: sum / Math.max(1, e - s) };
}

const axisText = (x: number, y: number, s: string, anchor: 'start' | 'middle' | 'end' = 'start', fill = C.text) => (
  <text x={x} y={y} textAnchor={anchor} className="ip-small ip-mono" fill={fill}>
    {s}
  </text>
);

function FamilyChart({ id }: { id: FamilyId }) {
  if (id === 'Sparkline') {
    return (
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Rails with inline trend">
          <thead>
            <tr>
              <th scope="col">Rail</th>
              <th scope="col">Trend</th>
              <th scope="col">Value</th>
              <th scope="col">Unit</th>
            </tr>
          </thead>
          <tbody>
            {SPARK_ROWS.map((sp) => (
              <tr key={sp.rail}>
                <td className="ip-mono">{sp.rail}</td>
                <td>
                  <svg width={88} height={18} viewBox="0 0 88 18" role="img" aria-label={`${sp.rail} trend`}>
                    <polyline fill="none" stroke={C.blue} strokeWidth={1.6} points={sp.pts} />
                  </svg>
                </td>
                <td className="ip-num">{sp.val}</td>
                <td>{sp.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  let body: React.ReactNode = null;
  if (id === 'LineChart') {
    body = (
      <>
        {[0, 1, 2, 3, 4].map((g) => {
          const y = 16 + (g / 4) * (GH - 56);
          return (
            <g key={g}>
              <line x1={48} x2={GW - 16} y1={y} y2={y} stroke={C.lines} strokeOpacity={0.4} />
              {axisText(44, y + 4, `${(Y1 - (g / 4) * (Y1 - Y0)).toFixed(2)}`, 'end')}
            </g>
          );
        })}
        <polyline fill="none" stroke={C.green} strokeWidth={1.5} points={toPolyline(LINE_SOC)} />
        <polyline fill="none" stroke={C.blue} strokeWidth={1.5} points={toPolyline(LINE_CORE)} />
        {axisText(48 + (22000 / TOTAL_50K) * (GW - 64), GH - 24, 'Load step droop, -55 mV', 'start', C.yellow)}
        {axisText(48, GH - 6, 'VDD_CORE', 'start', C.blue)}
        {axisText(140, GH - 6, 'VDD_SOC', 'start', C.green)}
        {axisText(GW - 16, GH - 6, 'V against sample', 'end')}
      </>
    );
  } else if (id === 'BarChart') {
    const scale = (GH - 70) / 50;
    body = (
      <>
        {[0, 10, 20, 30, 40, 50].map((v) => (
          <g key={v}>
            <line x1={48} x2={GW - 16} y1={GH - 40 - v * scale} y2={GH - 40 - v * scale} stroke={C.lines} strokeOpacity={0.4} />
            {axisText(44, GH - 36 - v * scale, String(v), 'end')}
          </g>
        ))}
        {IRQ_BANKS_DATA.map((d, i) => {
          const x = 64 + i * 94;
          return (
            <g key={d.bank}>
              <rect x={x} y={GH - 40 - d.p50 * scale} width={30} height={d.p50 * scale} fill={C.blue} />
              <rect x={x + 34} y={GH - 40 - d.p99 * scale} width={30} height={d.p99 * scale} fill={C.purple} />
              {axisText(x + 32, GH - 22, d.bank, 'middle')}
            </g>
          );
        })}
        {axisText(48, GH - 4, 'p50', 'start', C.blue)}
        {axisText(90, GH - 4, 'p99', 'start', C.purple)}
        {axisText(GW - 16, GH - 4, 'ns', 'end')}
      </>
    );
  } else if (id === 'AreaChart') {
    const pts = (s: string) => s.split(' ').map((p) => p.split(',').map(Number)).map(([x, y]) => `${x * 2},${y * 2.4}`).join(' ');
    body = (
      <>
        <polygon fill={C.blue} fillOpacity={0.3} stroke={C.blue} points={pts('10,105 10,65 80,52 160,38 240,44 310,30 310,105')} />
        <polygon fill={C.green} fillOpacity={0.3} stroke={C.green} points={pts('10,105 10,84 80,76 160,68 240,72 310,62 310,105')} />
        {axisText(20, GH - 20, 'Ring 0', 'start', C.green)}
        {axisText(100, GH - 20, 'Ring 1', 'start', C.blue)}
        {axisText(GW - 16, GH - 20, 'GB/s', 'end')}
      </>
    );
  } else if (id === 'ScatterChart') {
    const pts = [
      [45, 88, C.green], [62, 82, C.green], [78, 77, C.green],
      [135, 58, C.blue], [158, 51, C.blue], [182, 45, C.blue],
      [245, 26, C.red], [268, 22, C.red], [286, 19, C.red],
    ] as const;
    body = (
      <>
        {pts.map(([x, y, c], i) => (
          <circle key={i} cx={x * 2} cy={y * 2.4} r={6} fill={c} />
        ))}
        {axisText(60, GH - 20, 'Nominal', 'start', C.green)}
        {axisText(270, GH - 20, 'Turbo DVFS', 'start', C.blue)}
        {axisText(464, GH - 20, 'Thermal clamp', 'start', C.red)}
        {axisText(GW - 16, GH - 4, 'W against °C', 'end')}
      </>
    );
  } else if (id === 'Heatmap') {
    const cw = (GW - 96) / 6;
    const ch = (GH - 60) / 4;
    body = (
      <>
        {Array.from({ length: 24 }, (_, idx) => {
          const row = Math.floor(idx / 6);
          const col = idx % 6;
          const cap = 5 - row * 1.5;
          const verdict = col <= cap - 1 ? 'PASS' : col <= cap ? 'MARG' : 'FAIL';
          const fill = verdict === 'PASS' ? C.green : verdict === 'MARG' ? C.yellow : C.red;
          const x = 80 + col * cw;
          const y = 8 + row * ch;
          return (
            <g key={idx}>
              <rect x={x + 1} y={y + 1} width={cw - 2} height={ch - 2} fill={fill} fillOpacity={0.35} />
              {axisText(x + cw / 2, y + ch / 2 + 4, verdict, 'middle')}
            </g>
          );
        })}
        {[0, 1, 2, 3].map((r) => <g key={r}>{axisText(72, 8 + r * ch + ch / 2 + 4, `${(0.88 - r * (0.2 / 3)).toFixed(2)} V`, 'end')}</g>)}
        {[0, 1, 2, 3, 4, 5].map((c) => <g key={c}>{axisText(80 + c * cw + cw / 2, GH - 30, `${(1.8 + c * 0.24).toFixed(2)}`, 'middle')}</g>)}
        {axisText(GW - 16, GH - 8, 'GHz', 'end')}
      </>
    );
  }
  return (
    <div className="ip-canvas ip-grow">
      <svg width="100%" height="100%" viewBox={`0 0 ${GW} ${GH}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={id}>
        {body}
      </svg>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('gallery');
  const [selectedFamily, setSelectedFamily] = useState<FamilyId>('LineChart');
  const [dataState, setDataState] = useState<DataState>('ready');

  const [winStart, setWinStart] = useState(0);
  const [winEnd, setWinEnd] = useState(TOTAL_50K);
  const [sparseGaps, setSparseGaps] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [brushDragStartX, setBrushDragStartX] = useState<number | null>(null);
  const [brushDragCurX, setBrushDragCurX] = useState<number | null>(null);
  const [canvasSize, setCanvasSize] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const decimatedCore = useMemo(() => decimateSeries(TELEMETRY_50K_CORE, winStart, winEnd, 360, sparseGaps), [winStart, winEnd, sparseGaps]);
  const decimatedSoc = useMemo(() => decimateSeries(TELEMETRY_50K_SOC, winStart, winEnd, 360, sparseGaps), [winStart, winEnd, sparseGaps]);
  const coreStats = useMemo(() => railStats(TELEMETRY_50K_CORE, winStart, winEnd), [winStart, winEnd]);
  const socStats = useMemo(() => railStats(TELEMETRY_50K_SOC, winStart, winEnd), [winStart, winEnd]);

  // The canvas fills the pane, so redraw when the pane changes size.
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setCanvasSize((n) => n + 1));
    ro.observe(cvs);
    return () => ro.disconnect();
  }, [activeTab, showTable]);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const cs = getComputedStyle(cvs);
    const css = (name: string) => cs.getPropertyValue(name).trim() || cs.color;
    const dpr = window.devicePixelRatio || 1;
    const w = cvs.clientWidth;
    const h = cvs.clientHeight;
    if (!w || !h) return;
    cvs.width = Math.floor(w * dpr);
    cvs.height = Math.floor(h * dpr);
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    const padL = 46;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const plotW = Math.max(10, w - padL - padR);
    const plotH = Math.max(10, h - padT - padB);

    ctx.strokeStyle = css('--gui3-wb-charts-lines');
    ctx.fillStyle = css('--gui3-wb-charts-foreground');
    ctx.font = `${cs.getPropertyValue('--ip-type-font-size-small').trim()} ${cs.getPropertyValue('--ip-type-font-mono').trim()}`;
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const y = padT + (g / 4) * plotH;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillText((Y1 - (g / 4) * (Y1 - Y0)).toFixed(2), 4, y + 4);
    }

    const span = Math.max(1, winEnd - winStart);
    const drawLine = (pts: { idx: number; val: number | null }[], color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let penDown = false;
      for (const p of pts) {
        if (p.val === null) {
          penDown = false;
          continue;
        }
        const x = padL + ((p.idx - winStart) / span) * plotW;
        const y = padT + ((Y1 - p.val) / (Y1 - Y0)) * plotH;
        if (penDown) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        penDown = true;
      }
      ctx.stroke();
    };
    drawLine(decimatedSoc, css('--gui3-wb-charts-green'));
    drawLine(decimatedCore, css('--gui3-wb-charts-blue'));

    if (brushDragStartX !== null && brushDragCurX !== null) {
      const bx = Math.min(brushDragStartX, brushDragCurX);
      const bw = Math.abs(brushDragCurX - brushDragStartX);
      ctx.fillStyle = css('--gui3-wb-charts-blue');
      ctx.strokeStyle = ctx.fillStyle;
      ctx.globalAlpha = 0.2;
      ctx.fillRect(bx, padT, bw, plotH);
      ctx.globalAlpha = 1;
      ctx.strokeRect(bx, padT, bw, plotH);
    }
  }, [decimatedCore, decimatedSoc, winStart, winEnd, brushDragStartX, brushDragCurX, activeTab, canvasSize, showTable]);

  const zoomFactor = (factor: number) => {
    const span = winEnd - winStart;
    const center = Math.floor((winStart + winEnd) / 2);
    const nextSpan = Math.max(200, Math.min(TOTAL_50K, Math.floor(span * factor)));
    const s = Math.max(0, Math.min(TOTAL_50K - nextSpan, center - Math.floor(nextSpan / 2)));
    setWinStart(s);
    setWinEnd(s + nextSpan);
  };
  const resetZoom = () => {
    setWinStart(0);
    setWinEnd(TOTAL_50K);
  };

  const openFamily = (id: FamilyId) => {
    setSelectedFamily(id);
    setActiveTab('gallery');
  };

  const treeGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'families',
        title: 'Chart families',
        badge: FAMILIES.length,
        items: FAMILIES.map((f) => ({ id: `fam:${f.id}`, label: f.id, icon: f.icon })),
      },
      {
        id: 'views',
        title: 'Views',
        items: [
          { id: 'view:telemetry50k', label: 'Telemetry', icon: 'pulse' },
          { id: 'view:sparse', label: 'Telemetry with null gaps', icon: 'circle-slash' },
          { id: 'view:decision', label: 'Chart choice', icon: 'decision-tree' },
          { id: 'view:echarts', label: 'ECharts option', icon: 'json' },
        ],
      },
    ],
    []
  );

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(
    () => [
      ...FAMILIES.map((f) => ({
        id: `qo:${f.id}`,
        label: f.id,
        detail: `${f.title}. ${f.intent}`,
        icon: f.icon,
        onSelect: () => openFamily(f.id),
      })),
      { id: 'qo:telemetry', label: 'Telemetry', detail: '50,000 samples with zoom and brush', icon: 'pulse', onSelect: () => setActiveTab('telemetry50k') },
    ],
    []
  );

  const curFamily = FAMILIES.find((f) => f.id === selectedFamily) ?? FAMILIES[0];

  const echartsJson = useMemo(
    () =>
      JSON.stringify(
        {
          animation: false,
          backgroundColor: 'transparent',
          textStyle: { fontFamily: 'var(--gui3-font-mono)' },
          tooltip: { trigger: 'axis', confine: true },
          xAxis: { type: 'value', min: winStart, max: winEnd, name: 'Sample' },
          yAxis: { type: 'value', min: Y0, max: Y1, name: 'Voltage (V)' },
          series: [
            { name: 'VDD_CORE', type: 'line', sampling: 'lttb', showSymbol: false, data: `Float32Array(${TOTAL_50K})` },
            { name: 'VDD_SOC', type: 'line', sampling: 'lttb', showSymbol: false, data: `Float32Array(${TOTAL_50K})` },
          ],
        },
        null,
        2
      ),
    [winStart, winEnd]
  );

  const galleryPage = (
    <Page label="Chart families">
      <Toolbar label="Chart actions" trailing={<span className="ip-small ip-muted ip-ellipsis">{curFamily.intent}</span>}>
        <select className="ip-select" aria-label="Chart family" value={selectedFamily} onChange={(e) => setSelectedFamily(e.target.value as FamilyId)}>
          {FAMILIES.map((f) => (
            <option key={f.id} value={f.id}>
              {f.id}
            </option>
          ))}
        </select>
        <Sep />
        <Segmented
          label="Data state"
          value={dataState}
          options={[
            { value: 'ready', label: 'Ready' },
            { value: 'loading', label: 'Loading' },
            { value: 'empty', label: 'Empty' },
          ]}
          onChange={setDataState}
        />
      </Toolbar>
      {dataState === 'loading' && (
        <div className="ip-progress ip-indeterminate" role="progressbar" aria-label="Loading samples">
          <div />
        </div>
      )}
      {dataState === 'empty' ? (
        <div className="ip-empty ip-grow">
          <Icon name="graph-line" />
          <p>No samples captured for this chart.</p>
          <Button onClick={() => setDataState('ready')}>Restore samples</Button>
        </div>
      ) : dataState === 'loading' ? (
        <div className="ip-canvas ip-grow" aria-busy="true" />
      ) : (
        <FamilyChart id={selectedFamily} />
      )}
      <Readout
        label="Chart readout"
        items={[
          ['Family', curFamily.id],
          ['Shows', curFamily.title],
          ['State', dataState],
        ]}
      />
    </Page>
  );

  const telemetryPage = (
    <Page label="Telemetry">
      <Toolbar
        label="Telemetry actions"
        trailing={
          <span className="ip-small ip-mono">
            <span style={{ color: C.blue }}>VDD_CORE</span> <span style={{ color: C.green }}>VDD_SOC</span>
          </span>
        }
      >
        <IconButton icon="zoom-in" label="Zoom in" shortcut="+" onClick={() => zoomFactor(0.5)} />
        <IconButton icon="zoom-out" label="Zoom out" shortcut="-" onClick={() => zoomFactor(2)} />
        <IconButton icon="screen-full" label="Show all samples" shortcut="0" onClick={resetZoom} />
        <Sep />
        <IconButton icon="circle-slash" label="Show null gaps" pressed={sparseGaps} onClick={() => setSparseGaps((v) => !v)} />
        <IconButton icon="table" label="Show data table" shortcut="T" pressed={showTable} onClick={() => setShowTable((v) => !v)} />
      </Toolbar>
      <div
        className="ip-canvas ip-grow"
        tabIndex={0}
        aria-label="Telemetry chart. Drag to zoom into a range; plus and minus zoom, 0 shows all, T shows the table."
        onKeyDown={(e) => {
          const k = e.key.toLowerCase();
          if (k === '+' || k === '=') zoomFactor(0.5);
          else if (k === '-') zoomFactor(2);
          else if (k === '0') resetZoom();
          else if (k === 't') setShowTable((v) => !v);
          else return;
          e.preventDefault();
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
          onMouseDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setBrushDragStartX(e.clientX - rect.left);
            setBrushDragCurX(e.clientX - rect.left);
          }}
          onMouseMove={(e) => {
            if (brushDragStartX === null) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setBrushDragCurX(e.clientX - rect.left);
          }}
          onMouseUp={(e) => {
            if (brushDragStartX !== null && brushDragCurX !== null) {
              const rect = e.currentTarget.getBoundingClientRect();
              const padL = 46;
              const plotW = Math.max(10, rect.width - 60);
              const x1 = Math.max(0, Math.min(plotW, Math.min(brushDragStartX, brushDragCurX) - padL));
              const x2 = Math.max(0, Math.min(plotW, Math.max(brushDragStartX, brushDragCurX) - padL));
              if (x2 - x1 > 12) {
                const span = winEnd - winStart;
                const ns = winStart + Math.floor((x1 / plotW) * span);
                const ne = winStart + Math.floor((x2 / plotW) * span);
                if (ne - ns >= 100) {
                  setWinStart(ns);
                  setWinEnd(ne);
                }
              }
            }
            setBrushDragStartX(null);
            setBrushDragCurX(null);
          }}
        />
      </div>
      {showTable && (
        <div className="ip-scroll" style={{ height: '40%', flex: '0 0 auto' }}>
          <table className="ip-table" aria-label="Decimated samples">
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">VDD_CORE (V)</th>
                <th scope="col">VDD_SOC (V)</th>
              </tr>
            </thead>
            <tbody>
              {decimatedCore.map((pt, i) => (
                <tr key={i}>
                  <td className="ip-num">{pt.idx}</td>
                  <td className="ip-num">{pt.val === null ? 'gap' : pt.val.toFixed(4)}</td>
                  <td className="ip-num">{TELEMETRY_50K_SOC[pt.idx]?.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Readout
        label="Telemetry readout"
        items={[
          ['Window', `${winStart.toLocaleString()} to ${winEnd.toLocaleString()}`],
          ['Samples', (winEnd - winStart).toLocaleString()],
          ['Vertices', decimatedCore.length],
          ['VDD_CORE min', `${coreStats.min.toFixed(3)} V`],
        ]}
      />
    </Page>
  );

  const familyIdx = FAMILIES.findIndex((f) => f.id === selectedFamily);
  const decisionPage = (
    <Page label="Chart choice">
      <Toolbar label="Chart choice actions">
        <span className="ip-small ip-muted ip-ellipsis">Arrow keys pick a family; Enter opens it in Chart families.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table
          className="ip-table"
          aria-label="Chart choice"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const n = Math.max(0, Math.min(FAMILIES.length - 1, familyIdx + (e.key === 'ArrowDown' ? 1 : -1)));
              setSelectedFamily(FAMILIES[n].id);
            } else if (e.key === 'Enter') openFamily(selectedFamily);
          }}
        >
          <thead>
            <tr>
              <th scope="col">Family</th>
              <th scope="col">Use it for</th>
              <th scope="col">Example here</th>
            </tr>
          </thead>
          <tbody>
            {FAMILIES.map((f) => (
              <tr key={f.id} aria-selected={f.id === selectedFamily} onClick={() => setSelectedFamily(f.id)} onDoubleClick={() => openFamily(f.id)}>
                <td className="ip-mono">{f.id}</td>
                <td>{f.intent}</td>
                <td>{f.title}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Chart choice readout" items={[['Families', FAMILIES.length], ['Selected', selectedFamily]]} />
    </Page>
  );

  const echartsPage = (
    <Page label="ECharts option">
      <Toolbar label="Option actions">
        <IconButton icon="copy" label="Copy option JSON" onClick={() => copyTextSafe(echartsJson)} />
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">Follows the Telemetry window.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <pre className="ip-code ip-pad">{echartsJson}</pre>
      </div>
      <Readout label="Option readout" items={[['Series', 2], ['Window', `${winStart.toLocaleString()} to ${winEnd.toLocaleString()}`]]} />
    </Page>
  );

  const pages: Record<Tab, React.ReactNode> = { gallery: galleryPage, telemetry50k: telemetryPage, decision: decisionPage, echarts: echartsPage };

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-05"
      atlasIcon="shmoo-plot-vdd-freq"
      commandCenterPlaceholder="Search chart families and views"
      activityItems={[
        { id: 'gallery', icon: 'chart-area', title: 'Chart families', railLabel: 'Families' },
        { id: 'telemetry50k', icon: 'pulse', title: 'Telemetry', railLabel: 'Stream' },
        { id: 'decision', icon: 'decision-tree', title: 'Chart choice', railLabel: 'Choice' },
        { id: 'echarts', icon: 'json', title: 'ECharts option', railLabel: 'ECharts' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Charts"
      treeFilterPlaceholder="Filter chart families and views"
      treeGroups={treeGroups}
      selectedTreeItemId={activeTab === 'gallery' ? `fam:${selectedFamily}` : `view:${activeTab}`}
      onSelectTreeItem={(id) => {
        if (id.startsWith('fam:')) openFamily(id.slice(4) as FamilyId);
        else if (id === 'view:sparse') {
          setSparseGaps(true);
          setActiveTab('telemetry50k');
        } else if (id.startsWith('view:')) setActiveTab(id.slice(5) as Tab);
      }}
      editorTabs={[
        { id: 'gallery', label: 'Chart families', icon: 'chart-area' },
        { id: 'telemetry50k', label: 'Telemetry', icon: 'pulse' },
        { id: 'decision', label: 'Chart choice', icon: 'decision-tree' },
        { id: 'echarts', label: 'ECharts option', icon: 'json' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['charts', TAB_LABEL[activeTab], activeTab === 'telemetry50k' ? `${winStart} to ${winEnd}` : curFamily.id]}
      fillEditor
      renderTabContent={(tabId) => pages[tabId as Tab] ?? galleryPage}
      quickOpenItems={quickOpenItems}
      statusLeftItems={[{ icon: 'pulse', text: `${decimatedCore.length} vertices`, onClick: () => setActiveTab('telemetry50k') }]}
      statusRightItems={[{ icon: 'graph-line', text: `State: ${dataState}`, onClick: () => setActiveTab('gallery') }]}
      law009Summary={[
        'Charts atlas: six chart families drawn with theme colours, and a 50,000-sample trace decimated for drawing with zoom, brush and a data table.',
      ]}
      bottomTabs={[
        {
          id: 'rail-summary',
          label: 'Rail summary',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Rail summary">
              <li>{`VDD_CORE  min ${coreStats.min.toFixed(3)} V  avg ${coreStats.avg.toFixed(3)} V  max ${coreStats.max.toFixed(3)} V`}</li>
              <li>{`VDD_SOC   min ${socStats.min.toFixed(3)} V  avg ${socStats.avg.toFixed(3)} V  max ${socStats.max.toFixed(3)} V`}</li>
              <li>{`Window    ${winStart.toLocaleString()} to ${winEnd.toLocaleString()}`}</li>
            </ul>
          ),
        },
      ]}
      inspectorTitle="Chart"
      renderInspector={(notify) => (
        <>
          <Fact label="Family" value={curFamily.id} />
          <Fact label="Use for" value={curFamily.intent} />
          <Fact label="State" value={dataState} />
          <Fact label="Window" value={`${winStart} to ${winEnd}`} />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(echartsJson);
                notify('Copied the ECharts option as JSON');
              }}
            >
              Copy option JSON
            </Button>
          </span>
        </>
      )}
    />
  );
}
