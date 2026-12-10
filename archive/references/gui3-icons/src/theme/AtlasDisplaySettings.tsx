import { useLayoutEffect, useState } from "react";

export const densities = ["compact", "comfortable", "touch"] as const;
type Density = typeof densities[number];
const key = "gui3.atlas.density";

function storedDensity(): Density {
  try {
    return densities.find(value => value === localStorage.getItem(key)) ?? "compact";
  } catch { return "compact"; }
}

export function AtlasDisplaySettings() {
  const [density, setDensity] = useState<Density>(storedDensity);
  useLayoutEffect(() => {
    document.body.dataset.gui3Density = density;
  }, [density]);

  return (
    <div className="atlas-display-settings">
    <label className="atlas-density-field">
      Content density
      <select value={density} onChange={event => {
        const next = densities.find(value => value === event.target.value);
        if (!next) return;
        setDensity(next);
        try { localStorage.setItem(key, next); } catch { /* Keep the in-memory choice. */ }
      }}>
        {densities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
      </select>
    </label>
    <details className="atlas-width-settings">
      <summary>Pane widths</summary>
      <label>Explorer (px)<input aria-label="Explorer width" data-atlas-width="explorer" type="number" step="1"/></label>
      <label>Inspector (px)<input aria-label="Inspector width" data-atlas-width="inspector" type="number" step="1"/></label>
      <button type="button" className="subtle-button" data-atlas-reset-widths>Reset pane widths</button>
    </details>
    </div>
  );
}
