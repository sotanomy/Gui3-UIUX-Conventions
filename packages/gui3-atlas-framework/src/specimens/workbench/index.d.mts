import type { WorkbenchSpecimenRecord } from "./WorkbenchSpecimen.js";
export type Step = string | { type: string };
export interface WorkbenchSpecimen extends WorkbenchSpecimenRecord {
  cone: "workbench";
  source: string;
  states: ReadonlyArray<{ id: string; selector: string; action: string; expected: string; focusBefore: string; focusAfter: string; script: Step[] }>;
}
export declare const CONE: string;
export declare const PACKAGE_VERSIONS: Readonly<Record<string, string>>;
export declare const workbenchSpecimens: readonly WorkbenchSpecimen[];
export declare function workbenchSpecimen(id: string): WorkbenchSpecimen | undefined;
export declare function runScript<M>(model: M, steps: Step[]): M;
export declare function playState(componentId: string, stateId: string): {
  component: string; state: string; focus: string; commands: Array<Record<string, unknown>>; model: unknown;
};
