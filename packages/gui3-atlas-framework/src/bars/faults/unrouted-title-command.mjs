// Deliberate fault: a Title Bar item routes a command that no handler can run.
export const rule = "BAR-CMD-001";
export function edit({ bars }) { bars.find(bar => bar.id === "titlebar").items[0].command = "workbench.action.doesNotExist"; }
