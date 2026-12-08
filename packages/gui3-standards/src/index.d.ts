export declare const workbench: { version: string; metrics: Record<string, { default: number; chromeCompact?: number; source?: string }> } & Record<string, unknown>;
export declare const checklist: { version: number; title: string; groups: { id: string; title: string; items: unknown[] }[] };
export declare function metric(name: string, mode?: string): number | null;
