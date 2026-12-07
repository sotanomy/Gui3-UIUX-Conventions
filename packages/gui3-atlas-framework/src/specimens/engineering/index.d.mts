export interface EngineeringSpecimen {
  id: string; title: string; cone: "engineering"; package: string; exportName: string; version: string; source: string;
  region: string; tsx: string; host: Readonly<{ name: string; version: string }>; codicons: readonly string[]; tokens: readonly string[];
  states: ReadonlyArray<{ id: string; selector: string; action: string; expected: string; focusBefore: string; focusAfter: string }>;
}
export interface LayerEditJourney {
  log: Array<Record<string, unknown>>; focus: string; selectedIds: number[]; activeId: number | null;
  draft: string | null; error: string | null; readonly selectedLayer: { id: number; label: string; parentId: number | null } | null;
  committed(id: number): number | undefined; selectLayer(id: number): LayerEditJourney; openInspector(): LayerEditJourney;
  type(raw: string): LayerEditJourney; commit(): LayerEditJourney; returnToWorkbench(): LayerEditJourney;
}
export declare const CONE: string;
export declare const SHARED_HOST: Readonly<{ name: "@gui3/containers"; version: "0.1.0-alpha.3" }>;
export declare const engineeringSpecimens: readonly EngineeringSpecimen[];
export declare function engineeringSpecimen(id: string): EngineeringSpecimen | undefined;
export declare function playEngineeringState(componentId: string, stateId: string): { component: string; state: string; fixture: unknown; step: Record<string, unknown> };
export declare function createLayerEditJourney(options?: { layers?: Array<{ id: number; label: string; parentId: number | null }>; opacity?: number }): LayerEditJourney;
