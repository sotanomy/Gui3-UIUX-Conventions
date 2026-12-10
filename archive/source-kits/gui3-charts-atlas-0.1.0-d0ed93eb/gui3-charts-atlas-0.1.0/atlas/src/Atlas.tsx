import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Icon } from '@gui3/ux-core';
import { Badge, Button, CopyButton, Kbd, Select, ToggleButton } from '@gui3/primitives';
import { Modal, Toolbar, type ToolbarAction } from '@gui3/containers';
import {
  AreaChart,
  BarChart,
  Heatmap,
  LineChart,
  ScatterChart,
  Sparkline,
  formatChartNumber,
  type ChartBrushSelection,
  type ChartCommand,
  type ChartDomainRange,
  type ChartRendererMode,
  type ChartStatus,
  type PointId,
  type SeriesId,
} from '@gui3/charts';
import registryJson from '@gui3/charts/registry/charts.registry.json';
import {
  AREA_IDS,
  AREA_SERIES,
  AREA_X,
  BAR_CATEGORIES,
  BAR_IDS,
  BAR_SERIES,
  BAR_X,
  DECISION_OPTIONS,
  HEATMAP_CELL_IDS,
  HEATMAP_COLS,
  HEATMAP_ROWS,
  HEATMAP_VALUES,
  HOST_RAIL_ROWS,
  HOST_SPARKLINE_POINT_IDS,
  HOST_SPARKLINE_X,
  SCATTER_SERIES,
  SPARSE_IDS,
  SPARSE_SERIES,
  SPARSE_X,
  getTelemetry50k,
  type DecisionOption,
} from './fixtures.js';

type AtlasView =
  | 'decisions'
  | 'scale-50k'
  | 'sparse'
  | 'sparkline-host'
  | 'keyboard'
  | 'states';

const QUESTION_IDS = new Set(['trend', 'comparison', 'magnitude', 'correlation', 'matrix', 'sparkline']);

