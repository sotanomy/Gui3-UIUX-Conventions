import {
  makeStateUpdater,
  type TableFeature,
  type OnChangeFn,
  type RowData,
  type TableFeatures,
} from "@tanstack/react-table";
export type Density = "compact" | "default" | "comfort";
// Only the plugin's own state and option names are registered. App column and table meta stay local.
declare module "@tanstack/table-core" {
  interface Plugins {
    atlasDensityFeature: TableFeature;
  }
  interface TableState_FeatureMap {
    atlasDensityFeature: { density: Density };
  }
  interface TableOptions_FeatureMap<
    TFeatures extends TableFeatures,
    TData extends RowData,
  > {
    atlasDensityFeature: { onDensityChange?: OnChangeFn<Density> };
  }
}
export const atlasDensityFeature: TableFeature = {
  getInitialState: (state) => ({ density: "default", ...state }),
  getDefaultTableOptions: (table) => ({
    onDensityChange: makeStateUpdater("density", table),
  }),
};
