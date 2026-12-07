export type Theme = "light" | "dark" | "hc-light" | "hc-dark";
export type AtlasRoute =
  | { kind: "component"; component: string; state: string | null; theme: Theme }
  | { kind: "container"; container: string; theme: Theme }
  | { kind: "case"; case: string; state: string | null; theme: Theme }
  | { kind: "home"; theme: Theme };
export interface PairedMetadata { package: string; latestStandard: string; dev: string }
export interface AtlasSpecimen {
  id: string; title: string; cone: "workbench" | "engineering"; package: string; exportName: string; version: string;
  source: string; region: string; tsx: string; codicons: readonly string[]; tokens: readonly string[];
  states: ReadonlyArray<{ id: string; selector: string; action: string; expected: string; focusBefore: string; focusAfter: string }>;
  paired: PairedMetadata; routes: readonly string[];
}
export type AtlasResolution =
  | { status: "ok"; route: AtlasRoute; component: AtlasSpecimen; state: AtlasSpecimen["states"][number] }
  | { status: "not-found"; missing: "component" | "state"; route: AtlasRoute; component?: AtlasSpecimen }
  | { status: "container" | "case" | "home"; route: AtlasRoute };
export declare const THEMES: readonly Theme[];
export declare const THEME_CLASS: Readonly<Record<Theme, string>>;
export declare const atlasRegistry: readonly AtlasSpecimen[];
export declare const ATLAS_TOTALS: Readonly<{ components: number; states: number }>;
export declare function idKey(id: string | number): string;
export declare function parseRoute(hash: string): AtlasRoute;
export declare function formatRoute(target: { component: string | number; state?: string | number | null; theme?: Theme }): string;
export declare function pairedMetadata(packageName: string): PairedMetadata;
export declare function resolveAtlasRoute(hash: string, registry?: readonly AtlasSpecimen[]): AtlasResolution;
export declare function validateAtlasRegistry(registry?: readonly AtlasSpecimen[]): string[];
export declare function createAtlasRouter(options: {
  window: Pick<Window, "location" | "addEventListener" | "removeEventListener">;
  render: (result: AtlasResolution) => void;
  registry?: readonly AtlasSpecimen[];
}): { navigate(target: { component: string | number; state?: string | number | null; theme?: Theme }): void; current(): AtlasResolution; dispose(): void };