function parseAtlasHash(): { view: AtlasView; question: DecisionOption['id'] } {
  const raw = globalThis.location?.hash?.replace(/^#/, '') || 'decisions';
  if (QUESTION_IDS.has(raw)) {
    return { view: 'decisions', question: raw as DecisionOption['id'] };
  }
  if (
    raw === 'scale-50k' ||
    raw === 'sparse' ||
    raw === 'sparkline-host' ||
    raw === 'keyboard' ||
    raw === 'states'
  ) {
    return { view: raw, question: 'trend' };
  }
  return { view: 'decisions', question: 'trend' };
}

interface CommandLogItem {
  readonly seq: number;
  readonly summary: string;
  readonly pointId?: PointId;
  readonly seriesId?: SeriesId;
}

export function Atlas() {
  const initial = useMemo(parseAtlasHash, []);
  const [view, setView] = useState<AtlasView>(initial.view);
  const [question, setQuestion] = useState<DecisionOption['id']>(initial.question);

  const [theme, setTheme] = useState<string>('light');
  const [density, setDensity] = useState<string>('compact');
  const [rendererMode, setRendererMode] = useState<ChartRendererMode>('canvas');
  const [paneWidth, setPaneWidth] = useState<string>('auto');
  const [vscodeOverride, setVscodeOverride] = useState<boolean>(false);
  const [reducedMotionSim, setReducedMotionSim] = useState<boolean>(false);

  const [zoomRange, setZoomRange] = useState<ChartDomainRange | null>(null);
  const [yZoomRange, setYZoomRange] = useState<ChartDomainRange | null>(null);
  const [scrollOffset, setScrollOffset] = useState<number>(0);
  const [brushRange, setBrushRange] = useState<ChartBrushSelection | null>(null);
  const [hiddenSeriesIds, setHiddenSeriesIds] = useState<readonly SeriesId[]>([]);
  const [selectedPointId, setSelectedPointId] = useState<PointId | null>(0);
  const [selectedSeriesId, setSelectedSeriesId] = useState<SeriesId | null>(0);
  const [hoveredPointId, setHoveredPointId] = useState<PointId | null>(null);

  const [stateDemoMode, setStateDemoMode] = useState<ChartStatus>('error');
  const [benchSummary, setBenchSummary] = useState<string>('');
  const [auxWinStatus, setAuxWinStatus] = useState<string>('Not opened');

  const seqRef = useRef(1);
  const [log, setLog] = useState<readonly CommandLogItem[]>([
    { seq: 0, summary: 'Initialized @gui3/charts@0.1.0-alpha.1 Apache ECharts Atlas' },
  ]);

  useEffect(() => {
    const syncHash = () => {
      const parsed = parseAtlasHash();
      setView(parsed.view);
      setQuestion(parsed.question);
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const navigateView = useCallback((nextView: AtlasView, nextQ?: DecisionOption['id']) => {
    setView(nextView);
    const targetHash = `#${nextQ ?? nextView}`;
    if (nextQ) setQuestion(nextQ);
    try {
      history.replaceState(null, '', targetHash);
    } catch {
      // Safe fallback in sandboxed frames
    }
  }, []);

  const handleChartCommand = useCallback((cmd: ChartCommand) => {
    const pushLog = (summary: string, seriesId?: SeriesId, pointId?: PointId) => {
      const seq = seqRef.current++;
      setLog((prev) => [{ seq, summary, seriesId, pointId }, ...prev.slice(0, 9)]);
    };

    switch (cmd.type) {
      case 'hoverPoint':
        setHoveredPointId(cmd.pointId);
        break;
      case 'clearHover':
        setHoveredPointId(null);
        break;
      case 'focusPoint':
        setSelectedPointId(cmd.pointId);
        setSelectedSeriesId(cmd.seriesId);
        pushLog(
          `focusPoint(${String(cmd.seriesId)}, ID=${String(cmd.pointId)}, y=${formatChartNumber(cmd.y)})`,
          cmd.seriesId,
          cmd.pointId
        );
        break;
      case 'selectPoint':
        setSelectedPointId(cmd.pointId);
        setSelectedSeriesId(cmd.seriesId);
        pushLog(
          `selectPoint(${String(cmd.seriesId)}, ID=${String(cmd.pointId)})`,
          cmd.seriesId,
          cmd.pointId
        );
        break;
      case 'zoomChange':
        setZoomRange(cmd.xRange);
        setYZoomRange(cmd.yRange ?? null);
        pushLog(
          cmd.xRange
            ? `zoomChange(${cmd.cause}: [${cmd.xRange[0].toFixed(1)}, ${cmd.xRange[1].toFixed(1)}])`
            : `zoomChange(${cmd.cause}: reset)`
        );
        break;
      case 'panChange':
        setZoomRange(cmd.xRange);
        if (cmd.yRange !== undefined) setYZoomRange(cmd.yRange);
        setScrollOffset(cmd.scrollOffset);
        pushLog(
          `panChange([${cmd.xRange[0].toFixed(1)}, ${cmd.xRange[1].toFixed(1)}], scroll=${cmd.scrollOffset.toFixed(3)})`
        );
        break;
      case 'brushChange':
        setBrushRange(cmd.selection);
        pushLog(
          cmd.selection
            ? `brushChange([${cmd.selection.xRange[0].toFixed(1)}, ${cmd.selection.xRange[1].toFixed(1)}], ${cmd.selection.pointIds.length} IDs)`
            : 'brushChange(cleared)'
        );
        break;
      case 'toggleSeries':
        setHiddenSeriesIds(cmd.hiddenSeriesIds);
        pushLog(`toggleSeries(${String(cmd.seriesId)} -> ${cmd.visible ? 'visible' : 'hidden'})`, cmd.seriesId);
        break;
      case 'retry':
        setStateDemoMode('ready');
        pushLog('retry() -> recovered chart status to ready');
        break;
    }
  }, []);

  const stateSnapshotRef = useRef({
    theme,
    density,
    renderer: rendererMode,
    view,
    question,
    zoomRange,
    scrollOffset,
    brushRange,
    hiddenSeriesIds,
    selectedPointId,
    selectedSeriesId,
  });
  stateSnapshotRef.current = {
    theme,
    density,
    renderer: rendererMode,
    view,
    question,
    zoomRange,
    scrollOffset,
    brushRange,
    hiddenSeriesIds,
    selectedPointId,
    selectedSeriesId,
  };

  useEffect(() => {
    (window as unknown as Record<string, unknown>).__GUI3_N11_ATLAS__ = {
      getState: () => stateSnapshotRef.current,
      setTheme: (next: string) => flushSync(() => setTheme(next)),
      setDensity: (next: string) => flushSync(() => setDensity(next)),
      setRenderer: (next: ChartRendererMode) => flushSync(() => setRendererMode(next)),
      setVscodeOverride: (next: boolean) => flushSync(() => setVscodeOverride(next)),
      setReducedMotionSim: (next: boolean) => flushSync(() => setReducedMotionSim(next)),
      setView: (v: AtlasView) => flushSync(() => navigateView(v)),
      setZoomRange: (next: ChartDomainRange | null) => flushSync(() => setZoomRange(next)),
      setScrollOffset: (next: number) => flushSync(() => setScrollOffset(next)),
      setBrushRange: (next: ChartBrushSelection | null) => flushSync(() => setBrushRange(next)),
      setHiddenSeriesIds: (next: readonly SeriesId[]) => flushSync(() => setHiddenSeriesIds(next)),
    };
  }, [navigateView]);

  const run50kInPageBenchmark = useCallback(async () => {
    setBenchSummary('Running 60-frame 50k pan + zoom + theme repaint benchmark…');
    const renderDurations: number[] = [];
    for (let f = 0; f < 60; f++) {
      const start = f * 80;
      const t0 = performance.now();
      flushSync(() => {
        setZoomRange([start, start + 3500]);
        setScrollOffset(start / 6500);
      });
      renderDurations.push(performance.now() - t0);
      await new Promise<void>((r) => requestAnimationFrame(() => r()));
    }
    const meanRenderMs = renderDurations.reduce((a, b) => a + b, 0) / renderDurations.length;

    const tTheme0 = performance.now();
    flushSync(() => {
      setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    });
    const repaintMs = performance.now() - tTheme0;

    setBenchSummary(
      `60 frames over 50,000 pts: mean synchronous render ${meanRenderMs.toFixed(2)} ms · Theme repaint: ${repaintMs.toFixed(2)} ms`
    );
  }, []);

  const openAuxiliaryWindowFixture = useCallback(() => {
    const child = window.open('', 'gui3-n11-aux-window', 'width=640,height=440');
    if (!child) {
      setAuxWinStatus('Popup blocked by browser settings');
      return;
    }
    child.document.open();
    child.document.write(
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>GUI3 N11 Auxiliary Window</title></head><body style="margin:0"><div id="aux-root"></div></body></html>'
    );
    child.document.close();

    for (const sheet of Array.from(document.querySelectorAll('style'))) {
      const copy = child.document.createElement('style');
      copy.textContent = sheet.textContent;
      child.document.head.appendChild(copy);
    }

    const mountNode = child.document.getElementById('aux-root');
    if (mountNode) {
      const root = createRoot(mountNode);
      flushSync(() => {
        root.render(
          <div
            className="gui3-root"
            data-gui3-theme={theme}
            data-gui3-density={density}
            style={{ padding: '12px', minHeight: '100vh', boxSizing: 'border-box' }}
          >
            <LineChart
              title="Auxiliary Window Telemetry"
              summary="Hover or focus points: Portal tooltip mounts inside child window.document.body"
              renderer={rendererMode}
              x={SPARSE_X}
              pointIds={SPARSE_IDS}
              series={SPARSE_SERIES}
              xLabel="Window slot"
              yLabel="Margin (ps)"
              yUnit="ps"
              height={240}
            />
          </div>
        );
      });
      (window as unknown as Record<string, unknown>).__GUI3_N11_AUX_WIN__ = child;
      setAuxWinStatus('Mounted live LineChart in child window.document');
    }
  }, [theme, density, rendererMode]);

  const telemetry50k = useMemo(() => getTelemetry50k(), []);

  const activeDecision = useMemo(
    () => DECISION_OPTIONS.find((d) => d.id === question) ?? DECISION_OPTIONS[0],
    [question]
  );

  const activeRegistryCode = useMemo(() => {
    const recipes = (registryJson as unknown as { recipes?: Array<{ id: string; files?: Array<{ content: string }> }> }).recipes ?? [];
    const found = recipes.find((r) => r.id === activeDecision.id);
    return found?.files?.[0]?.content ?? '';
  }, [activeDecision.id]);

  const rootInlineStyle = useMemo<CSSProperties>(() => {
    const vars: Record<string, string> = {};
    if (vscodeOverride) {
      vars['--vscode-focusBorder'] = '#d97706';
      vars['--vscode-textLink-foreground'] = '#0d9488';
      vars['--vscode-editorInfo-foreground'] = '#0284c7';
    }
    if (reducedMotionSim) {
      vars['--gui3-motion-fast'] = '0ms';
      vars['--gui3-motion-enter'] = '0ms';
      vars['--gui3-motion-exit'] = '0ms';
    }
    return vars as CSSProperties;
  }, [vscodeOverride, reducedMotionSim]);

  const frameStyle = useMemo<CSSProperties>(
    () => (paneWidth === 'auto' ? {} : { width: `${paneWidth}px` }),
    [paneWidth]
  );

  const toolbarActions: readonly ToolbarAction[] = useMemo(
    () => [
      { id: 'decisions', label: 'Decision Tree', shortLabel: 'Decisions', icon: 'list-tree' },
      { id: 'scale-50k', label: '50k Telemetry', shortLabel: '50k', icon: 'search', badge: '50k' },
      { id: 'sparse', label: 'Sparse & Missing', shortLabel: 'Sparse', icon: 'filter' },
      { id: 'sparkline-host', label: 'Host Cell & Row 0', shortLabel: 'Sparkline', icon: 'inspect' },
      { id: 'keyboard', label: 'Keyboard Readout', shortLabel: 'Keyboard', icon: 'sort-precedence' },
      { id: 'states', label: 'States & Aux Window', shortLabel: 'States', icon: 'settings' },
    ],
    []
  );

  return (
    <main
      className="gui3-root n11-atlas"
      data-gui3-theme={theme}
      data-gui3-density={density}
      style={rootInlineStyle}
    >
      <header className="n11-mast">
        <div className="n11-brand">
          <Icon name="inspect" size="standard" />
          <span>GUI3 Charts Decision Atlas</span>
          <Badge>@gui3/charts 0.1.0-alpha.1</Badge>
          <Badge>Apache ECharts ({rendererMode.toUpperCase()})</Badge>
        </div>
        <Toolbar
          label="N11 Charts review views"
          actions={toolbarActions}
          onCommand={(cmd) => navigateView(cmd.id as AtlasView)}
        />
      </header>

      <section className="n11-controls-bar" aria-label="Workbench appearance and host simulation">
        <label className="n11-picker">
          <span>Theme</span>
          <Select
            aria-label="Theme"
            value={theme}
            onCommand={(c) => setTheme(c.value)}
          >
            <option value="light">GitHub Light Default</option>
            <option value="dark">One Dark Pro</option>
            <option value="hc-light">High Contrast Light</option>
            <option value="hc-dark">High Contrast Dark</option>
          </Select>
        </label>

        <label className="n11-picker">
          <span>Density</span>
          <Select
            aria-label="Density"
            value={density}
            onCommand={(c) => setDensity(c.value)}
          >
            <option value="compact">Compact (28/32/40)</option>
            <option value="comfortable">Comfortable (32/36/44)</option>
            <option value="touch">Touch (44/44/52)</option>
          </Select>
        </label>

        <label className="n11-picker">
          <span>Renderer</span>
          <Select
            aria-label="Renderer"
            value={rendererMode}
            onCommand={(c) => setRendererMode(c.value as ChartRendererMode)}
          >
            <option value="canvas">Canvas (2D / LTTB)</option>
            <option value="svg">SVG (Vector + Decals)</option>
          </Select>
        </label>

        <label className="n11-picker">
          <span>Container width</span>
          <Select
            aria-label="Container width"
            value={paneWidth}
            onCommand={(c) => setPaneWidth(c.value)}
          >
            <option value="auto">Fluid (100%)</option>
            <option value="735">735 px (Shorten identity)</option>
            <option value="530">530 px (Glyph toolbar)</option>
            <option value="320">320 px (Minimum single-row)</option>
          </Select>
        </label>

        <ToggleButton
          pressed={vscodeOverride}
          onCommand={() => setVscodeOverride((v) => !v)}
        >
          Live --vscode-* override
        </ToggleButton>

        <ToggleButton
          pressed={reducedMotionSim}
          onCommand={() => setReducedMotionSim((v) => !v)}
        >
          Reduced motion (0ms)
        </ToggleButton>
      </section>

      <div className="n11-workspace">
        <div className="n11-main-col">
          {view === 'decisions' && (
            <>
              <section aria-labelledby="decision-heading">
                <h1 id="decision-heading">Start with the reviewer’s analytical question</h1>
                <p className="n11-question-meta">
                  Select an engineering question below to mount the matching <code>@gui3/charts</code> Apache ECharts wrapper,
                  inspect live token/interaction behavior in Canvas or SVG mode, and copy runnable TypeScript code.
                </p>
                <div className="n11-question-grid" role="group" aria-label="Chart decision questions">
                  {DECISION_OPTIONS.map((opt) => {
                    const active = opt.id === question;
                    return (
                      <div
                        key={opt.id}
                        className="n11-question-card"
                        data-selected={active || undefined}
                        data-testid={`decision-card-${opt.id}`}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>{opt.question}</strong>
                          <Badge>{opt.componentName}</Badge>
                        </div>
                        <p className="n11-question-meta">{opt.promptDetail}</p>
                        <p className="n11-question-meta">
                          <strong>Use when:</strong> {opt.whenToUse}
                        </p>
                        <Button
                          variant={active ? 'primary' : 'standard'}
                          aria-label={`Open ${opt.componentName} for ${opt.question}`}
                          onCommand={() => navigateView('decisions', opt.id)}
                        >
                          Open {opt.componentName}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </section>

              <div className="n11-pane-frame" style={frameStyle}>
                {question === 'trend' && (
                  <LineChart
                    title="VRM rail transient trend (LineChart)"
                    summary="Shift+Drag to brush · Wheel or +/- to zoom · Switch theme to verify zoom & brush survival"
                    renderer={rendererMode}
                    x={telemetry50k.x}
                    pointIds={telemetry50k.pointIds}
                    series={telemetry50k.series}
                    xLabel="Time (ms)"
                    xUnit="ms"
                    yLabel="Rail Voltage"
                    yUnit="V"
                    zoomRange={zoomRange}
                    scrollOffset={scrollOffset}
                    brushRange={brushRange}
                    hiddenSeriesIds={hiddenSeriesIds}
                    activePointId={selectedPointId}
                    onCommand={handleChartCommand}
                  />
                )}
                {question === 'comparison' && (
                  <BarChart
                    title="IRQ dispatch latency by register bank (BarChart)"
                    summary="Grouped categorical bars · Bank 2 = 0.00 us (idle) vs Bank 3 = null (offline)"
                    renderer={rendererMode}
                    categories={BAR_CATEGORIES}
                    x={BAR_X}
                    pointIds={BAR_IDS}
                    series={BAR_SERIES}
                    xLabel="Register bank"
                    yLabel="Latency (us)"
                    yUnit="us"
                    hiddenSeriesIds={hiddenSeriesIds}
                    activePointId={selectedPointId}
                    onCommand={handleChartCommand}
                  />
                )}
                {question === 'magnitude' && (
                  <AreaChart
                    title="Stacked DMA ring throughput (AreaChart)"
                    summary="Cumulative bandwidth with ECharts ARIA decals and missing-frame gap at frame 14"
                    renderer={rendererMode}
                    stacked
                    x={AREA_X}
                    pointIds={AREA_IDS}
                    series={AREA_SERIES}
                    xLabel="Capture window (ms)"
                    xUnit="ms"
                    yLabel="Bandwidth (GB/s)"
                    yUnit="GB/s"
                    hiddenSeriesIds={hiddenSeriesIds}
                    activePointId={selectedPointId}
                    onCommand={handleChartCommand}
                  />
                )}
                {question === 'correlation' && (
                  <ScatterChart
                    title="Package power vs junction temperature (ScatterChart)"
                    summary="Distinct geometric markers (circle, triangle, diamond) + 2D rectangular brush"
                    renderer={rendererMode}
                    series={SCATTER_SERIES}
                    xLabel="Package Power (W)"
                    xUnit="W"
                    yLabel="Junction Temp (C)"
                    yUnit="C"
                    zoomRange={zoomRange}
                    yZoomRange={yZoomRange}
                    brushRange={brushRange}
                    hiddenSeriesIds={hiddenSeriesIds}
                    activePointId={selectedPointId}
                    onCommand={handleChartCommand}
                  />
                )}
                {question === 'matrix' && (
                  <Heatmap
                    title="Core C-state residency & stall matrix (Heatmap)"
                    summary="Apache ECharts continuous visualMap + 2D keyboard readout"
                    renderer={rendererMode}
                    rows={HEATMAP_ROWS}
                    columns={HEATMAP_COLS}
                    values={HEATMAP_VALUES}
                    cellIds={HEATMAP_CELL_IDS}
                    xLabel="Power / Stall State"
                    yLabel="Execution Unit"
                    valueUnit="%"
                    activePointId={selectedPointId}
                    onCommand={handleChartCommand}
                  />
                )}
                {question === 'sparkline' && (
                  <HostSparklineCoordinationDemo
                    renderer={rendererMode}
                    selectedSeriesId={selectedSeriesId}
                    selectedPointId={selectedPointId}
                    hoveredPointId={hoveredPointId}
                    onCommand={handleChartCommand}
                  />
                )}
              </div>

              <section className="n11-code-panel" aria-label="Runnable copy-code">
                <div className="n11-code-head">
                  <span>Runnable {activeDecision.componentName} consumer snippet</span>
                  <CopyButton
                    text={activeRegistryCode}
                    aria-label={`Copy ${activeDecision.componentName} runnable code`}
                  >
                    <Icon name="copy" size="compact" /> Copy code
                  </CopyButton>
                </div>
                <pre className="n11-code-pre">
                  <code data-testid="active-recipe-code">{activeRegistryCode}</code>
                </pre>
              </section>
            </>
          )}

          {view === 'scale-50k' && (
            <div className="n11-pane-frame" style={frameStyle}>
              <LineChart
                title="50,000-point VRM & SOC telemetry trace"
                summary="Apache ECharts LTTB downsampling · Missing burst [12400..12418] · Zero calibration [25000]"
                renderer={rendererMode}
                x={telemetry50k.x}
                pointIds={telemetry50k.pointIds}
                series={telemetry50k.series}
                xLabel="Capture time (ms)"
                xUnit="ms"
                yLabel="Rail Voltage (V)"
                yUnit="V"
                height={320}
                zoomRange={zoomRange}
                scrollOffset={scrollOffset}
                brushRange={brushRange}
                hiddenSeriesIds={hiddenSeriesIds}
                activePointId={selectedPointId}
                headerActions={
                  <Button
                    variant="primary"
                    onCommand={() => {
                      void run50kInPageBenchmark();
                    }}
                  >
                    Run 50k benchmark
                  </Button>
                }
                onCommand={handleChartCommand}
              />
              {benchSummary && (
                <p className="n11-mono-num" data-testid="bench-summary">
                  {benchSummary}
                </p>
              )}
            </div>
          )}

          {view === 'sparse' && (
            <div className="n11-pane-frame" style={frameStyle}>
              <LineChart
                title="Sparse & missing telemetry samples (0.00 vs null)"
                summary="Sample #3 = 0.00 ps (plotted on zero baseline) · Samples #5–6, #8, #10 = null (broken line)"
                renderer={rendererMode}
                x={SPARSE_X}
                pointIds={SPARSE_IDS}
                series={SPARSE_SERIES}
                showPoints="always"
                defaultShowTable
                xLabel="Capture slot"
                yLabel="PLL Margin (ps)"
                yUnit="ps"
                onCommand={handleChartCommand}
              />
            </div>
          )}

          {view === 'sparkline-host' && (
            <div className="n11-pane-frame" style={frameStyle}>
              <HostSparklineCoordinationDemo
                renderer={rendererMode}
                selectedSeriesId={selectedSeriesId}
                selectedPointId={selectedPointId}
                hoveredPointId={hoveredPointId}
                onCommand={handleChartCommand}
              />
            </div>
          )}

          {view === 'keyboard' && (
            <div className="n11-pane-frame" style={frameStyle}>
              <div className="n11-kbd-steps" aria-label="Keyboard inspection guide">
                <div>
                  <Kbd>Tab</Kbd> Focus plot region &amp; inspect samples
                </div>
                <div>
                  <Kbd>←</Kbd> <Kbd>→</Kbd> Step sample-by-sample with live readout
                </div>
                <div>
                  <Kbd>↑</Kbd> <Kbd>↓</Kbd> Switch active telemetry series
                </div>
                <div>
                  <Kbd>Enter</Kbd> / <Kbd>Space</Kbd> Select stable PointId (including 0)
                </div>
                <div>
                  <Kbd>+</Kbd> <Kbd>-</Kbd> <Kbd>0</Kbd> Zoom in, zoom out, or reset
                </div>
                <div>
                  <Kbd>B</Kbd> Brush around cursor · <Kbd>T</Kbd> Table · <Kbd>Esc</Kbd> Dismiss
                </div>
              </div>
              <LineChart
                title="Keyboard-only inspection & screen-reader readout fixture"
                summary="Focus the plot area below and navigate strictly by keyboard"
                renderer={rendererMode}
                x={SPARSE_X}
                pointIds={SPARSE_IDS}
                series={SPARSE_SERIES}
                showPoints="always"
                xLabel="Slot"
                yLabel="Margin (ps)"
                yUnit="ps"
                activePointId={selectedPointId}
                activeSeriesId={selectedSeriesId}
                onCommand={handleChartCommand}
              />
            </div>
          )}

          {view === 'states' && (
            <div className="n11-pane-frame" style={frameStyle}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                <Button
                  variant={stateDemoMode === 'loading' ? 'primary' : 'standard'}
                  onCommand={() => setStateDemoMode('loading')}
                >
                  Set Loading
                </Button>
                <Button
                  variant={stateDemoMode === 'empty' ? 'primary' : 'standard'}
                  onCommand={() => setStateDemoMode('empty')}
                >
                  Set Empty
                </Button>
                <Button
                  variant={stateDemoMode === 'error' ? 'primary' : 'standard'}
                  onCommand={() => setStateDemoMode('error')}
                >
                  Set Error
                </Button>
                <Button
                  variant={stateDemoMode === 'ready' ? 'primary' : 'standard'}
                  onCommand={() => setStateDemoMode('ready')}
                >
                  Set Ready
                </Button>
                <Button onCommand={openAuxiliaryWindowFixture}>
                  Open Auxiliary Window Fixture
                </Button>
                <Badge data-testid="aux-window-status">{auxWinStatus}</Badge>
              </div>

              <div className="n11-states-grid">
                <LineChart
                  title="Interactive status lifecycle chart"
                  summary="Click Retry in error mode to transition back to ready"
                  renderer={rendererMode}
                  status={stateDemoMode}
                  loadingMessage="Acquiring JTAG trace buffer…"
                  emptyMessage="Zero samples matched filter bank 0x04."
                  errorMessage="JTAG trace read timed out after 500 ms."
                  x={SPARSE_X}
                  pointIds={SPARSE_IDS}
                  series={SPARSE_SERIES}
                  height={220}
                  onCommand={handleChartCommand}
                />
                <LineChart
                  title="Loading state (Skeleton)"
                  renderer={rendererMode}
                  status="loading"
                  x={[]}
                  series={[]}
                  height={220}
                />
                <LineChart
                  title="Empty state"
                  renderer={rendererMode}
                  status="empty"
                  emptyMessage="No samples recorded in capture window."
                  x={[]}
                  series={[]}
                  height={220}
                />
              </div>
            </div>
          )}
        </div>

        <aside className="n11-inspector" aria-label="Host coordination inspector">
          <h2>Host State Inspector (Zero N10 Imports)</h2>
          <p className="n11-question-meta">
            Persists zoom, brush, scroll offset, and hidden series across live theme &amp; density changes,
            and coordinates host rows by stable <code>SeriesId</code> + <code>PointId</code> (including numeric ID <code>0</code>).
          </p>
          <dl className="n11-kv">
            <dt>Active Theme</dt>
            <dd data-testid="inspector-theme">{theme}</dd>
            <dt>Active Density</dt>
            <dd data-testid="inspector-density">{density}</dd>
            <dt>Active Renderer</dt>
            <dd data-testid="inspector-renderer">{rendererMode}</dd>
            <dt>Selected SeriesId</dt>
            <dd data-testid="inspector-series-id">{selectedSeriesId !== null ? String(selectedSeriesId) : '—'}</dd>
            <dt>Selected PointId</dt>
            <dd data-testid="inspector-point-id">{selectedPointId !== null ? String(selectedPointId) : '—'}</dd>
            <dt>Hovered PointId</dt>
            <dd data-testid="inspector-hover-id">{hoveredPointId !== null ? String(hoveredPointId) : '—'}</dd>
            <dt>Zoom Range</dt>
            <dd data-testid="inspector-zoom">
              {zoomRange ? `[${zoomRange[0].toFixed(1)}, ${zoomRange[1].toFixed(1)}]` : 'Full domain'}
            </dd>
            <dt>Scroll Offset</dt>
            <dd data-testid="inspector-scroll">{scrollOffset.toFixed(3)}</dd>
            <dt>Active Brush</dt>
            <dd data-testid="inspector-brush">
              {brushRange
                ? `[${brushRange.xRange[0].toFixed(1)}, ${brushRange.xRange[1].toFixed(1)}] (${brushRange.pointIds.length} IDs)`
                : 'None'}
            </dd>
            <dt>Hidden Series</dt>
            <dd data-testid="inspector-hidden">
              {hiddenSeriesIds.length > 0 ? hiddenSeriesIds.map(String).join(', ') : 'None'}
            </dd>
          </dl>

          <h2>Recent ChartCommand Events</h2>
          <ol className="n11-log" data-testid="inspector-command-log">
            {log.map((entry) => (
              <li key={entry.seq}>{entry.summary}</li>
            ))}
          </ol>
        </aside>
      </div>
    </main>
  );
}

function HostSparklineCoordinationDemo({
  renderer,
  selectedSeriesId,
  selectedPointId,
  hoveredPointId,
  onCommand,
}: {
  readonly renderer: ChartRendererMode;
  readonly selectedSeriesId: SeriesId | null;
  readonly selectedPointId: PointId | null;
  readonly hoveredPointId: PointId | null;
  readonly onCommand: (cmd: ChartCommand) => void;
}) {
  const activeId = hoveredPointId !== null ? hoveredPointId : selectedPointId;
  const [modalSeriesId, setModalSeriesId] = useState<SeriesId | null>(null);
  const triggerRefs = useRef<Map<SeriesId, HTMLElement | null>>(new Map());
  const activeTriggerRef = useRef<HTMLElement | null>(null);
  const dialogFocusRef = useRef<HTMLDivElement | null>(null);

  const modalRow = useMemo(
    () => HOST_RAIL_ROWS.find((r) => r.seriesId === modalSeriesId) ?? null,
    [modalSeriesId]
  );

  const handleCloseModal = useCallback(() => {
    const returnEl = activeTriggerRef.current;
    setModalSeriesId(null);
    if (returnEl) {
      requestAnimationFrame(() => {
        returnEl.focus({ preventScroll: true });
      });
    }
  }, []);

  const linkedLineSeries = useMemo(
    () =>
      HOST_RAIL_ROWS.map((row) => ({
        id: row.seriesId,
        label: row.rail,
        values: row.rippleMv,
        unit: 'mV',
        colorToken: row.colorToken,
        pattern: row.pattern,
      })),
    []
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <section aria-label="Compact host table with inline Sparklines">
        <table className="n11-host-table" data-testid="compact-host-table">
          <thead>
            <tr>
              <th scope="col">Row / Series ID</th>
              <th scope="col">Rail</th>
              <th scope="col">Subsystem</th>
              <th scope="col">Inline Ripple Trend (Sparkline)</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {HOST_RAIL_ROWS.map((row) => {
              const isRowSelected = selectedSeriesId === row.seriesId;
              return (
                <tr
                  key={String(row.seriesId)}
                  data-selected={isRowSelected || undefined}
                  data-testid={`host-row-${String(row.seriesId)}`}
                >
                  <td className="n11-mono-num">{String(row.seriesId)}</td>
                  <td className="n11-mono-num">{row.rail}</td>
                  <td>{row.subsystem}</td>
                  <td>
                    <Sparkline
                      label={`${row.rail} ripple`}
                      seriesId={row.seriesId}
                      values={row.rippleMv}
                      x={HOST_SPARKLINE_X}
                      pointIds={row.pointIds}
                      unit="mV"
                      renderer={renderer}
                      colorToken={row.colorToken}
                      pattern={row.pattern}
                      activePointId={activeId}
                      onCommand={onCommand}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <Button
                        onCommand={() =>
                          onCommand({
                            type: 'selectPoint',
                            seriesId: row.seriesId,
                            pointId: activeId ?? 0,
                            index: 0,
                            x: 0,
                            y: row.rippleMv[0] ?? null,
                          })
                        }
                      >
                        Select
                      </Button>
                      <span
                        data-testid={`detail-trigger-wrap-${String(row.seriesId)}`}
                        ref={(el) => {
                          triggerRefs.current.set(
                            row.seriesId,
                            (el?.querySelector('button') as HTMLElement | null) ?? el
                          );
                        }}
                      >
                        <Button
                          aria-label={`Open chart detail for row ${String(row.seriesId)}`}
                          onCommand={() => {
                            activeTriggerRef.current = triggerRefs.current.get(row.seriesId) ?? null;
                            onCommand({
                              type: 'selectPoint',
                              seriesId: row.seriesId,
                              pointId: 0,
                              index: 0,
                              x: 0,
                              y: row.rippleMv[0] ?? null,
                            });
                            setModalSeriesId(row.seriesId);
                          }}
                        >
                          Chart detail
                        </Button>
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <LineChart
        title="Coordinated multi-rail detail chart (linked by stable SeriesId & PointId)"
        summary="Hovering or keyboard-stepping any compact Sparkline cell highlights the matching sample here"
        renderer={renderer}
        x={HOST_SPARKLINE_X}
        pointIds={HOST_SPARKLINE_POINT_IDS}
        series={linkedLineSeries}
        showPoints="always"
        xLabel="Window offset (us)"
        xUnit="us"
        yLabel="Peak-to-peak ripple (mV)"
        yUnit="mV"
        height={230}
        activePointId={activeId}
        activeSeriesId={selectedSeriesId}
        onCommand={onCommand}
      />

      <Modal
        open={modalRow !== null}
        title={modalRow ? `Row ${String(modalRow.seriesId)} · ${modalRow.rail} Chart Detail` : 'Chart Detail'}
        triggerRef={activeTriggerRef}
        initialFocusRef={dialogFocusRef}
        returnFocusRef={activeTriggerRef}
        onClose={handleCloseModal}
      >
        {modalRow && (
          <div ref={dialogFocusRef} tabIndex={-1} style={{ outline: 'none' }}>
            <LineChart
              title={`${modalRow.rail} Sample Capture`}
              summary="Press Escape to close this detail modal and return focus to the invoking row trigger"
              renderer={renderer}
              x={HOST_SPARKLINE_X}
              pointIds={modalRow.pointIds}
              series={[
                {
                  id: modalRow.seriesId,
                  label: modalRow.rail,
                  values: modalRow.rippleMv,
                  unit: 'mV',
                  colorToken: modalRow.colorToken,
                  pattern: modalRow.pattern,
                },
              ]}
              showPoints="always"
              height={220}
              onCommand={onCommand}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
