import { createRoot } from 'react-dom/client';
import { LineChart, AreaChart } from '@gui3/charts';
import * as bridge from 'echarts';
import '@gui3/tokens/tokens.css'; import '@gui3/primitives/styles.css'; import '@gui3/containers/styles.css'; import '@gui3/charts/styles.css';
document.body.setAttribute('data-gui3-theme', 'light'); document.body.setAttribute('data-gui3-density', 'compact');
document.body.dataset.bridgeVersion = String((bridge as any).version);
const x = [0, 1, 2, 3, 4, 5];
createRoot(document.getElementById('root')!).render(<main style={{ padding: 8, display: 'grid', gap: 12 }}>
  <section data-case="area-gap"><AreaChart title="area gap" renderer="svg" x={x} series={[{ id: 'a', label: 'A', values: [1, 3, null, 2, 4, 3] }]} height={220} /></section>
  <section data-case="area-isolated"><AreaChart title="area isolated" renderer="svg" x={x} series={[{ id: 'a', label: 'A', values: [1, 3, null, 2, null, 3] }]} height={220} /></section>
  <section data-case="stepped"><LineChart title="stepped" renderer="svg" curve="stepped" x={x} series={[{ id: 's', label: 'S', values: [1, 3, 2, 4, 3, 5] }]} height={220} /></section>
  <section data-case="dashed"><LineChart title="dashed" renderer="svg" x={x} series={[{ id: 'd', label: 'D', values: [1, 3, 2, 4, 3, 5], pattern: 'dashed' }, { id: 'e', label: 'E', values: [2, 1, 3, 2, 4, 3], pattern: 'dotted' }]} height={220} /></section>
</main>);
