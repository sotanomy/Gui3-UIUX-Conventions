import { Icon } from "../components/Icon";
import { THEME_LABELS, useColorTheme, type ColorTheme } from "./color-theme";
import "./color-theme-selector.css";

export function ColorThemeSelector({ onChange }: { onChange: (t: ColorTheme) => void }) {
  const theme = useColorTheme();
  return (
    <label className="color-theme-selector" title="Workbench color theme">
      <Icon name="color-mode" />
      <select aria-label="Workbench color theme" value={theme} onChange={(e) => onChange(e.target.value as ColorTheme)}>
        {(Object.keys(THEME_LABELS) as ColorTheme[]).map((k) => (
          <option key={k} value={k}>{THEME_LABELS[k]}</option>
        ))}
      </select>
      <Icon name="chevron-down" />
    </label>
  );
}
