export const themeLabels = {
  light: "GitHub Light Default",
  dark: "One Dark Pro",
  "hc-light": "High Contrast Light",
  "hc-dark": "High Contrast Dark",
} as const;
export type ColorTheme = keyof typeof themeLabels;
export const densities = ["compact", "comfortable", "touch"] as const;
export type Density = typeof densities[number];
export function isTheme(value: unknown): value is ColorTheme {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(themeLabels, value);
}
export function isDensity(value: unknown): value is Density {
  return densities.some(density => density === value);
}
export function polarity(theme: ColorTheme) {
  return theme.endsWith("dark") ? "dark" : "light";
}
export function alternateTheme(theme: ColorTheme): ColorTheme {
  return {dark:"light",light:"dark","hc-dark":"hc-light","hc-light":"hc-dark"}[theme] as ColorTheme;
}
