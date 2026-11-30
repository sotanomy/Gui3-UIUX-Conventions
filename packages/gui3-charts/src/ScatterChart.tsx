import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type {
  ChartBrushSelection,
  ChartDomainRange,
  ChartThemeRamp,
  EChartsInstanceLike,
  PointId,
  ScatterChartProps,
  SeriesId,
} from './types.js';
import { ChartChrome, type FallbackTableRow, type LegendItemDescriptor } from './ChartChrome.js';
import { ChartTooltip, type ChartTooltipRow } from './ChartTooltip.js';
import { resolveEChartsRuntime, useChartsEngine } from './echarts-runtime.js';
import { buildScatterEChartsOption } from './echarts-options.js';
import { isValidSample } from './lttb.js';
import { formatChartNumber, resolveSeriesVisual } from './series-cues.js';
import { observeChartTheme, readChartThemeRamp } from './theme-bridge.js';

export function ScatterChart(props: ScatterChartProps) {
  const {
    title,
    summary,
    status: explicitStatus,
    renderer = 'canvas',
    engine: explicitEngine,
    errorMessage,
    emptyMessage,
    loadingMessage,
    series,
    xUnit,
    yUnit,
    zoomRange: controlledZoom,
    yZoomRange: controlledYZoom,
    brushRange: controlledBrush,
    hiddenSeriesIds: controlledHidden,
    enablePan = true,
    enableZoom = true,
    enableBrush = true,
    enableCrosshair = true,
    showToolbar = true,
    showLegend = true,
    defaultShowTable = false,
    height = 280,
    tokensHref,
    headerActions,
    className,
    style,
    onCommand,
  } = props;

  const contextEngine = useChartsEngine(explicitEngine);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const instRef = useRef<EChartsInstanceLike | null>(null);

  const [ramp, setRamp] = useState<ChartThemeRamp>(() => readChartThemeRamp(null));
  const [showTable, setShowTable] = useState<boolean>(defaultShowTable);
  const [uncontrolledHidden, setUncontrolledHidden] = useState<readonly SeriesId[]>([]);
  const [uncontrolledZoom, setUncontrolledZoom] = useState<ChartDomainRange | null>(null);
  const [uncontrolledBrush, setUncontrolledBrush] = useState<ChartBrushSelection | null>(null);
  const [focusCursor, setFocusCursor] = useState<{ sIdx: number; pIdx: number }>({ sIdx: 0, pIdx: 0 });
  const [hover, setHover] = useState<{
    open: boolean;
    clientX: number;
    clientY: number;
    sIdx: number;
    pIdx: number;
  }>({ open: false, clientX: 0, clientY: 0, sIdx: 0, pIdx: 0 });
  const [liveText, setLiveText] = useState<string>('');

  const hiddenIds = controlledHidden ?? uncontrolledHidden;
  const hiddenSet = useMemo(() => new Set<SeriesId>(hiddenIds), [hiddenIds]);
  const activeZoom = controlledZoom !== undefined ? controlledZoom : uncontrolledZoom;
  const activeBrush = controlledBrush !== undefined ? controlledBrush : uncontrolledBrush;

  const totalPoints = useMemo(
    () => series.reduce((acc, s) => acc + s.points.length, 0),
    [series]
  );
  const effectiveStatus =
    explicitStatus ?? (totalPoints === 0 || series.length === 0 ? 'empty' : 'ready');

  const fullXDomain = useMemo<ChartDomainRange>(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const s of series) {
      for (const p of s.points) {
        if (p.x < lo) lo = p.x;
        if (p.x > hi) hi = p.x;
      }
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 1];
    return hi > lo ? [lo, hi] : [lo - 1, hi + 1];
  }, [series]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    setRamp(readChartThemeRamp(el));
    return observeChartTheme(el, setRamp);
  }, []);

  const option = useMemo(
    () => buildScatterEChartsOption(props, ramp, hiddenSet, activeZoom, controlledYZoom),
    [props, ramp, hiddenSet, activeZoom, controlledYZoom]
  );

  useEffect(() => {
    if (effectiveStatus !== 'ready') {
      if (instRef.current && !instRef.current.isDisposed()) instRef.current.dispose();
      instRef.current = null;
      return;
    }
    const host = mountRef.current;
    if (!host) return;
    const runtime = resolveEChartsRuntime(explicitEngine, contextEngine, host);
    const win = host.ownerDocument.defaultView;
    const inst = runtime.init(host, null, { renderer, devicePixelRatio: win?.devicePixelRatio || 1 });
    instRef.current = inst;

    inst.on('mouseover', (params) => {
      const sIdx = typeof params.seriesIndex === 'number' ? params.seriesIndex : 0;
      const pIdx = typeof params.dataIndex === 'number' ? params.dataIndex : 0;
      const pt = series[sIdx]?.points[pIdx];
      if (!pt) return;
      const rect = host.getBoundingClientRect();
      const evObj = params.event as { offsetX?: number; offsetY?: number } | undefined;
      setHover({
        open: true,
        clientX: rect.left + (evObj?.offsetX ?? rect.width / 2),
        clientY: rect.top + (evObj?.offsetY ?? rect.height / 2),
        sIdx,
        pIdx,
      });
      onCommand?.({
        type: 'hoverPoint',
        seriesId: series[sIdx].id,
        pointId: pt.id,
        index: pIdx,
        x: pt.x,
        y: isValidSample(pt.y) ? pt.y : null,
        label: pt.label,
      });
    });

    inst.on('globalout', () => {
      setHover((prev) => (prev.open ? { ...prev, open: false } : prev));
      onCommand?.({ type: 'clearHover' });
    });

    inst.on('click', (params) => {
      const sIdx = typeof params.seriesIndex === 'number' ? params.seriesIndex : 0;
      const pIdx = typeof params.dataIndex === 'number' ? params.dataIndex : 0;
      const pt = series[sIdx]?.points[pIdx];
      if (!pt) return;
      setFocusCursor({ sIdx, pIdx });
      onCommand?.({
        type: 'selectPoint',
        seriesId: series[sIdx].id,
        pointId: pt.id,
        index: pIdx,
        x: pt.x,
        y: isValidSample(pt.y) ? pt.y : null,
      });
    });

    inst.on('brushSelected', (params) => {
      const batch = Array.isArray(params.batch) ? params.batch : [];
      const area = (batch[0] as { areas?: Array<{ coordRange?: [[number, number], [number, number]] | [number, number] }> } | undefined)?.areas?.[0];
      if (!area?.coordRange) return;
      const xr = Array.isArray(area.coordRange[0]) ? area.coordRange[0] : (area.coordRange as [number, number]);
      const yr = Array.isArray(area.coordRange[0]) ? (area.coordRange[1] as [number, number]) : null;
      const xLo = Math.min(xr[0], xr[1]);
      const xHi = Math.max(xr[0], xr[1]);
      const yLo = yr ? Math.min(yr[0], yr[1]) : -Infinity;
      const yHi = yr ? Math.max(yr[0], yr[1]) : Infinity;
      const ids: PointId[] = [];
      for (const s of series) {
        if (hiddenSet.has(s.id)) continue;
        for (const p of s.points) {
          if (p.x >= xLo && p.x <= xHi && isValidSample(p.y) && p.y >= yLo && p.y <= yHi) {
            ids.push(p.id);
          }
        }
      }
      const sel: ChartBrushSelection = {
        xRange: [xLo, xHi],
        yRange: yr ? [yLo, yHi] : null,
        pointIds: ids,
      };
      if (controlledBrush === undefined) setUncontrolledBrush(sel);
      onCommand?.({ type: 'brushChange', selection: sel });
    });

    const ro =
      win && typeof win.ResizeObserver !== 'undefined'
        ? new win.ResizeObserver(() => {
            if (!inst.isDisposed()) inst.resize();
          })
        : null;
    ro?.observe(host);

    return () => {
      ro?.disconnect();
      if (!inst.isDisposed()) inst.dispose();
      instRef.current = null;
    };
  }, [effectiveStatus, renderer, explicitEngine, contextEngine]);

  useEffect(() => {
    const inst = instRef.current;
    if (!inst || inst.isDisposed() || effectiveStatus !== 'ready') return;
    inst.setOption(option, { notMerge: false, lazyUpdate: false });
  }, [option, effectiveStatus]);

  const handleToggleSeries = useCallback(
    (seriesId: SeriesId) => {
      const next = new Set(hiddenSet);
      const vis = next.has(seriesId);
      if (vis) next.delete(seriesId);
      else next.add(seriesId);
      const arr = Array.from(next);
      if (controlledHidden === undefined) setUncontrolledHidden(arr);
      onCommand?.({ type: 'toggleSeries', seriesId, visible: vis, hiddenSeriesIds: arr });
    },
    [controlledHidden, hiddenSet, onCommand]
  );

  const handleKeyDown = useCallback(
    (ev: KeyboardEvent<HTMLDivElement>) => {
      const visIdx = series.map((s, i) => (!hiddenSet.has(s.id) ? i : -1)).filter((i) => i >= 0);
      if (visIdx.length === 0) return;
      let { sIdx, pIdx } = focusCursor;
      if (!visIdx.includes(sIdx)) sIdx = visIdx[0];
      const pts = series[sIdx]?.points ?? [];
      if (pts.length === 0) return;

      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        pIdx = (pIdx + (ev.key === 'ArrowRight' ? 1 : -1) + pts.length) % pts.length;
      } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        const pos = visIdx.indexOf(sIdx);
        sIdx = visIdx[(pos + (ev.key === 'ArrowDown' ? 1 : -1) + visIdx.length) % visIdx.length];
        pIdx = Math.min(pIdx, Math.max(0, (series[sIdx]?.points.length ?? 1) - 1));
      } else if (ev.key === 't' || ev.key === 'T') {
        ev.preventDefault();
        setShowTable((v) => !v);
        return;
      } else if (ev.key === 'Escape') {
        setHover((prev) => ({ ...prev, open: false }));
        return;
      } else {
        return;
      }

      setFocusCursor({ sIdx, pIdx });
      const pt = series[sIdx]?.points[pIdx];
      if (!pt) return;
      const yVal = isValidSample(pt.y) ? pt.y : null;
      setLiveText(
        `${series[sIdx].label}, point ${String(pt.id)}, x ${formatChartNumber(pt.x, xUnit)}, y ${formatChartNumber(yVal, series[sIdx].unit ?? yUnit)}`
      );
      onCommand?.({
        type: 'focusPoint',
        seriesId: series[sIdx].id,
        pointId: pt.id,
        index: pIdx,
        x: pt.x,
        y: yVal,
        label: pt.label,
      });
    },
    [focusCursor, hiddenSet, onCommand, series, xUnit, yUnit]
  );

  const legendItems = useMemo<readonly LegendItemDescriptor[]>(
    () =>
      series.map((s, idx) => {
        const vis = resolveSeriesVisual(ramp, idx, s.colorToken, 'solid', s.marker);
        return {
          id: s.id,
          label: s.label,
          visible: !hiddenSet.has(s.id),
          color: vis.color,
          pattern: vis.pattern,
          marker: vis.marker,
        };
      }),
    [ramp, series, hiddenSet]
  );

  const tooltipRows = useMemo<readonly ChartTooltipRow[]>(() => {
    if (!hover.open) return [];
    const s = series[hover.sIdx];
    const pt = s?.points[hover.pIdx];
    if (!s || !pt) return [];
    const vis = resolveSeriesVisual(ramp, hover.sIdx, s.colorToken, 'solid', s.marker);
    return [
      {
        seriesId: s.id,
        label: s.label,
        value: isValidSample(pt.y) ? pt.y : null,
        unit: s.unit ?? yUnit,
        color: vis.color,
        pattern: vis.pattern,
        marker: vis.marker,
        active: true,
      },
    ];
  }, [hover, ramp, series, yUnit]);

  const tableRows = useMemo<readonly FallbackTableRow[]>(() => {
    if (!showTable) return [];
    const out: FallbackTableRow[] = [];
    for (const s of series) {
      for (const pt of s.points.slice(0, 32)) {
        out.push({
          pointId: pt.id,
          xLabel: formatChartNumber(pt.x, xUnit),
          cells: series.map((col) => ({
            seriesId: col.id,
            value: col.id === s.id && isValidSample(pt.y) ? pt.y : null,
            unit: col.unit ?? yUnit,
          })),
        });
      }
    }
    return out.slice(0, 64);
  }, [series, showTable, xUnit, yUnit]);

  const hoveredPt = hover.open ? series[hover.sIdx]?.points[hover.pIdx] : undefined;

  return (
    <ChartChrome
      rootRef={(node) => {
        cardRef.current = node;
      }}
      title={title}
      summary={summary}
      badgeText={`ECharts · ${renderer.toUpperCase()}`}
      renderer={renderer}
      status={effectiveStatus}
      loadingMessage={loadingMessage}
      emptyMessage={emptyMessage}
      errorMessage={errorMessage}
      showToolbar={showToolbar}
      showLegend={showLegend}
      enableZoom={enableZoom}
      isZoomed={Boolean(activeZoom)}
      hasBrush={Boolean(activeBrush)}
      showTable={showTable}
      onToggleTable={() => setShowTable((v) => !v)}
      onZoomIn={
        enableZoom
          ? () => {
              const cur = activeZoom ?? fullXDomain;
              const mid = (cur[0] + cur[1]) / 2;
              const span = (cur[1] - cur[0]) * 0.35;
              const next: ChartDomainRange = [mid - span, mid + span];
              if (controlledZoom === undefined) setUncontrolledZoom(next);
              onCommand?.({ type: 'zoomChange', xRange: next, cause: 'toolbar' });
            }
          : undefined
      }
      onZoomOut={
        enableZoom
          ? () => {
              if (controlledZoom === undefined) setUncontrolledZoom(null);
              onCommand?.({ type: 'zoomChange', xRange: null, cause: 'reset' });
            }
          : undefined
      }
      onResetZoom={
        enableZoom
          ? () => {
              if (controlledZoom === undefined) setUncontrolledZoom(null);
              onCommand?.({ type: 'zoomChange', xRange: null, cause: 'reset' });
            }
          : undefined
      }
      onClearBrush={
        enableBrush
          ? () => {
              if (controlledBrush === undefined) setUncontrolledBrush(null);
              instRef.current?.dispatchAction({ type: 'brush', areas: [] });
              onCommand?.({ type: 'brushChange', selection: null });
            }
          : undefined
      }
      onRetry={() => onCommand?.({ type: 'retry' })}
      legendItems={legendItems}
      onToggleSeries={handleToggleSeries}
      metaText={`${totalPoints.toLocaleString('en-US')} pts`}
      liveAnnouncement={liveText}
      footerLeft="Arrow keys step points & clusters · Shift+drag rectangular brush"
      footerRight={`${renderer.toUpperCase()} renderer`}
      headerActions={headerActions}
      tableColumns={series.map((s) => ({ id: s.id, label: s.label }))}
      tableRows={tableRows}
      totalRowCount={totalPoints}
      className={className}
      style={style}
    >
      <div
        ref={stageRef}
        className="gui3-chart-stage"
        tabIndex={0}
        role="group"
        aria-roledescription="interactive scatter chart"
        aria-label={`${title} plot area`}
        onKeyDown={handleKeyDown}
        style={{ height: `${height}px` }}
      >
        <div ref={mountRef} className="gui3-chart-echarts-mount" />
      </div>

      <ChartTooltip
        open={hover.open && Boolean(hoveredPt)}
        trigger={stageRef.current}
        anchorX={hover.clientX}
        anchorY={hover.clientY}
        heading={hoveredPt ? `x = ${formatChartNumber(hoveredPt.x, xUnit)}` : ''}
        pointId={hoveredPt?.id}
        rows={tooltipRows}
        tokensHref={tokensHref}
      />
    </ChartChrome>
  );
}
