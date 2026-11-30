import {
  tableFeatures,
  createTableHook,
  rowSortingFeature,
  columnPinningFeature,
  columnSizingFeature,
} from "@tanstack/react-table";

// Query adapters sort before paging. The engine projects the visible reactive window and
// owns the same sorting, sizing, and logical pinning state that the controls operate on.
const features = tableFeatures({
  rowSortingFeature,
  columnPinningFeature,
  columnSizingFeature,
});
export const { useAppTable } = createTableHook({
  features,
  manualSorting: true,
});
