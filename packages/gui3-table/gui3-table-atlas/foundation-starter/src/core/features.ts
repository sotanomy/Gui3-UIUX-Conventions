import {
  tableFeatures,
  metaHelper,
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  createFilteredRowModel,
  createSortedRowModel,
  createPaginatedRowModel,
  filterFn_includesString,
  sortFn_text,
  sortFn_basic,
} from "@tanstack/react-table";
import type { AppColumnMeta, AppTableMeta } from "./meta";
import { atlasDensityFeature } from "./density";
const common = {
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  atlasDensityFeature,
  columnMeta: metaHelper<AppColumnMeta>(),
  tableMeta: metaHelper<AppTableMeta>(),
};
export const tier1ClientFeatures = tableFeatures({
  ...common,
  filterFns: { includesString: filterFn_includesString },
  sortFns: { text: sortFn_text, basic: sortFn_basic },
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
});
export const tier1ServerFeatures = tableFeatures({ ...common });
