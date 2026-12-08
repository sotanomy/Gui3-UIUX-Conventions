export declare const GALLERY_VERSION: string;
export interface GalleryItem { id: string; name: string; package: string; version: string; kind: string; import: string; source: string | null }
export interface GalleryPackage { name: string; version: string; directory: string; node: string | null; group: string | null; registry: string | null; exports: number; description: string }
export interface GalleryIndex { schema: 'gui3/gallery-index/v1'; gallery: string; packages: GalleryPackage[]; items: GalleryItem[]; counts: { packages: number; items: number } }
export declare function workspacePackages(root: string): unknown[];
export declare function federateRegistries(root: string): GalleryIndex;
export declare function planAdd(index: GalleryIndex, query: string, options?: { target?: string }):
  | { ok: true; item: string; kind: string; install: string[]; files: { from: string; to: string }[]; import: string }
  | { ok: false; query: string; message: string; suggestions: string[] };
export declare function buildLlmsFull(root: string, index?: GalleryIndex): string;
export declare function exportDtcg(tokensRegistry: { tokens?: unknown[] }): Record<string, unknown>;
