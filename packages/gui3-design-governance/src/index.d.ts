export interface Finding { layer?: number; rule: string; path: string; line: number; message: string }
export interface Profile { id: number; theme: string; density: string; activityBar: string; tabs: string }
export declare const LAYERS: Readonly<Record<number, string>>;
export declare const GEOMETRY_TOKENS: Readonly<Record<string, string>>;
export declare const PACKAGE_CONTRACT: readonly string[];
export declare const PROFILE_AXES: Readonly<{ theme: string[]; density: string[]; activityBar: string[]; tabs: string[] }>;
export declare function profileMatrix(): Profile[];
export declare function walk(dir: string, root?: string): Generator<string>;
export declare function governedFiles(root: string): string[];
export declare function verifyWorkspace(root: string, options?: { debt?: { exceptions: { path: string }[] } | null; constitution?: string }): { findings: Finding[]; ok: boolean; layers: Record<number, string>; delegated: { layer: number; check: string; command: string }[] };
type Rule = (path: string, text: string) => Finding[];
export declare const rawColors: Rule, rawControls: Rule, idZeroFalsy: Rule, pseudoIcons: Rule, breakoutPage: Rule, suppressions: Rule;
export declare function copiedFont(path: string): Finding[];
export declare const SOURCE_RULES: Readonly<Record<string, Rule>>;
