// @gui3/codeoss-app 0.1.0 · N16: the GUI3 contribution for a Code-OSS 1.140.0 fork and its 95/5 seam audit.
export * from "./vs/workbench/contrib/gui3/common/gui3.js";
export { createMemoryRegistrar, registerGui3Contribution } from "./vs/workbench/contrib/gui3/browser/gui3.contribution.js";
export type { CommandDescriptor, EditorDescriptor, Gui3Panes, ViewContainerDescriptor, ViewDescriptor, WorkbenchRegistrar } from "./vs/workbench/contrib/gui3/browser/gui3.contribution.js";
export const CODE_OSS_BASELINE = "1.140.0" as const;
export const CONTRIBUTION_ROOT = "src/vs/workbench/contrib/gui3/" as const;
export { GUI3_SCHEME, Gui3EditorInput, formatGui3Uri, parseGui3Uri } from "./vs/workbench/contrib/gui3/browser/gui3EditorInput.js";
export type { Gui3Resource } from "./vs/workbench/contrib/gui3/browser/gui3EditorInput.js";
export { ACTIVITY_BAR_SIZE, EDITOR_TAB_HEIGHT, GUI3_CONFIGURATION, GUI3_PROFILE_AXES, allProfiles } from "./vs/workbench/contrib/gui3/common/gui3Configuration.js";
export type { Gui3Profile } from "./vs/workbench/contrib/gui3/common/gui3Configuration.js";
