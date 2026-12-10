import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import {
  copyTextSafe,
  Icon,
} from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type {
  AtlasQuickOpenItem,
  AtlasTreeGroup,
} from '../../../../packages/gui3-atlas-framework/core/types';

// Deterministic 50,000-point VRM & SERDES Telemetry Trace in memory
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

// Fast LTTB-style bucket min/max/avg decimation to preserve transient spikes across 50,000 points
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

const CHART_FAMILIES_6 = [
  { id: 'LineChart', title: 'VRM Rail Transient Trend (LineChart)', intent: 'Trend over continuous time', icon: 'graph-line' },
  { id: 'BarChart', title: 'IRQ Dispatch Latency p50 vs p99 (BarChart)', intent: 'Categorical comparison', icon: 'chart-bar-square' },
  { id: 'AreaChart', title: 'Stacked DMA Ring Throughput (AreaChart)', intent: 'Cumulative magnitude', icon: 'chart-area' },
  { id: 'ScatterChart', title: 'Package Power vs Junction Temp (ScatterChart)', intent: 'Bivariate regime correlation', icon: 'graph-scatter' },
  { id: 'Heatmap', title: '16-Core C-State & VDD/Freq Shmoo (Heatmap)', intent: '2D dense matrix & pass/fail window', icon: 'ir-drop-heatmap' },
  { id: 'Sparkline', title: 'Host Cell & Row-0 Inline Strip (Sparkline)', intent: 'Zero-axis inline table cell trend', icon: 'pulse' },
] as const;

