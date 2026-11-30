import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  LineChart,
  BarChart,
  AreaChart,
  ScatterChart,
  Heatmap,
  Sparkline,
  buildLineEChartsOption,
  buildBarEChartsOption,
  buildAreaEChartsOption,
  buildScatterEChartsOption,
  buildHeatmapEChartsOption,
  buildSparklineEChartsOption,
  sliceAndDownsampleAligned,
  collectBrushedPointIds,
  resolvePointId,
  readChartThemeRamp,
  contrastRatioColors,
  resolveSeriesVisual,
  formatChartNumber,
  ORDERED_PATTERNS,
  ORDERED_MARKERS,
} from '../dist/index.js';

test('Apache ECharts option builders configure LTTB, ARIA decals, reduced-motion, and 0 vs null fidelity', () => {
  const ramp = readChartThemeRamp(null);
  const xs = Float64Array.from({ length: 50_000 }, (_, i) => i * 0.5);
  const vals = Array.from({ length: 50_000 }, (_, i) => (i === 10 ? null : i === 0 ? 0 : Math.sin(i * 0.01)));

  const lineOpt = buildLineEChartsOption(
    {
      title: '50k Trace',
      x: xs,
      series: [{ id: 0, label: 'SYS_CONTROL', values: vals, pattern: 'dashed', marker: 'diamond' }],
    },
    ramp,
    new Set()
  );

  assert.equal(lineOpt.aria.enabled, true);
  assert.equal(lineOpt.aria.decal.show, true);
  assert.equal(lineOpt.series[0].id, '0');
  assert.equal(lineOpt.series[0].sampling, 'lttb');
  assert.equal(lineOpt.series[0].large, true);
  assert.equal(lineOpt.series[0].connectNulls, false);
  assert.deepEqual(lineOpt.series[0].data[0], [0, 0]);
  assert.deepEqual(lineOpt.series[0].data[10], [5, null]);

  const reducedRamp = { ...ramp, reducedMotion: true, motionFastMs: 0 };
  const reducedOpt = buildBarEChartsOption(
    {
      title: 'Reduced Motion Bar',
      categories: ['B0', 'B1'],
      x: [0, 1],
      series: [{ id: 0, label: 'Bank 0', values: [0, 5], pattern: 'dashed' }],
    },
    reducedRamp,
    new Set()
  );
  assert.equal(reducedOpt.animation, false);
  assert.equal(reducedOpt.animationDuration, 0);
  assert.ok(reducedOpt.series[0].itemStyle.decal);

  const areaOpt = buildAreaEChartsOption(
    { title: 'Stacked Area', stacked: true, x: [0, 1], series: [{ id: 'a', label: 'A', values: [1, 2] }] },
    ramp,
    new Set()
  );
  assert.equal(areaOpt.series[0].stack, 'gui3-area-stack');

  const scatterOpt = buildScatterEChartsOption(
    { title: 'Scatter', series: [{ id: 0, label: 'S0', marker: 'square', points: [{ id: 0, x: 1, y: 2 }] }] },
    ramp,
    new Set()
  );
  assert.equal(scatterOpt.series[0].symbol, 'rect');
  assert.equal(scatterOpt.series[0].data[0].pointId, 0);

  const heatOpt = buildHeatmapEChartsOption(
    { title: 'Heat', rows: ['R0'], columns: ['C0'], values: [[42.5]] },
    ramp,
    0,
    100
  );
  assert.equal(heatOpt.series[0].type, 'heatmap');
  assert.equal(heatOpt.visualMap.min, 0);
  assert.equal(heatOpt.visualMap.max, 100);

  const sparkOpt = buildSparklineEChartsOption(
    { label: 'Spark', seriesId: 0, values: [0, null, 4] },
    ramp
  );
  assert.equal(sparkOpt.animation, false);
  assert.equal(sparkOpt.series[0].id, '0');
});

