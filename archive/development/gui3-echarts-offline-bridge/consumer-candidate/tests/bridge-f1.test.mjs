import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import * as candidateBridge from 'echarts';
import * as baselineBridge560 from 'echarts-baseline-560';
import {
  buildLineEChartsOption,
  buildAreaEChartsOption,
  buildSparklineEChartsOption,
  readChartThemeRamp,
  formatChartNumber,
} from '@gui3/charts';

const require = createRequire(import.meta.url);

function createMockMount(width = 524, height = 280) {
  const makeEl = (tag) => {
    const attrs = new Map();
    const children = [];
    let innerHTML = '';
    const el = {
      tagName: String(tag).toLowerCase(),
      style: { cssText: '' },
      clientWidth: width,
      clientHeight: height,
      ownerDocument: null,
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(c) { children.push(c); return c; },
      addEventListener() {},
      removeEventListener() {},
      getBoundingClientRect() { return { left: 0, top: 0, width, height, right: width, bottom: height }; },
      get innerHTML() { return innerHTML; },
      set innerHTML(v) { innerHTML = String(v); if (v === '') children.length = 0; },
      _attrs: attrs,
      _children: children,
    };
    return el;
  };
  const doc = {
    defaultView: { devicePixelRatio: 1 },
    createElement(tag) { const e = makeEl(tag); e.ownerDocument = doc; return e; },
    createElementNS(_ns, tag) { const e = makeEl(tag); e.ownerDocument = doc; return e; },
  };
  const host = makeEl('div');
  host.ownerDocument = doc;
  return {
    host,
    getSvgHtml() {
      const rootDiv = host._children[0];
      const svgEl = rootDiv?._children?.[0];
      return svgEl ? svgEl.innerHTML : '';
    },
  };
}

