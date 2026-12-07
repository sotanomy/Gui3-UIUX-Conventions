export { AtlasFrame, type AtlasFrameProps } from "./AtlasFrame.js";
export {
  ConventionAtlas,
  type AtlasCase,
  type AtlasState,
  type ConventionAtlasProps,
} from "./ConventionAtlas.js";
// v0.6.0 Component Atlas: runtime values ship as `@gui3/atlas-framework/component-atlas`,
// `./specimens/workbench` and `./specimens/engineering`; the package root re-exports their types.
export type {
  AtlasRoute,
  AtlasResolution,
  AtlasSpecimen,
  PairedMetadata,
  Theme as AtlasTheme,
} from "./router/index.mjs";
export type { WorkbenchSpecimen as WorkbenchSpecimenRecord } from "./specimens/workbench/index.mjs";
export type { EngineeringSpecimen, LayerEditJourney } from "./specimens/engineering/index.mjs";
export { WorkbenchSpecimen, type WorkbenchSpecimenProps } from "./specimens/workbench/WorkbenchSpecimen.js";
