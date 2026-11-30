import { useId } from "react";
import { Icon } from "../components/Icon";
import { useColorTheme } from "./color-theme";
import { densities, isDensity, isTheme, themeLabels, type ColorTheme, type Density } from "./appearance";
import "./color-theme-selector.css";

export function ColorThemeSelector({onChange, density, onDensity}: {
  onChange: (theme: ColorTheme) => void;
  density: Density;
  onDensity: (density: Density) => void;
}) {
  const theme = useColorTheme();
  const id = useId();
  return <>
    <button className="icon-button appearance-trigger" aria-label="Appearance" title="Appearance" popoverTarget={id} aria-controls={id}>
      <Icon name="color-mode"/>
    </button>
    <div id={id} className="atlas-appearance" popover="auto" role="group" aria-label="Atlas appearance">
      <strong>Appearance</strong>
      <label>Theme<select value={theme} onChange={event => { if (isTheme(event.target.value)) onChange(event.target.value); }}>
        {Object.entries(themeLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label>Density<select value={density} onChange={event => { if (isDensity(event.target.value)) onDensity(event.target.value); }}>
        {densities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
      </select></label>
    </div>
  </>;
}