function parseSvgSeriesGeometry(svgInner) {
  // Extract clip groups: first <g clip-path="..._clip"> holds plotParts, optional second <g clip-path="..._sym_clip"> holds symbolParts
  const seriesPaths = [...svgInner.matchAll(/<path\s+([^>]*?)\/?>/g)]
    .map((m) => m[1])
    .filter((attrs) => /fill="none"/.test(attrs) && !/stroke-width="1"/.test(attrs))
    .map((attrs) => ({
      d: (attrs.match(/\bd="([^"]*)"/) || [])[1] || '',
      stroke: (attrs.match(/\bstroke="([^"]*)"/) || [])[1] || '',
    }));

  const marks = [];
  for (const m of svgInner.matchAll(/<(circle|rect|path)\s+([^>]*?data-point-id="[^"]*"[^>]*?)\/?>/g)) {
    const tag = m[1];
    const attrs = m[2];
    const get = (name) => (attrs.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1] ?? null;
    let x = null;
    let y = null;
    if (tag === 'circle') {
      x = Number(get('cx'));
      y = Number(get('cy'));
    } else {
      const tr = get('transform') || '';
      const tm = tr.match(/translate\(([-0-9.]+)\s+([-0-9.]+)\)/);
      if (tm) {
        x = Number(tm[1]);
        y = Number(tm[2]);
      }
    }
    marks.push({
      tag,
      x,
      y,
      fill: get('fill'),
      stroke: get('stroke'),
      seriesId: get('data-series-id'),
      dataIndex: Number(get('data-data-index')),
      pointId: get('data-point-id'),
      isolated: get('data-isolated') === 'true',
    });
  }
  return { seriesPaths, marks };
}

test('Installed echarts alias resolves @gui3/echarts-offline-bridge@5.6.1 while preserving @gui3/charts@0.1.0', () => {
  const chartsPkg = JSON.parse(readFileSync(require.resolve('@gui3/charts/package.json'), 'utf8'));
  const candPkg = JSON.parse(readFileSync(require.resolve('echarts/package.json'), 'utf8'));
  const basePkg = JSON.parse(readFileSync(require.resolve('echarts-baseline-560/package.json'), 'utf8'));

  assert.equal(chartsPkg.name, '@gui3/charts');
  assert.equal(chartsPkg.version, '0.1.0');
  assert.equal(candPkg.name, '@gui3/echarts-offline-bridge');
  assert.equal(candPkg.version, '5.6.1');
  assert.equal(candidateBridge.version, '5.6.1-gui3-offline-bridge');

  assert.equal(basePkg.name, '@gui3/echarts-offline-bridge');
  assert.equal(basePkg.version, '5.6.0');
  assert.equal(baselineBridge560.version, '5.6.0-gui3-offline-bridge');
});

test('Retained F-1 baseline check: original 5.6.0 drops isolated finite samples as bare SVG move-tos with 0 marks', () => {
  const ramp = readChartThemeRamp(null);
  const opt = buildLineEChartsOption(
    {
      title: 'Core clock samples',
      renderer: 'svg',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      series: [{ id: 0, label: 'Core clock', values: [0, 2, 4, null, 3, null] }],
    },
    ramp,
    new Set()
  );
  const { host, getSvgHtml } = createMockMount(524, 280);
  const inst = baselineBridge560.init(host, null, { renderer: 'svg', width: 524, height: 280 });
  inst.setOption(opt, true);
  const parsed = parseSvgSeriesGeometry(getSvgHtml());

  assert.equal(parsed.seriesPaths.length, 1);
  assert.equal(parsed.seriesPaths[0].d, 'M52.0 241.1L142.8 134.0L233.6 26.9M415.2 80.4');
  assert.equal(parsed.marks.length, 0, 'Original 5.6.0 emits zero SVG markers');
  assert.equal(formatChartNumber(3), '3.00');
  inst.dispose();
});

test('Candidate 5.6.1 visibly plots isolated leading, interior, trailing, and single-zero samples while keeping gaps open', () => {
  const ramp = readChartThemeRamp(null);
  const matrix = [
    {
      name: 'f1-lone-post-gap',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      values: [0, 2, 4, null, 3, null],
      validIdx: [0, 1, 2, 4],
      isolatedIdx: [4],
      expectedD: 'M52.0 241.1L142.8 134.0L233.6 26.9M415.2 80.4',
    },
    {
      name: 'f1-leading-and-interior',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      values: [0, null, 4, null, 3, 1],
      validIdx: [0, 2, 4, 5],
      isolatedIdx: [0, 2],
      expectedD: 'M52.0 241.1M233.6 26.9M415.2 80.4L506.0 187.6',
    },
    {
      name: 'f1-trailing-after-gap',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      values: [0, 2, 4, null, null, 3],
      validIdx: [0, 1, 2, 5],
      isolatedIdx: [5],
      expectedD: 'M52.0 241.1L142.8 134.0L233.6 26.9M506.0 80.4',
    },
    {
      name: 'f1-single-zero',
      x: [0],
      pointIds: [0],
      values: [0],
      validIdx: [0],
      isolatedIdx: [0],
      expectedD: 'M279.0 134.0',
    },
    {
      name: 'control-contiguous',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      values: [1, 3, 2, 4, 3, 5],
      validIdx: [0, 1, 2, 3, 4, 5],
      isolatedIdx: [],
      expectedD: 'M52.0 241.1L142.8 134.0L233.6 187.6L324.4 80.4L415.2 134.0L506.0 26.9',
    },
    {
      name: 'control-all-null',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      values: [null, null, null, null, null, null],
      validIdx: [],
      isolatedIdx: [],
      expectedD: null,
    },
    {
      name: 'shipped-row0',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      values: [0, 2, 4, null, 3, 1],
      validIdx: [0, 1, 2, 4, 5],
      isolatedIdx: [],
      expectedD: 'M52.0 241.1L142.8 134.0L233.6 26.9M415.2 80.4L506.0 187.6',
    },
    {
      name: 'historical-v11-row0',
      x: [0, 1, 2, 3, 4],
      pointIds: [0, 1, 2, 3, 4],
      values: [0, 2, 3, null, 2],
      validIdx: [0, 1, 2, 4],
      isolatedIdx: [4],
      expectedD: 'M52.0 241.1L165.5 98.3L279.0 26.9M506.0 98.3',
    },
  ];

  for (const tc of matrix) {
    const opt = buildLineEChartsOption(
      {
        title: tc.name,
        renderer: 'svg',
        x: tc.x,
        pointIds: tc.pointIds,
        series: [{ id: 0, label: 'S0', values: tc.values }],
      },
      ramp,
      new Set()
    );
    const { host, getSvgHtml } = createMockMount(524, 280);
    const inst = candidateBridge.init(host, null, { renderer: 'svg', width: 524, height: 280 });
    inst.setOption(opt, true);
    const parsed = parseSvgSeriesGeometry(getSvgHtml());

    if (tc.expectedD === null) {
      assert.equal(parsed.seriesPaths.length, 0, `${tc.name}: all-null must emit no series path`);
      assert.equal(parsed.marks.length, 0, `${tc.name}: all-null must emit no sample marks`);
    } else {
      assert.equal(parsed.seriesPaths.length, 1, `${tc.name}: expected 1 series path`);
      assert.equal(parsed.seriesPaths[0].d, tc.expectedD, `${tc.name}: path geometry mismatch`);
      assert.deepEqual(
        parsed.marks.map((m) => m.dataIndex),
        tc.validIdx,
        `${tc.name}: SVG mark indices must match valid finite indices`
      );
      assert.deepEqual(
        parsed.marks.filter((m) => m.isolated).map((m) => m.dataIndex),
        tc.isolatedIdx,
        `${tc.name}: isolated flag mismatch`
      );
      for (const m of parsed.marks) {
        const [exPx, exPy] = inst.convertToPixel('grid', [tc.x[m.dataIndex], tc.values[m.dataIndex]]);
        assert.ok(Math.abs(m.x - exPx) <= 0.1, `${tc.name} idx ${m.dataIndex} x mismatch`);
        assert.ok(Math.abs(m.y - exPy) <= 0.1, `${tc.name} idx ${m.dataIndex} y mismatch`);
        assert.equal(m.pointId, String(tc.pointIds[m.dataIndex]));
        assert.equal(m.seriesId, '0');
        assert.ok(m.fill && m.fill !== 'none' && m.fill !== 'transparent');
        assert.equal(m.stroke, '#0969da');
      }
    }
    inst.dispose();
  }
});

test('Candidate 5.6.1 still draws isolated finite samples when showPoints="never", in Sparkline SVG, and preserves AreaChart gaps & multi-series marker cues', () => {
  const ramp = readChartThemeRamp(null);

  // 1. showPoints="never" -> only isolated finite sample gets an SVG mark
  const optNever = buildLineEChartsOption(
    {
      title: 'Never symbols except isolated',
      renderer: 'svg',
      showPoints: 'never',
      x: [0, 1, 2, 3, 4, 5],
      pointIds: [0, 1, 2, 3, 4, 5],
      series: [{ id: 0, label: 'S0', values: [0, 2, 4, null, 3, null] }],
    },
    ramp,
    new Set()
  );
  const m1 = createMockMount(524, 280);
  const i1 = candidateBridge.init(m1.host, null, { renderer: 'svg', width: 524, height: 280 });
  i1.setOption(optNever, true);
  const p1 = parseSvgSeriesGeometry(m1.getSvgHtml());
  assert.deepEqual(p1.marks.map((m) => m.dataIndex), [4], 'showPoints=never renders mark strictly on isolated index 4');
  i1.dispose();

  // 2. Sparkline SVG with isolated post-gap sample [0, null, 4]
  const sparkOpt = buildSparklineEChartsOption(
    { label: 'Spark', seriesId: 0, values: [0, null, 4], renderer: 'svg' },
    ramp
  );
  const m2 = createMockMount(96, 20);
  const i2 = candidateBridge.init(m2.host, null, { renderer: 'svg', width: 96, height: 20 });
  i2.setOption(sparkOpt, true);
  const p2 = parseSvgSeriesGeometry(m2.getSvgHtml());
  assert.deepEqual(p2.marks.map((m) => m.dataIndex), [0, 2], 'Sparkline SVG marks both isolated endpoints');
  i2.dispose();

  // 3. Multi-series geometric marker shapes (circle, square->rect, diamond, triangle-up->triangle)
  const multiOpt = buildLineEChartsOption(
    {
      title: 'Series Cues',
      renderer: 'svg',
      x: [0, 1, 2],
      pointIds: [0, 1, 2],
      series: [
        { id: 0, label: 'S0', marker: 'circle', values: [null, 1, null] },
        { id: 1, label: 'S1', marker: 'square', values: [null, 2, null] },
        { id: 2, label: 'S2', marker: 'diamond', values: [null, 3, null] },
        { id: 3, label: 'S3', marker: 'triangle-up', values: [null, 4, null] },
      ],
    },
    ramp,
    new Set()
  );
  const m3 = createMockMount(524, 280);
  const i3 = candidateBridge.init(m3.host, null, { renderer: 'svg', width: 524, height: 280 });
  i3.setOption(multiOpt, true);
  const p3 = parseSvgSeriesGeometry(m3.getSvgHtml());
  assert.deepEqual(p3.marks.map((m) => m.tag), ['circle', 'rect', 'path', 'path']);
  i3.dispose();

  // 4. AreaChart SVG does not bridge across null gaps
  const areaOpt = buildAreaEChartsOption(
    {
      title: 'Area Gap',
      renderer: 'svg',
      x: [0, 1, 2, 3, 4, 5],
      series: [{ id: 0, label: 'A0', values: [1, 3, null, 2, 4, null] }],
    },
    ramp,
    new Set()
  );
  const m4 = createMockMount(524, 280);
  const i4 = candidateBridge.init(m4.host, null, { renderer: 'svg', width: 524, height: 280 });
  i4.setOption(areaOpt, true);
  const areaPolys = [...m4.getSvgHtml().matchAll(/<path\s+d="([^"]*Z)"\s+fill="/g)];
  assert.equal(areaPolys.length, 2, 'AreaChart SVG splits polygon fill across null gap');
  i4.dispose();
});
