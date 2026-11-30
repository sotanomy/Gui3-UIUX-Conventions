import { useEffect, useState, version as reactVersion } from 'react';
import { createRoot } from 'react-dom/client';
import { DataGrid, type TableColumn } from '@gui3/table';
import { LineChart } from '@gui3/charts';
import { version as echartsVersion } from 'echarts';
import '@gui3/tokens/tokens.css';
import '@gui3/table/styles.css';
import '@gui3/charts/styles.css';

export interface SignalRow {
  readonly id: number;
  readonly name: string;
  readonly x: readonly number[];
  readonly pointIds: readonly number[];
  readonly samples: readonly (number | null)[];
}

const THEMES = [
  { id: 'light', label: 'GitHub Light Default' },
  { id: 'dark', label: 'One Dark Pro' },
  { id: 'hc-light', label: 'High Contrast Light' },
  { id: 'hc-dark', label: 'High Contrast Dark' },
] as const;

const DENSITIES = [
  { id: 'compact', label: 'Compact' },
  { id: 'comfortable', label: 'Comfortable' },
  { id: 'touch', label: 'Touch' },
] as const;

const rows: readonly SignalRow[] = [
  {
    id: 0,
    name: 'Core clock',
    x: [0, 1, 2, 3, 4, 5],
    pointIds: [0, 1, 2, 3, 4, 5],
    samples: [0, 2, 4, null, 3, 1],
  },
  {
    id: 1,
    name: 'Bus clock',
    x: [0, 1, 2, 3, 4, 5],
    pointIds: [0, 1, 2, 3, 4, 5],
    samples: [1, 3, 2, 4, 3, 5],
  },
];

const columns: readonly TableColumn<SignalRow>[] = [
  {
    id: 'name',
    label: 'Signal',
    value: (row) => row.name,
    width: 140,
  },
  {
    id: 'samples',
    label: 'History',
    kind: 'chart',
    value: (row) => row.samples.filter((v): v is number => v !== null).length,
    format: (row) => `${row.samples.filter((v): v is number => v !== null).length}/${row.samples.length} pts`,
    width: 120,
  },
];

function chartDetail({ row }: { row: SignalRow }) {
  return (
    <LineChart
      title={`${row.name} samples`}
      renderer="svg"
      x={row.x}
      pointIds={row.pointIds}
      series={[{ id: row.id, label: row.name, values: row.samples }]}
    />
  );
}

function HostApp() {
  const [theme, setTheme] = useState<string>(() => document.body.getAttribute('data-gui3-theme') || 'light');
  const [density, setDensity] = useState<string>(() => document.body.getAttribute('data-gui3-density') || 'compact');

  useEffect(() => {
    const root = document.body;
    const obs = new MutationObserver(() => {
      const nextTheme = root.getAttribute('data-gui3-theme') || 'light';
      const nextDensity = root.getAttribute('data-gui3-density') || 'compact';
      setTheme((prev) => (prev === nextTheme ? prev : nextTheme));
      setDensity((prev) => (prev === nextDensity ? prev : nextDensity));
    });
    obs.observe(root, { attributes: true, attributeFilter: ['data-gui3-theme', 'data-gui3-density'] });
    return () => obs.disconnect();
  }, []);

  const handleThemeChange = (next: string) => {
    document.body.setAttribute('data-gui3-theme', next);
    setTheme(next);
  };

  const handleDensityChange = (next: string) => {
    document.body.setAttribute('data-gui3-density', next);
    setDensity(next);
  };

  return (
    <main className="host-shell">
      <header className="host-header">
        <div className="host-title-block">
          <h1>Signal history</h1>
          <p>Focus a History cell and press Enter to open its SVG LineChart. Press Escape to return focus to that row&apos;s invoking button.</p>
        </div>
        <div className="host-controls" role="group" aria-label="Display settings">
          <label className="host-control-label">
            <span>Theme</span>
            <select
              className="host-select"
              aria-label="Theme"
              value={theme}
              onChange={(e) => handleThemeChange(e.target.value)}
            >
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="host-control-label">
            <span>Density</span>
            <select
              className="host-select"
              aria-label="Density"
              value={density}
              onChange={(e) => handleDensityChange(e.target.value)}
            >
              {DENSITIES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <DataGrid
        label="Signals"
        source={{ mode: 'client', rows }}
        columns={columns}
        getRowId={(row) => row.id}
        slots={{ chartDetail }}
      />
      <p className="host-runtime-meta" data-testid="host-runtime">
        {`@gui3/table 0.1.0-alpha.2 · @gui3/charts 0.1.0 · SVG renderer · React ${reactVersion} · offline ECharts bridge (${echartsVersion})`}
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<HostApp />);
