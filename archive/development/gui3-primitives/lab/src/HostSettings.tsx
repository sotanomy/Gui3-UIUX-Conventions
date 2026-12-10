import { Select } from "@gui3/primitives";
import type { DataState } from "./signals.js";

export interface HostSettingsProps {
  theme: string; setTheme: (value: string) => void;
  density: string; setDensity: (value: string) => void;
  width: string; setWidth: (value: string) => void;
  dataState: DataState; setDataState: (value: DataState) => void;
}

export function HostSettings({theme, setTheme, density, setDensity, width, setWidth, dataState, setDataState}: HostSettingsProps) {
  return <section className="host-settings" aria-label="Host settings">
    <label>Theme<Select value={theme} onCommand={c => setTheme(c.value)}>
      <option value="light">GitHub Light</option><option value="dark">One Dark Pro</option>
      <option value="hc-light">High Contrast Light</option><option value="hc-dark">High Contrast Dark</option>
    </Select></label>
    <label>Density<Select value={density} onCommand={c => setDensity(c.value)}>
      <option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="touch">Touch</option>
    </Select></label>
    <label>Preview width<Select value={width} onCommand={c => setWidth(c.value)}>
      <option value="auto">Fit window</option><option value="520">520 px</option><option value="320">320 px</option>
    </Select></label>
    <label>Data state<Select value={dataState} onCommand={c => setDataState(c.value as DataState)}>
      <option value="ready">Ready</option><option value="loading">Pending</option><option value="readonly">Read only</option>
    </Select></label>
  </section>;
}
