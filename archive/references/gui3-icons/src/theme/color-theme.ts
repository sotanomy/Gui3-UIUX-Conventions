import { createContext, useContext, useLayoutEffect, useState } from "react";

export const THEME_LABELS = {
  system: "Follow system",
  light: "GitHub Light Default",
  dark: "One Dark Pro",
  "hc-light": "High Contrast Light",
  "hc-dark": "High Contrast Dark",
} as const;
export type ColorTheme = keyof typeof THEME_LABELS;

const preferenceKey = "gui3.atlas.theme";
function readPreference(): ColorTheme {
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved && Object.hasOwn(THEME_LABELS, saved)) return saved as ColorTheme;
  } catch { /* Storage can be unavailable in a sandboxed webview. */ }
  return "system";
}

export function useAtlasTheme() {
  const [theme, setTheme] = useState<ColorTheme>(readPreference);
  useLayoutEffect(() => {
    document.body.dataset.gui3Theme = theme === "system" ? "auto" : theme;
  }, [theme]);
  function chooseTheme(next: ColorTheme) {
    setTheme(next);
    try { localStorage.setItem(preferenceKey, next); } catch { /* Keep the in-memory choice. */ }
  }
  return [theme, chooseTheme] as const;
}

export const ColorThemeContext = createContext<ColorTheme>("system");
export const useColorTheme = () => useContext(ColorThemeContext);