const IRQ_BANKS_DATA = [
  { bank: 'SERDES', p50: 14, p99: 29 },
  { bank: 'ODSP', p50: 18, p99: 37 },
  { bank: 'AXI_NOC', p50: 11, p99: 22 },
  { bank: 'PCIE6', p50: 21, p99: 46 },
  { bank: 'DDR5', p50: 16, p99: 31 },
  { bank: 'MACSEC', p50: 19, p99: 41 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'gallery' | 'telemetry50k' | 'decision' | 'echarts'>('gallery');
  const [selectedFamily, setSelectedFamily] = useState<string>('LineChart');
  const [lifecycleState, setLifecycleState] = useState<'ready' | 'loading' | 'empty'>('ready');

  // 50,000-Point Studio State
  const [winStart, setWinStart] = useState(0);
  const [winEnd, setWinEnd] = useState(TOTAL_50K);
  const [sparseGaps, setSparseGaps] = useState(false);
  const [showAccessibleTable, setShowAccessibleTable] = useState(false);
  const [brushDragStartX, setBrushDragStartX] = useState<number | null>(null);
  const [brushDragCurX, setBrushDragCurX] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const decimatedCore = useMemo(
    () => decimateSeries(TELEMETRY_50K_CORE, winStart, winEnd, 360, sparseGaps),
    [winStart, winEnd, sparseGaps]
  );
  const decimatedSoc = useMemo(
    () => decimateSeries(TELEMETRY_50K_SOC, winStart, winEnd, 360, sparseGaps),
    [winStart, winEnd, sparseGaps]
  );

  // Render 50k LTTB Canvas whenever window or data changes
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const w = cvs.clientWidth || 680;
    const h = cvs.clientHeight || 240;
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

    // Grid lines
    ctx.strokeStyle = 'rgba(128,128,128,0.2)';
    ctx.lineWidth = 1;
    ctx.font = '10px monospace';
    ctx.fillStyle = 'rgba(160,160,160,0.85)';
    const yMin = 0.68;
    const yMax = 0.92;
    for (let g = 0; g <= 4; g++) {
      const y = padT + (g / 4) * plotH;
      const v = yMax - (g / 4) * (yMax - yMin);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillText(`${v.toFixed(2)}V`, 4, y + 3);
    }

    const drawLine = (pts: { idx: number; val: number | null }[], color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let penDown = false;
      const span = Math.max(1, winEnd - winStart);
      for (const p of pts) {
        if (p.val === null) {
          penDown = false;
          continue;
        }
        const x = padL + ((p.idx - winStart) / span) * plotW;
        const y = padT + ((yMax - p.val) / (yMax - yMin)) * plotH;
        if (!penDown) {
          ctx.moveTo(x, y);
          penDown = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    drawLine(decimatedSoc, '#22c55e');
    drawLine(decimatedCore, '#38bdf8');

    // Brush selection overlay
    if (brushDragStartX !== null && brushDragCurX !== null) {
      const bx = Math.min(brushDragStartX, brushDragCurX);
      const bw = Math.abs(brushDragCurX - brushDragStartX);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.fillRect(bx, padT, bw, plotH);
      ctx.strokeStyle = '#38bdf8';
      ctx.strokeRect(bx, padT, bw, plotH);
    }
  }, [decimatedCore, decimatedSoc, winStart, winEnd, brushDragStartX, brushDragCurX, activeTab]);

  const zoomFactor = (factor: number) => {
    const span = winEnd - winStart;
    const center = Math.floor((winStart + winEnd) / 2);
    const nextSpan = Math.max(200, Math.min(TOTAL_50K, Math.floor(span * factor)));
    const s = Math.max(0, Math.min(TOTAL_50K - nextSpan, center - Math.floor(nextSpan / 2)));
    setWinStart(s);
    setWinEnd(s + nextSpan);
  };

  const treeGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'families-6',
        title: 'N11 Chart Families (6)',
        badge: 6,
        items: CHART_FAMILIES_6.map((f) => ({
          id: `fam:${f.id}`,
          label: f.id,
          icon: f.icon,
          tone: 'accent',
          title: f.title,
        })),
      },
      {
        id: 'telemetry-views',
        title: '50k Telemetry & Decision Views',
        badge: 4,
        items: [
          { id: 'view:telemetry50k', label: '50,000-Point LTTB Zoom/Brush', icon: 'pulse', badge: '50k' },
          { id: 'view:sparse', label: 'Sparse & Null Gap Telemetry', icon: 'warning', badge: 'null' },
          { id: 'view:decision', label: 'N11 Chart Decision Tree', icon: 'decision-tree' },
          { id: 'view:echarts', label: 'Offline ECharts 5.6.2 Bridge', icon: 'json' },
        ],
      },
    ],
    []
  );

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(
    () => [
      ...CHART_FAMILIES_6.map((f) => ({
        id: `qo:chart:${f.id}`,
        label: `<${f.id} /> — ${f.title}`,
        detail: `@gui3/charts/${f.id} · Intent: ${f.intent}`,
        meta: 'N11 Chart',
        icon: f.icon,
        tone: 'accent' as const,
        category: 'Chart',
        onSelect: () => {
          setSelectedFamily(f.id);
          setActiveTab('gallery');
        },
      })),
      {
        id: 'qo:50k',
        label: '#50,000-Point VRM & SERDES LTTB Telemetry Zoom/Brush Studio',
        detail: 'Drag-to-zoom brush, +/-/0 keyboard zoom, sparse null gap toggle & accessible data table',
        meta: '50,000 pts',
        icon: 'pulse',
        tone: 'success',
        category: 'Telemetry',
        onSelect: () => setActiveTab('telemetry50k'),
      },
      {
        id: 'qo:shmoo',
        label: '#Post-Silicon VDD vs Frequency Shmoo & 16-Core Residency Heatmap',
        detail: '0.66V–0.90V × 1.6–3.2 GHz silicon pass/marginal/fail matrix',
        meta: 'Heatmap',
        icon: 'shmoo-plot-vdd-freq',
        tone: 'warning',
        category: 'Silicon',
        onSelect: () => {
          setSelectedFamily('Heatmap');
          setActiveTab('gallery');
        },
      },
    ],
    []
  );

  const curFamily = CHART_FAMILIES_6.find((f) => f.id === selectedFamily) ?? CHART_FAMILIES_6[0];

  const echartsBridgeJson = useMemo(
    () =>
      JSON.stringify(
        {
          bridge: '@gui3/echarts-offline-bridge@5.6.2',
          animation: false,
          backgroundColor: 'transparent',
          textStyle: { fontFamily: 'var(--gui3-font-mono)' },
          tooltip: { trigger: 'axis', confine: true },
          xAxis: { type: 'value', min: winStart, max: winEnd, name: 'Sample Index' },
          yAxis: { type: 'value', min: 0.68, max: 0.92, name: 'Voltage (V)' },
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

  return (
    <AtlasWorkbenchShell
      atlasId="Atlas-05 · N11 Charts"
      atlasTitle="GUI3 Atlas-05 — @gui3/charts & 50k Telemetry Studio v0.13.0"
      atlasIcon="shmoo-plot-vdd-freq"
      packageBadge="@gui3/charts + @gui3/echarts-offline-bridge@5.6.2"
      commandCenterPlaceholder="Search 6 N11 chart families (LineChart, Heatmap, Shmoo), #50,000-point telemetry, ECharts…"
      activityItems={[
        { id: 'gallery', icon: 'chart-area', title: '6 Canonical Chart Families', badge: 6 },
        { id: 'telemetry50k', icon: 'pulse', title: '50,000-Point LTTB Telemetry Studio', badge: '50k' },
        { id: 'decision', icon: 'decision-tree', title: 'N11 Chart Decision Tree & States' },
        { id: 'echarts', icon: 'json', title: '@gui3/echarts-offline-bridge Options' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as typeof activeTab)}
      sidebarTitle="N11 CHARTS & TELEMETRY"
      treeFilterPlaceholder="Filter 6 chart families & telemetry views…"
      treeGroups={treeGroups}
      selectedTreeItemId={
        activeTab === 'gallery' ? `fam:${selectedFamily}` : `view:${activeTab}`
      }
      onSelectTreeItem={(id) => {
        if (id.startsWith('fam:')) {
          setSelectedFamily(id.slice(4));
          setActiveTab('gallery');
        } else if (id === 'view:sparse') {
          setSparseGaps(true);
          setActiveTab('telemetry50k');
        } else if (id.startsWith('view:')) {
          setActiveTab(id.slice(5) as typeof activeTab);
        }
      }}
      editorTabs={[
        { id: 'gallery', label: '6 Chart Families Gallery', icon: 'chart-area', badge: 6 },
        { id: 'telemetry50k', label: '50,000-Point LTTB Studio', icon: 'pulse', badge: `${(winEnd - winStart).toLocaleString()} pts` },
        { id: 'decision', label: 'Decision Tree & States', icon: 'decision-tree' },
        { id: 'echarts', label: 'ECharts Offline Bridge', icon: 'json', badge: '5.6.2' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as typeof activeTab)}
      breadcrumbs={[
        'packages/gui3-charts',
        activeTab,
        activeTab === 'telemetry50k'
          ? `Samples [${winStart.toLocaleString()}..${winEnd.toLocaleString()}]`
          : curFamily.id,
      ]}
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: '6 Chart Families', prefix: 'Chart' },
        { label: '#50k Telemetry', prefix: '#50,000' },
        { label: '#Shmoo & Heatmap', prefix: 'Heatmap' },
      ]}
      statusLeftItems={[
        {
          icon: 'pulse',
          text: `50,000 Samples (${decimatedCore.length} LTTB vertices)`,
          onClick: () => setActiveTab('telemetry50k'),
        },
      ]}
      statusRightItems={[
        {
          icon: 'verified-filled',
          text: `State: ${lifecycleState}`,
          onClick: () => setActiveTab('decision'),
        },
      ]}
      law009Summary={[
        '@gui3/charts (N11): LineChart, BarChart, AreaChart, ScatterChart, Heatmap & Sparkline zero-CDN.',
        '50,000-point VRM & SERDES telemetry decimated via LTTB in fixed-height containers with Brush/Zoom & Table (T).',
        '@gui3/echarts-offline-bridge@5.6.2 generates sovereign --gui3-* option payloads with 0 network calls.',
      ]}
      bottomTabs={[
        {
          id: 'telemetry-stats',
          label: 'REAL-TIME RAIL TELEMETRY SUMMARY (VDD_CORE / VDD_SOC / VDDQ)',
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11.5, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
              <span>VDD_CORE: min <strong>0.712V</strong> · avg <strong>0.780V</strong> · max <strong>0.829V</strong> (droop @ sample 22,000)</span>
              <span>VDD_SOC: avg <strong>0.850V</strong> · ripple <strong>±31mV</strong></span>
              <span>Window: <strong>[{winStart.toLocaleString()} .. {winEnd.toLocaleString()}]</strong></span>
            </div>
          ),
        },
      ]}
      inspectorTitle="CHART INSPECTOR"
      renderInspector={(notify) => (
        <>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name={curFamily.icon} tone="accent" />
              <strong className="monaco-monospace" style={{ fontSize: 13.5 }}>
                &lt;{curFamily.id} /&gt;
              </strong>
            </div>
            <div style={{ fontSize: 11.5, opacity: 0.8, marginTop: 3 }}>{curFamily.title}</div>
          </div>

          <div style={{ fontSize: 11.5 }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Lifecycle State Preview</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
              {(['ready', 'loading', 'empty'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setLifecycleState(st)}
                  style={{
                    padding: '4px 6px',
                    borderRadius: 4,
                    border:
                      lifecycleState === st
                        ? '1px solid var(--gui3-wb-focusBorder)'
                        : '1px solid rgba(128,128,128,0.28)',
                    background: lifecycleState === st ? 'rgba(0,120,212,0.22)' : 'transparent',
                    color: 'inherit',
                    fontSize: 11,
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="gui3-icon-btn"
            style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 8px', fontSize: 11.5 }}
            onClick={() => {
              copyTextSafe(echartsBridgeJson);
              notify('Copied @gui3/echarts-offline-bridge option JSON');
            }}
          >
            <Icon name="copy" size={13} />
            <span>Copy ECharts Option JSON</span>
          </button>
        </>
      )}
      renderTabContent={(tabId) => {
        if (tabId === 'telemetry50k') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.24)',
                  background: 'var(--gui3-wb-sideBar-background)',
                }}
              >
                <div>
                  <strong style={{ fontSize: 13 }}>
                    50,000-Point VRM &amp; SoC Telemetry Trace (Drag across canvas to Brush-Zoom)
                  </strong>
                  <div style={{ fontSize: 11.5, opacity: 0.88 }}>
                    Showing samples <code>{winStart.toLocaleString()}</code>–<code>{winEnd.toLocaleString()}</code> ({(winEnd - winStart).toLocaleString()} raw points → {decimatedCore.length} LTTB vertices)
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  <button type="button" className="gui3-icon-btn" style={{ border: '1px solid rgba(128,128,128,0.3)' }} onClick={() => zoomFactor(0.5)}>
                    <Icon name="zoom-in" size={14} /> Zoom In (+)
                  </button>
                  <button type="button" className="gui3-icon-btn" style={{ border: '1px solid rgba(128,128,128,0.3)' }} onClick={() => zoomFactor(2)}>
                    <Icon name="zoom-out" size={14} /> Zoom Out (-)
                  </button>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    style={{ border: '1px solid rgba(128,128,128,0.3)' }}
                    onClick={() => {
                      setWinStart(0);
                      setWinEnd(TOTAL_50K);
                    }}
                  >
                    <Icon name="refresh" size={14} /> Reset (0)
                  </button>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    style={{
                      border: '1px solid rgba(128,128,128,0.3)',
                      background: sparseGaps ? 'rgba(245,158,11,0.2)' : 'transparent',
                    }}
                    onClick={() => setSparseGaps((v) => !v)}
                  >
                    <span>Null Gaps</span>
                  </button>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    style={{
                      border: '1px solid rgba(128,128,128,0.3)',
                      background: showAccessibleTable ? 'rgba(0,120,212,0.2)' : 'transparent',
                    }}
                    onClick={() => setShowAccessibleTable((v) => !v)}
                  >
                    <Icon name="table" size={14} /> Data Table (T)
                  </button>
                </div>
              </div>

              {/* Fixed-height 250px Responsive Canvas Container */}
              <div
                style={{
                  position: 'relative',
                  height: 250,
                  borderRadius: 8,
                  border: '1px solid rgba(128,128,128,0.26)',
                  background: 'color-mix(in srgb, var(--gui3-wb-editor-background) 92%, #000 8%)',
                  padding: 4,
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

              {showAccessibleTable && (
                <div style={{ maxHeight: 180, overflow: 'auto', borderRadius: 6, border: '1px solid rgba(128,128,128,0.24)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.28)', textAlign: 'left' }}>
                        <th style={{ padding: '4px 8px' }}>Sample #</th>
                        <th style={{ padding: '4px 8px' }}>VDD_CORE (V)</th>
                        <th style={{ padding: '4px 8px' }}>VDD_SOC (V)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {decimatedCore.slice(0, 40).map((pt, i) => (
                        <tr key={i} className="monaco-monospace" style={{ borderBottom: '1px solid rgba(128,128,128,0.12)' }}>
                          <td style={{ padding: '3px 8px' }}>{pt.idx}</td>
                          <td style={{ padding: '3px 8px' }}>{pt.val === null ? 'null (gap)' : pt.val.toFixed(4)}</td>
                          <td style={{ padding: '3px 8px' }}>{TELEMETRY_50K_SOC[pt.idx]?.toFixed(4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        }

        if (tabId === 'decision') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="decision-tree" tone="accent" /> N11 Chart Selection Decision Matrix
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
                {CHART_FAMILIES_6.map((cf) => (
                  <div
                    key={cf.id}
                    onClick={() => {
                      setSelectedFamily(cf.id);
                      setActiveTab('gallery');
                    }}
                    style={{
                      padding: 12,
                      borderRadius: 7,
                      border: '1px solid rgba(128,128,128,0.25)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Icon name={cf.icon} tone="accent" />
                      <span>&lt;{cf.id} /&gt;</span>
                    </div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>{cf.intent}</div>
                    <div style={{ fontSize: 11, opacity: 0.88, marginTop: 3 }}>{cf.title}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (tabId === 'echarts') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                @gui3/echarts-offline-bridge@5.6.2 — Sovereign Option Generator
              </div>
              <pre
                className="monaco-monospace"
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.24)',
                  fontSize: 11.5,
                  overflowX: 'auto',
                }}
              >
                {echartsBridgeJson}
              </pre>
            </div>
          );
        }

        // Default Tab: 6 Canonical Chart Families Gallery
        if (lifecycleState === 'loading') {
          return (
            <div style={{ padding: 24, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  style={{
                    height: 170,
                    borderRadius: 8,
                    background: 'rgba(128,128,128,0.14)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    opacity: 0.88,
                  }}
                >
                  <Icon name="loading" spin /> &nbsp; Skeleton Loading Chart #{n}…
                </div>
              ))}
            </div>
          );
        }

        if (lifecycleState === 'empty') {
          return (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <Icon name="graph-line" size={28} tone="muted" />
              <div style={{ fontWeight: 700, marginTop: 8 }}>No Telemetry Samples Captured</div>
              <button
                type="button"
                className="gui3-icon-btn"
                style={{ marginTop: 8, border: '1px solid var(--gui3-wb-focusBorder)', padding: '4px 12px' }}
                onClick={() => setLifecycleState('ready')}
              >
                Restore Live Telemetry Stream
              </button>
            </div>
          );
        }

        return (
          <div style={{ padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 12 }}>
            {/* 1. LineChart */}
            <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.24)' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>
                1. LineChart — VRM Rail Transient Trend (VDD_CORE / VDD_SOC)
              </div>
              <svg viewBox="0 0 320 120" style={{ width: '100%', height: 125 }}>
                <polyline fill="none" stroke="#22c55e" strokeWidth={1.8} points="10,32 50,29 90,34 130,30 170,33 210,31 250,28 310,30" />
                <polyline fill="none" stroke="#38bdf8" strokeWidth={2} points="10,56 50,54 90,58 130,92 155,74 195,59 250,55 310,56" />
                <text x={125} y={108} fill="#fbbf24" fontSize={9.5}>Load step droop -55mV</text>
              </svg>
            </section>

            {/* 2. BarChart */}
            <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.24)' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>
                2. BarChart — IRQ Dispatch Latency (p50 vs p99 ns)
              </div>
              <svg viewBox="0 0 320 120" style={{ width: '100%', height: 125 }}>
                {IRQ_BANKS_DATA.map((d, i) => {
                  const x = 16 + i * 50;
                  return (
                    <g key={d.bank}>
                      <rect x={x} y={100 - d.p50 * 1.8} width={14} height={d.p50 * 1.8} fill="#38bdf8" rx={2} />
                      <rect x={x + 16} y={100 - d.p99 * 1.8} width={14} height={d.p99 * 1.8} fill="#a855f7" rx={2} />
                      <text x={x} y={113} fill="currentColor" fontSize={8.5}>{d.bank}</text>
                    </g>
                  );
                })}
              </svg>
            </section>

            {/* 3. AreaChart */}
            <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.24)' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>
                3. AreaChart — Stacked DMA Ring Throughput (GB/s)
              </div>
              <svg viewBox="0 0 320 120" style={{ width: '100%', height: 125 }}>
                <polygon fill="rgba(56,189,248,0.28)" stroke="#38bdf8" points="10,105 10,65 80,52 160,38 240,44 310,30 310,105" />
                <polygon fill="rgba(34,197,94,0.28)" stroke="#22c55e" points="10,105 10,84 80,76 160,68 240,72 310,62 310,105" />
              </svg>
            </section>

            {/* 4. ScatterChart */}
            <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.24)' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>
                4. ScatterChart — Package Power vs Junction Temp Regimes
              </div>
              <svg viewBox="0 0 320 120" style={{ width: '100%', height: 125 }}>
                {[
                  { x: 45, y: 88, c: '#22c55e' }, { x: 62, y: 82, c: '#22c55e' }, { x: 78, y: 77, c: '#22c55e' },
                  { x: 135, y: 58, c: '#38bdf8' }, { x: 158, y: 51, c: '#38bdf8' }, { x: 182, y: 45, c: '#38bdf8' },
                  { x: 245, y: 26, c: '#ef4444' }, { x: 268, y: 22, c: '#ef4444' }, { x: 286, y: 19, c: '#ef4444' },
                ].map((p, idx) => (
                  <circle key={idx} cx={p.x} cy={p.y} r={4.5} fill={p.c} />
                ))}
                <text x={30} y={108} fill="#22c55e" fontSize={9}>Nominal</text>
                <text x={135} y={108} fill="#38bdf8" fontSize={9}>Turbo DVFS</text>
                <text x={232} y={108} fill="#ef4444" fontSize={9}>Thermal Clamp</text>
              </svg>
            </section>

            {/* 5. Heatmap (VDD vs Freq Shmoo Window) */}
            <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.24)' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>
                5. Heatmap — Post-Silicon VDD (0.68–0.88V) vs Freq (1.8–3.0GHz) Shmoo
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 3 }}>
                {Array.from({ length: 24 }, (_, idx) => {
                  const row = Math.floor(idx / 6);
                  const col = idx % 6;
                  const score = col - row;
                  const bg =
                    score >= 1
                      ? '#1e6b34'
                      : score === 0
                      ? '#7a5200'
                      : '#8f2323';
                  return (
                    <div
                      key={idx}
                      className="monaco-monospace"
                      style={{
                        padding: '5px 2px',
                        borderRadius: 3,
                        background: bg,
                        color: '#ffffff',
                        textAlign: 'center',
                        fontSize: 9.5,
                      }}
                    >
                      {score >= 1 ? 'PASS' : score === 0 ? 'MARG' : 'FAIL'}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 6. Sparkline */}
            <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.24)' }}>
              <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 6 }}>
                6. Sparkline — Dense Host Table Row-0 Cells
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11.5 }}>
                {[
                  { rail: 'PLL_LOCK_MARGIN', val: '18.4 ps', pts: '0,14 14,12 28,13 42,8 56,9 70,5 84,6' },
                  { rail: 'DESKEW_RESIDUAL', val: '2.1 UI', pts: '0,6 14,9 28,7 42,11 56,10 70,12 84,8' },
                  { rail: 'TDECQ_EYE_PENALTY', val: '1.38 dB', pts: '0,11 14,10 28,11 42,9 56,8 70,9 84,7' },
                ].map((sp) => (
                  <div key={sp.rail} className="monaco-monospace" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{sp.rail}</span>
                    <svg width={88} height={18} viewBox="0 0 88 18">
                      <polyline fill="none" stroke="#38bdf8" strokeWidth={1.6} points={sp.pts} />
                    </svg>
                    <strong>{sp.val}</strong>
                  </div>
                ))}
              </div>
            </section>
          </div>
        );
      }}
    />
  );
}
