// Executor 03 independent consumer: public @gui3/charts LineChart over the installed `echarts` alias.
import { createRoot } from 'react-dom/client';
import { version as reactVersion } from 'react';
import { LineChart } from '@gui3/charts';
import * as bridge from 'echarts';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/charts/styles.css';

type Case = { id: string; note: string; series: { id: string; label: string; values: (number | null)[] }[] };
export const CASES: Case[] = [
  { id: 'reproducer', note: 'F-1 reproducer: isolated index 4 before trailing null', series: [{ id: 's', label: 'Signal', values: [0, 2, 4, null, 3, null] }] },
  { id: 'leading', note: 'isolated leading zero (0) and interior (2)', series: [{ id: 's', label: 'Signal', values: [0, null, 4, null, 3, 1] }] },
  { id: 'terminal', note: 'terminal isolated valid sample after a gap', series: [{ id: 's', label: 'Signal', values: [1, 3, 2, null, null, 5] }] },
  { id: 'zero-baseline', note: 'isolated numeric zero on the baseline between gaps', series: [{ id: 's', label: 'Signal', values: [2, 3, null, 0, null, 4, 1] }] },
  { id: 'single-zero', note: 'one-element zero series', series: [{ id: 's', label: 'Signal', values: [0] }] },
  { id: 'all-missing', note: 'all-missing series', series: [{ id: 's', label: 'Signal', values: [null, null, null, null] }] },
  { id: 'contiguous', note: 'contiguous control series', series: [{ id: 's', label: 'Signal', values: [1, 3, 2, 4, 3, 5] }] },
  { id: 'mixed', note: 'contiguous control + isolated series in one chart', series: [
      { id: 'ctl', label: 'Control', values: [1, 3, 2, 4, 3, 5] },
      { id: 'iso', label: 'Isolated', values: [null, 2, null, null, 0, null] } ] },
];

const qs = new URLSearchParams(location.search);
const renderer = qs.get('renderer') === 'canvas' ? 'canvas' : 'svg';
const showPoints = (qs.get('showPoints') as 'auto' | 'always' | 'never') || 'auto';
const only = qs.get('case');
document.body.setAttribute('data-gui3-theme', qs.get('theme') || 'light');
document.body.setAttribute('data-gui3-density', qs.get('density') || 'compact');
document.body.dataset.bridgeVersion = String((bridge as any).version);
document.body.dataset.reactVersion = reactVersion;

function App() {
  return (
    <main style={{ padding: 8, display: 'grid', gap: 12 }}>
      {CASES.filter((c) => !only || c.id === only).map((c) => {
        const n = Math.max(...c.series.map((s) => s.values.length));
        return (
          <section key={c.id} data-case={c.id} data-values={JSON.stringify(c.series.map((s) => s.values))}>
            <LineChart title={`case ${c.id}`} summary={c.note} renderer={renderer} showPoints={showPoints}
              x={Array.from({ length: n }, (_, i) => i)} series={c.series} defaultShowTable height={240}
              enableBrush={false} />
          </section>
        );
      })}
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
