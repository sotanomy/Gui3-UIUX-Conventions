// N01 workbench geometry (Code-OSS 1.140.0 baseline + GUI3 decisions) from the reviewer's workbench.json.
import workbench from "./data/workbench.json" with { type: "json" };

interface Metric { default: number; source: string; [mode: string]: number | string }
const metrics = (workbench as unknown as { metrics: Record<string, Metric> }).metrics;

export const GEOMETRY_METRICS: Readonly<Record<string, Metric>> = metrics;

/** GUI3-LAW-004 geometry contract, px. */
export const GEOMETRY_CONTRACT = Object.freeze({
  treeRow: 22, tableRow: 32, control: 28, toolbar: 40, glyphTarget: 24,
  titleBar: 35, activityBar: 48, activityBarCompact: 36, sidebar: 320, auxiliaryBar: 280, statusBar: 22, editorTab: 35, editorTabCompact: 22,
  paneBreakpoints: [735, 530, 320] as const,
});

export interface GeometryCheck { id: string; expected: number; measured: number | null; pass: boolean }

/** Compare measured px (from a live page) with the contract; a missing measurement fails. */
export function checkGeometry(measured: Partial<Record<keyof typeof GEOMETRY_CONTRACT, number>>): GeometryCheck[] {
  return (Object.keys(GEOMETRY_CONTRACT) as (keyof typeof GEOMETRY_CONTRACT)[])
    .filter(id => id !== "paneBreakpoints" && measured[id] !== undefined)
    .map(id => ({ id, expected: GEOMETRY_CONTRACT[id] as number, measured: measured[id] ?? null, pass: measured[id] === GEOMETRY_CONTRACT[id] }));
}
