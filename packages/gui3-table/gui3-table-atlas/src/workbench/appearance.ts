import { useEffect, useState } from "react";

export const themes = {
  light: "GitHub Light Default",
  dark: "One Dark Pro",
  "hc-light": "High Contrast Light",
  "hc-dark": "High Contrast Dark",
} as const;
export type Theme = keyof typeof themes;
export const densities = {
  compact: "Compact",
  comfortable: "Comfortable",
  touch: "Touch",
} as const;
export type Density = keyof typeof densities;

function useChoice<T extends string>(key: string, choices: Record<T, string>, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem("table-atlas:" + key);
      return stored && Object.hasOwn(choices, stored) ? stored as T : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem("table-atlas:" + key, value); } catch {}
  }, [key, value]);
  return [value, setValue] as const;
}

export function useAppearance() {
  const [theme, setTheme] = useChoice<Theme>("theme", themes, "light");
  const [density, setDensity] = useChoice<Density>("density", densities, "compact");
  return { theme, setTheme, density, setDensity, night: theme === "dark" || theme === "hc-dark" };
}