test('50,000-point LTTB viewport slice sustains sub-8ms execution and preserves numeric PointId 0', () => {
  const N = 50_000;
  const xs = new Float64Array(N);
  const vals = new Float64Array(N);
  const pointIds = new Array(N);
  for (let i = 0; i < N; i++) {
    xs[i] = i * 0.5;
    pointIds[i] = i; // Numeric IDs starting at 0!
    vals[i] = i === 12345 ? Number.NaN : Math.sin(i * 0.01) * 10;
  }
  const series = [{ id: 0, label: 'VRM Rail 0', values: vals }];

  sliceAndDownsampleAligned(xs, series, [true], 0, 25_000, 1200);
  const t0 = performance.now();
  for (let frame = 0; frame < 20; frame++) {
    sliceAndDownsampleAligned(xs, series, [true], frame * 200, 20_000 + frame * 200, 1200);
  }
  const meanMs = (performance.now() - t0) / 20;
  assert.ok(meanMs < 8, `Expected warm 50k LTTB slice <8ms, measured ${meanMs.toFixed(2)}ms`);
  assert.equal(resolvePointId(pointIds, 0), 0);

  const picked = collectBrushedPointIds([0, 10, 20], [0, 1, 2], [0, 12]);
  assert.deepEqual(picked, [0, 1]);
});

test('formatChartNumber and contrastRatioColors satisfy CHT-REQ-003 invariants', () => {
  assert.equal(formatChartNumber(0, 'V'), '0.00 V');
  assert.equal(formatChartNumber(null, 'V'), 'Missing sample');
  const ramp = readChartThemeRamp(null);
  assert.ok(contrastRatioColors(ramp.axisStroke, ramp.editorBg) >= 3.0);
  const patterns = new Set();
  const markers = new Set();
  for (let i = 0; i < 6; i++) {
    const vis = resolveSeriesVisual(ramp, i);
    patterns.add(vis.pattern);
    markers.add(vis.marker);
  }
  assert.equal(patterns.size, ORDERED_PATTERNS.length);
  assert.equal(markers.size, ORDERED_MARKERS.length);
});

test('All 6 Apache ECharts wrapper components SSR cleanly in Canvas and SVG modes', () => {
  const guard = () => {
    throw new Error('SSR must not emit commands');
  };
  const lineSvgHtml = renderToStaticMarkup(
    createElement(LineChart, {
      title: 'SSR Line SVG',
      renderer: 'svg',
      x: [0, 1, 2],
      pointIds: [0, 1, 2],
      series: [{ id: 0, label: 'Rail 0', values: [1.1, null, 0] }],
      defaultShowTable: true,
      onCommand: guard,
    })
  );
  assert.match(lineSvgHtml, /data-gui3-chart-renderer="svg"/);
  assert.match(lineSvgHtml, /Missing sample/);
  assert.match(lineSvgHtml, /0\.00/);

  assert.match(
    renderToStaticMarkup(createElement(BarChart, { title: 'Bar', categories: ['A'], x: [0], series: [{ id: 0, label: 'B', values: [1] }] })),
    /Bar/
  );
  assert.match(
    renderToStaticMarkup(createElement(AreaChart, { title: 'Area', stacked: true, x: [0, 1], series: [{ id: 0, label: 'A', values: [1, 2] }] })),
    /Stacked/
  );
  assert.match(
    renderToStaticMarkup(createElement(ScatterChart, { title: 'Scatter', series: [{ id: 0, label: 'S', points: [{ id: 0, x: 1, y: 2 }] }] })),
    /Scatter/
  );
  assert.match(
    renderToStaticMarkup(createElement(Heatmap, { title: 'Heatmap', rows: ['R0'], columns: ['C0'], values: [[10]] })),
    /Heatmap/
  );
  assert.match(
    renderToStaticMarkup(createElement(Sparkline, { label: 'Spark', seriesId: 0, values: [0, null, 2] })),
    /gui3-sparkline/
  );
});
