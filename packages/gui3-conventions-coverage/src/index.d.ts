export interface CoverageCase { id: string; kind: 'positive' | 'fault'; command: string }
export interface CoverageRule { id: string; title: string; owner: string; paths: string[]; cases: CoverageCase[] }
export interface CoverageRegistry { schema: string; standard: string; rules: CoverageRule[] }
export declare const RULES: CoverageRegistry;
export declare function globToRegExp(glob: string): RegExp;
export declare function checkCoverage(registry?: CoverageRegistry): string[];
export declare function incrementalCheck(changed: string[], registry?: CoverageRegistry, governed?: (path: string) => boolean): { affected: string[]; cases: (CoverageCase & { rule: string })[]; hold: string[]; status: 'PASS' | 'HOLD' };
