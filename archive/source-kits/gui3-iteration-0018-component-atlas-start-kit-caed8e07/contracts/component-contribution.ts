/** Input contract for disjoint workbench and engineering contribution modules. */
export interface ComponentState {
  id: string;
  label: string;
  setup: string;
  action: string;
  expected: string;
  focusTarget?: string;
}

export interface ComponentContribution {
  componentId: string;
  owner: "01" | "02";
  parentContainer: string;
  packageKey: string;
  npmName: string;
  exportName: string;
  selectedVersion: string;
  hostScope: "standalone" | "shared-alpha.3";
  packageSha256: string;
  atlasSha256: string;
  latestPackageUrl: string;
  devPackageUrl: string;
  latestAtlasUrl: string;
  devAtlasUrl: string;
  states: readonly ComponentState[];
  /** Opens both a runnable fixture and its locally bundled, copyable TSX example. */
  loadFixture: () => Promise<{ default: import("react").ComponentType<{ stateId: string }> }>;
  sourceExample: string;
}
