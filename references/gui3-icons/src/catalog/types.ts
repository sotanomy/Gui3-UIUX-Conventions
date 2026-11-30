export interface GlyphSpec {
  n: string; d: string; c: string; h: string; u: string;
  a: string[]; g: string; f: string; s: string; k: number; r: string; p: string; l?: string; o?: number; t?: string;
}
export interface IconContainer {
  id: string; slug: string; groupKind: "workspace" | "workbench" | "ecosystem";
  groupTitle: string; row: number; title: string; shortName: string;
  icon: string; oldIcon: string; color: string; license: string;
  status: string; pattern: string; description: string;
  primaryRef: string; officialUrl: string; sources: string[]; glyphSlugs: string[];
  isNewV2?: boolean;
}
