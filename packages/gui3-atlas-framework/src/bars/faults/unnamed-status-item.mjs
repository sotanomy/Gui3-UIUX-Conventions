// Deliberate fault: a Status Bar item loses its accessible name.
export const rule = "BAR-A11Y-001";
export function edit({ bars }) { bars.find(bar => bar.id === "statusbar").items[1].label = " "; }
