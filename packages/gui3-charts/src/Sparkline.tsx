import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { ChartThemeRamp, EChartsInstanceLike, SparklineProps } from './types.js';
import { ChartTooltip } from './ChartTooltip.js';
import { resolveEChartsRuntime, useChartsEngine } from './echarts-runtime.js';
import { buildSparklineEChartsOption } from './echarts-options.js';
import { isValidSample, resolvePointId } from './lttb.js';
import { formatChartNumber, resolveSeriesVisual } from './series-cues.js';
import { observeChartTheme, readChartThemeRamp } from './theme-bridge.js';

export function Sparkline(props: SparklineProps) {
  const {
    label,
    seriesId = 'sparkline-0',
    values,
    x,
    pointIds,
    unit,
    colorToken,
    pattern = 'solid',
    renderer = 'canvas',
    engine: explicitEngine,
    width = 96,
    height = 20,
    interactive = true,
    tokensHref,
    className,
    style,
    onCommand,
  } = props;

  const contextEngine = useChartsEngine(explicitEngine);
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const mountRef = useRef<HTMLSpanElement | null>(null);
  const instRef = useRef<EChartsInstanceLike | null>(null);

  const [ramp, setRamp] = useState<ChartThemeRamp>(() => readChartThemeRamp(null));
  const [cursorIdx, setCursorIdx] = useState<number>(Math.max(0, values.length - 1));
  const [hover, setHover] = useState<{ open: boolean; clientX: number; clientY: number; idx: number }>({
    open: false,
    clientX: 0,
    clientY: 0,
    idx: 0,
  });
  const [liveText, setLiveText] = useState<string>('');

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    setRamp(readChartThemeRamp(el));
    return observeChartTheme(el, setRamp);
  }, []);

  const option = useMemo(() => buildSparklineEChartsOption(props, ramp), [props, ramp]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host || values.length === 0) return;
    const runtime = resolveEChartsRuntime(explicitEngine, contextEngine, host);
    const win = host.ownerDocument.defaultView;
    const inst = runtime.init(host as unknown as HTMLElement, null, {
      renderer,
      width,
      height,
      devicePixelRatio: win?.devicePixelRatio || 1,
    });
    instRef.current = inst;
    inst.setOption(option, { notMerge: true });

    return () => {
      if (!inst.isDisposed()) inst.dispose();
      instRef.current = null;
    };
  }, [renderer, width, height, explicitEngine, contextEngine, values.length === 0]);

  useEffect(() => {
    const inst = instRef.current;
    if (!inst || inst.isDisposed()) return;
    inst.setOption(option, { notMerge: false, lazyUpdate: false });
  }, [option]);

  const handleKeyDown = useCallback(
    (ev: KeyboardEvent<HTMLSpanElement>) => {
      if (!interactive || values.length === 0) return;
      let next = cursorIdx;
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        next = Math.min(values.length - 1, cursorIdx + 1);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        next = Math.max(0, cursorIdx - 1);
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        const raw = values[cursorIdx];
        onCommand?.({
          type: 'selectPoint',
          seriesId,
          pointId: resolvePointId(pointIds, cursorIdx),
          index: cursorIdx,
          x: x ? x[cursorIdx] : cursorIdx,
          y: isValidSample(raw) ? raw : null,
        });
        return;
      } else if (ev.key === 'Escape') {
        setHover((prev) => ({ ...prev, open: false }));
        return;
      } else {
        return;
      }
      setCursorIdx(next);
      const raw = values[next];
      const yVal = isValidSample(raw) ? raw : null;
      const pid = resolvePointId(pointIds, next);
      setLiveText(`${label}, sample ${String(pid)}, ${formatChartNumber(yVal, unit)}`);
      const rect = wrapRef.current?.getBoundingClientRect();
      if (rect) {
        setHover({
          open: true,
          clientX: rect.left + ((next + 0.5) / Math.max(1, values.length)) * rect.width,
          clientY: rect.top,
          idx: next,
        });
      }
      onCommand?.({
        type: 'focusPoint',
        seriesId,
        pointId: pid,
        index: next,
        x: x ? x[next] : next,
        y: yVal,
      });
    },
    [cursorIdx, interactive, label, onCommand, pointIds, seriesId, unit, values, x]
  );

  const vis = useMemo(
    () => resolveSeriesVisual(ramp, 0, colorToken, pattern, 'circle'),
    [colorToken, pattern, ramp]
  );

  const latestRaw = values.length > 0 ? values[values.length - 1] : null;
  const latestSummary = formatChartNumber(isValidSample(latestRaw) ? latestRaw : null, unit);
  const composedClass = className ? `gui3-sparkline ${className}` : 'gui3-sparkline';

  const hoverRaw = hover.open ? values[hover.idx] : null;

  return (
    <span
      ref={wrapRef}
      className={composedClass}
      style={style}
      tabIndex={interactive ? 0 : undefined}
      role="img"
      aria-label={`${label}: latest ${latestSummary}`}
      onKeyDown={interactive ? handleKeyDown : undefined}
      onPointerMove={
        interactive
          ? (ev) => {
              if (values.length === 0) return;
              const rect = ev.currentTarget.getBoundingClientRect();
              const frac = Math.max(0, Math.min(0.9999, (ev.clientX - rect.left) / Math.max(1, width)));
              const idx = Math.floor(frac * values.length);
              setHover({ open: true, clientX: ev.clientX, clientY: ev.clientY, idx });
              const raw = values[idx];
              onCommand?.({
                type: 'hoverPoint',
                seriesId,
                pointId: resolvePointId(pointIds, idx),
                index: idx,
                x: x ? x[idx] : idx,
                y: isValidSample(raw) ? raw : null,
              });
            }
          : undefined
      }
      onPointerLeave={() => {
        if (hover.open) {
          setHover((prev) => ({ ...prev, open: false }));
          onCommand?.({ type: 'clearHover' });
        }
      }}
      onBlur={() => setHover((prev) => (prev.open ? { ...prev, open: false } : prev))}
    >
      <span
        ref={mountRef}
        className="gui3-sparkline-canvas"
        style={{ width: `${width}px`, height: `${height}px`, display: 'inline-block' }}
      />
      <span className="gui3-chart-sr-only" role="status" aria-live="polite">
        {liveText}
      </span>
      <ChartTooltip
        open={hover.open && values.length > 0}
        trigger={wrapRef.current}
        anchorX={hover.clientX}
        anchorY={hover.clientY}
        heading={label}
        pointId={hover.open ? resolvePointId(pointIds, hover.idx) : undefined}
        rows={
          hover.open
            ? [
                {
                  seriesId,
                  label,
                  value: isValidSample(hoverRaw) ? hoverRaw : null,
                  unit,
                  color: vis.color,
                  pattern: vis.pattern,
                  marker: vis.marker,
                  active: true,
                },
              ]
            : []
        }
        tokensHref={tokensHref}
      />
    </span>
  );
}
