export interface WorkbenchPackage { dir: string; name: string; node: string; title: string; group: string; icon: string }
export interface Profile { theme: string; density: string; activity: string; tabs: string }
export declare const PACKAGES: readonly WorkbenchPackage[];
export declare const DEEP_LINKS: Readonly<Record<string, string>>;
export declare const THEMES: readonly (readonly [string, string])[];
export declare const PROFILE_AXES: { theme: string[]; density: string[]; activity: string[]; tabs: string[] };
export declare const DEFAULT_PROFILE: Profile;
export declare function profiles(): Profile[];
export declare function profileIndex(p: Profile): number;
export declare function parseHash(hash: string): { pkg: string | null; profile: Profile };
export declare function formatHash(pkg: string | null, profile: Profile): string;
