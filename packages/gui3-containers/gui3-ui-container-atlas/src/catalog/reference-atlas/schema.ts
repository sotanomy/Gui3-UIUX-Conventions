export const atlasCategories = [
  "Interactive Canvas & Motion",
  "Procedural & Spatial Canvases",
  "Hybrid Doc & Knowledge Workspaces",
  "Engineering & Telemetry Multi-Panel",
  "GPU-Rendered & Minimalist Workspaces",
  "Modular Creative, 3D & Audio",
] as const;

export type AtlasCategory = (typeof atlasCategories)[number];
export type AtlasLicense = "Commercial" | "Open-Source" | "Source-Available";
export type AtlasStatus = "Active" | "Discontinued";

export interface AtlasReference {
  id: string;
  name: string;
  category: AtlasCategory;
  pattern: string;
  license: AtlasLicense;
  status: AtlasStatus;
  sourceRow: number;
  matrixUrl: string;
  officialUrl: string;
  observation: string;
  /** Authored recommendation and test for a new design, distinct from observed product behavior. */
  decision: string;
  acceptance: string;
  /** Available only when the local catalog contains a same-product state. */
  example?: { containerId: string; stateId: string };
}

export const atlasGuideUrl =
  "https://docs.google.com/document/d/1vZyIbD31tWaOv6APoQxkpEtAr2JiWJr3XSTV_mLXI7Y/edit";
export const atlasMatrixUrl =
  "https://docs.google.com/spreadsheets/d/1RdXbJLGGZLwDdz_ipEVXVGdB-c29dV8Va_RrOVJVRCI/edit#gid=0";

export function referenceCategory(
  category: AtlasCategory,
  entries: Omit<AtlasReference, "category" | "matrixUrl">[],
): AtlasReference[] {
  return entries.map((entry) => ({
    ...entry,
    category,
    matrixUrl: atlasMatrixUrl + "&range=A" + entry.sourceRow + ":H" + entry.sourceRow,
  }));
}
