export declare const registry: { version: string; tokens: { name: string; css: string; group?: string; type?: string; fallback?: string; host?: string[] }[] };
export declare const HOST_MAP: Readonly<Record<string, string[]>>;
export declare function tokenByCss(css: string): (typeof registry)['tokens'][number] | null;
