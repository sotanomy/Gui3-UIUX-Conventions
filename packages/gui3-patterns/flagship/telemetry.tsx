// v0.9.0 · Telemetry plate (`?view=telemetry`): a 50,000-sample three-rail LineChart (Canvas, LTTB-downsampled by
// @gui3/charts), a topology latency Heatmap and a multi-selected compact DataGrid, inside the same AtlasFrame chrome.
import { useEffect, useMemo } from 'react';
import { Heatmap, LineChart } from '@gui3/charts';
import { DataGrid, createSelectionStore, setRowsSelected, type TableColumn } from '@gui3/table';

export const TELEMETRY_SAMPLES = 50_000;
const RAILS = [
  { id: 'vdd-core', label: 'VDD_CORE', nominal: 0.85, ripple: 0.006, sag: 0.04 },
  { id: 'vdd-io', label: 'VDD_IO', nominal: 1.8, ripple: 0.012, sag: 0.09 },
  { id: 'vdd-pll', label: 'VDD_PLL', nominal: 1.2, ripple: 0.004, sag: 0.02 },
];
const CORES = ['CPU0', 'CPU1', 'GPU', 'NPU', 'DSP'];
const LINKS = ['NoC-N', 'NoC-E', 'NoC-S', 'NoC-W', 'DDR0', 'DDR1', 'PCIe'];

interface Lane { id: number; name: string; rail: string; min: number; max: number; ppm: number; status: string }
const LANES: Lane[] = [
  { id: 0, name: 'CORE_DVFS_STEP', rail: 'VDD_CORE', min: 0.802, max: 0.871, ppm: 120, status: 'Within limits' },
  { id: 1, name: 'IO_BANK3_SWITCH', rail: 'VDD_IO', min: 1.703, max: 1.829, ppm: 410, status: 'Droop flagged' },
  { id: 2, name: 'PLL_RELOCK', rail: 'VDD_PLL', min: 1.181, max: 1.207, ppm: 35, status: 'Within limits' },
  { id: 3, name: 'NPU_BURST', rail: 'VDD_CORE', min: 0.788, max: 0.866, ppm: 640, status: 'Droop flagged' },
  { id: 4, name: 'DDR_TRAINING', rail: 'VDD_IO', min: 1.761, max: 1.822, ppm: 95, status: 'Within limits' },
  { id: 5, name: 'THERMAL_THROTTLE', rail: 'VDD_CORE', min: 0.811, max: 0.858, ppm: 60, status: 'Within limits' },
];
const columns: TableColumn<Lane>[] = [
  { id: 'name', label: 'Event', value: r => r.name, width: 170 },
  { id: 'rail', label: 'Rail', value: r => r.rail, width: 100 },
  { id: 'min', label: 'Min (V)', value: r => r.min, kind: 'number', width: 90 },
  { id: 'max', label: 'Max (V)', value: r => r.max, kind: 'number', width: 90 },
  { id: 'ppm', label: 'Ripple (ppm)', value: r => r.ppm, kind: 'number', width: 110 },
  { id: 'status', label: 'Status', value: r => r.status, width: 130 },
];
const selection = createSelectionStore();

export function TelemetryPlate() {
  const x = useMemo(() => Array.from({ length: TELEMETRY_SAMPLES }, (_, i) => +(i * 0.02).toFixed(2)), []);
  const series = useMemo(() => RAILS.map((r, k) => ({
    id: r.id, label: r.label, unit: 'V',
    values: x.map((t, i) => {
      const ramp = 1 - Math.exp(-t / 40);
      const droop = i % 12_500 > 6_000 && i % 12_500 < 6_400 ? r.sag * Math.sin(((i % 12_500) - 6_000) / 400 * Math.PI) : 0;
      return +(r.nominal * ramp + r.ripple * Math.sin(t * 1.7 + k) + r.ripple * 0.4 * Math.sin(t * 11.3) - droop).toFixed(4);
    }),
  })), [x]);
  const latency = useMemo(() => CORES.map((_, r) => LINKS.map((__, c) => +(18 + ((r * 13 + c * 7) % 17) * 3.4 + (c >= 4 ? 22 : 0)).toFixed(1))), []);
  useEffect(() => { setRowsSelected(selection, [0, 1, 3], true); }, []);
  return (
    <div className="flagship-telemetry">
      <>
        <LineChart title={`Supply rails · ${TELEMETRY_SAMPLES.toLocaleString('en-US')} samples per rail`} renderer="canvas" height={260}
          summary={`Three supply rails, ${TELEMETRY_SAMPLES} samples each at 20 µs, downsampled for display.`}
          x={x} xUnit="ms" yUnit="V" series={series} />
        <div className="flagship-telemetry-row">
          <Heatmap title="NoC topology latency" height={230} summary={`Link latency across ${CORES.length} initiators and ${LINKS.length} targets.`}
            rows={CORES} columns={LINKS} values={latency} valueUnit="ns" />
          <div className="flagship-telemetry-grid">
            <DataGrid label="Rail events" columns={columns} source={{ mode: 'client', rows: LANES }} getRowId={r => r.id} selectionMode="bulk" selectionStore={selection} />
          </div>
        </div>
      </>
    </div>
  );
}
