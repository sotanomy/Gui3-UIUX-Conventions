import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import * as echarts from 'echarts';
import { LineChart, buildLineEChartsOption, readChartThemeRamp } from '@gui3/charts';

const require = createRequire(import.meta.url);
const chartsPkg = JSON.parse(readFileSync(require.resolve('@gui3/charts/package.json'), 'utf8'));
const bridgePkg = JSON.parse(readFileSync(require.resolve('echarts/package.json'), 'utf8'));

assert.equal(chartsPkg.name, '@gui3/charts');
assert.equal(chartsPkg.version, '0.1.0');
assert.equal(bridgePkg.name, '@gui3/echarts-offline-bridge');
assert.equal(bridgePkg.version, '5.6.0');
assert.equal(echarts.version, '5.6.0-gui3-offline-bridge');
assert.equal(typeof LineChart, 'function');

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
assert.equal(opt.series[0].showSymbol, true);
console.log(JSON.stringify({
  ok: true,
  consumer: 'baseline-5.6.0',
  charts: `${chartsPkg.name}@${chartsPkg.version}`,
  echartsInstalled: `${bridgePkg.name}@${bridgePkg.version}`,
  echartsRuntimeVersion: echarts.version,
}));
