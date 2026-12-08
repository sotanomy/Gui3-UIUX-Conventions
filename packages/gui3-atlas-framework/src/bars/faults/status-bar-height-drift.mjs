// Deliberate fault: the Status Bar drifts from 22 px to 24 px.
export const rule = "BAR-GEO-001";
export function edit({ bars }) { bars.find(bar => bar.id === "statusbar").height = 24; }
