import { createTableHook } from "@tanstack/react-table";
import { tier1ClientFeatures, tier1ServerFeatures } from "./features";
export const clientTable = createTableHook({
  features: tier1ClientFeatures,
  enableColumnPinning: true,
  columnResizeMode: "onChange",
});
export const serverTable = createTableHook({
  features: tier1ServerFeatures,
  enableColumnPinning: true,
  columnResizeMode: "onChange",
  manualSorting: true,
  manualFiltering: true,
  manualPagination: true,
});
export const {
  useAppTable,
  createAppColumnHelper,
  useCellContext,
  useTableContext,
} = clientTable;
