import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { ChartThemeRamp, EChartsInstanceLike, HeatmapProps, PointId } from './types.js';
import { ChartChrome, type FallbackTableRow } from './ChartChrome.js';
import { ChartTooltip, type ChartTooltipRow } from './ChartTooltip.js';
import { resolveEChartsRuntime, useChartsEngine } from './echarts-runtime.js';
import { buildHeatmapEChartsOption } from './echarts-options.js';
import { isValidSample } from './lttb.js';
import { formatChartNumber } from './series-cues.js';
import { observeChartTheme, readChartThemeRamp } from './theme-bridge.js';

export function Heatmap(props: HeatmapProps) {
  const {
    title,
    summary,
    status: explicitStatus,
    renderer = 'canvas',
    engine: explicitEngine,
    errorMessage,
    emptyMessage,
    loadingMessage,
    rows,
    columns,
    values,
    cellIds,
    valueUnit,
    min: explicitMin,
    max: explicitMax,
    enableCrosshair = true,
    showToolbar = true,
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
  const [cursor, setCursor] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [hover, setHover] = useState<{ open: boolean; clientX: number; clientY: number; r: number; c: number }>({
    open: false,
    clientX: 0,
    clientY: 0,
    r: 0,
    c: 0,
  });
  const [liveText, setLiveText] = useState<string>('');

  const totalCells = rows.length * columns.length;
  const effectiveStatus = explicitStatus ?? (totalCells === 0 ? 'empty' : 'ready');

  const [vMin, vMax] = useMemo<[number, number]>(() => {
    let lo = explicitMin ?? Infinity;
    let hi = explicitMax ?? -Infinity;
    if (explicitMin === undefined || explicitMax === undefined) {
      for (const row of values) {
        for (const v of row ?? []) {
          if (isValidSample(v)) {
            if (explicitMin === undefined && v < lo) lo = v;
            if (explicitMax === undefined && v > hi) hi = v;
          }
        }
      }
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 100];
    return hi > lo ? [lo, hi] : [lo, lo + 1];
  }, [explicitMax, explicitMin, values]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    setRamp(readChartThemeRamp(el));
    return observeChartTheme(el, setRamp);
  }, []);

  const option = useMemo(
    () => buildHeatmapEChartsOption(props, ramp, vMin, vMax),
    [props, ramp, vMin, vMax]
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
      const val = params.value as [number, number, number | null] | undefined;
      if (!Array.isArray(val)) return;
      const c = val[0];
      const r = val[1];
      const rect = host.getBoundingClientRect();
      const evObj = params.event as { offsetX?: number; offsetY?: number } | undefined;
      setHover({
        open: true,
        clientX: rect.left + (evObj?.offsetX ?? rect.width / 2),
        clientY: rect.top + (evObj?.offsetY ?? rect.height / 2),
        r,
        c,
      });
      const cid: PointId = cellIds?.[r]?.[c] ?? `${r}:${c}`;
      onCommand?.({
        type: 'hoverPoint',
        seriesId: 'heatmap-0',
        pointId: cid,
        index: r * columns.length + c,
        x: c,
        y: val[2],
        label: `${rows[r]} × ${columns[c]}`,
      });
    });

    inst.on('globalout', () => {
      setHover((prev) => (prev.open ? { ...prev, open: false } : prev));
      onCommand?.({ type: 'clearHover' });
    });

    inst.on('click', (params) => {
      const val = params.value as [number, number, number | null] | undefined;
      if (!Array.isArray(val)) return;
      const c = val[0];
      const r = val[1];
      setCursor({ r, c });
      const cid: PointId = cellIds?.[r]?.[c] ?? `${r}:${c}`;
      onCommand?.({
        type: 'selectPoint',
        seriesId: 'heatmap-0',
        pointId: cid,
        index: r * columns.length + c,
        x: c,
        y: val[2],
      });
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

  const handleKeyDown = useCallback(
    (ev: KeyboardEvent<HTMLDivElement>) => {
      if (rows.length === 0 || columns.length === 0) return;
      let { r, c } = cursor;
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        c = Math.min(columns.length - 1, c + 1);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        c = Math.max(0, c - 1);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        r = Math.min(rows.length - 1, r + 1);
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        r = Math.max(0, r - 1);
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
      setCursor({ r, c });
      const raw = values[r]?.[c];
      const yVal = isValidSample(raw) ? raw : null;
      const cid: PointId = cellIds?.[r]?.[c] ?? `${r}:${c}`;
      setLiveText(`${rows[r]} ${columns[c]}, cell ${String(cid)}, ${formatChartNumber(yVal, valueUnit)}`);
      onCommand?.({
        type: 'focusPoint',
        seriesId: 'heatmap-0',
        pointId: cid,
        index: r * columns.length + c,
        x: c,
        y: yVal,
        label: `${rows[r]} × ${columns[c]}`,
      });
    },
    [cellIds, columns, cursor, onCommand, rows, valueUnit, values]
  );

  const tooltipRows = useMemo<readonly ChartTooltipRow[]>(() => {
    if (!hover.open || !enableCrosshair) return [];
    const raw = values[hover.r]?.[hover.c];
    return [
      {
        seriesId: 'heatmap-0',
        label: `${rows[hover.r] ?? ''} × ${columns[hover.c] ?? ''}`,
        value: isValidSample(raw) ? raw : null,
        unit: valueUnit,
        color: ramp.infoFg,
        pattern: 'solid',
        marker: 'square',
        active: true,
      },
    ];
  }, [columns, enableCrosshair, hover, ramp.infoFg, rows, valueUnit, values]);

  const tableRows = useMemo<readonly FallbackTableRow[]>(() => {
    if (!showTable && !defaultShowTable) return [];
    return rows.map((rName, rIdx) => ({
      pointId: cellIds?.[rIdx]?.[0] ?? `row-${rIdx}`,
      xLabel: rName,
      cells: columns.map((colName, cIdx) => {
        const raw = values[rIdx]?.[cIdx];
        return {
          seriesId: colName,
          value: isValidSample(raw) ? raw : null,
          unit: valueUnit,
        };
      }),
    }));
  }, [cellIds, columns, defaultShowTable, rows, showTable, valueUnit, values]);

  const hoveredCellId: PointId | undefined = hover.open
    ? (cellIds?.[hover.r]?.[hover.c] ?? `${hover.r}:${hover.c}`)
    : undefined;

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
      showLegend={false}
      enableZoom={false}
      showTable={showTable}
      onToggleTable={() => setShowTable((v) => !v)}
      onRetry={() => onCommand?.({ type: 'retry' })}
      metaText={`${rows.length}×${columns.length} matrix`}
      liveAnnouncement={liveText}
      footerLeft={`Range: ${formatChartNumber(vMin, valueUnit)} – ${formatChartNumber(vMax, valueUnit)}`}
      footerRight="2D arrow keys inspect cells · T toggles matrix table"
      headerActions={headerActions}
      tableColumns={columns.map((c) => ({ id: c, label: c }))}
      tableRows={tableRows}
      totalRowCount={rows.length}
      className={className}
      style={style}
    >
      <div
        ref={stageRef}
        className="gui3-chart-stage"
        tabIndex={0}
        role="group"
        aria-roledescription="interactive heatmap"
        aria-label={`${title} matrix area`}
        onKeyDown={handleKeyDown}
        style={{ height: `${height}px` }}
      >
        <div ref={mountRef} className="gui3-chart-echarts-mount" />
      </div>

      <ChartTooltip
        open={hover.open && tooltipRows.length > 0}
        trigger={stageRef.current}
        anchorX={hover.clientX}
        anchorY={hover.clientY}
        heading={hover.open ? `${rows[hover.r] ?? ''} · ${columns[hover.c] ?? ''}` : ''}
        pointId={hoveredCellId}
        rows={tooltipRows}
        tokensHref={tokensHref}
      />
    </ChartChrome>
  );
}
