import profiles from '../../assets/tokens/theme-profiles.json';
export const selectors = { light: 'light', dark: 'dark', 'hc-light': 'hc-light', 'hc-dark': 'hc-dark' } satisfies Record<keyof typeof profiles, string>;
