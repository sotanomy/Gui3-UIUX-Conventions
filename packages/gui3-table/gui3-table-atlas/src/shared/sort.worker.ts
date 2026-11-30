import { initTableWorker } from "@tanstack/react-table/experimental-worker-plugin";
import {
  tableFeatures,
  rowSortingFeature,
  createSortedRowModel,
  sortFns,
} from "@tanstack/react-table";
import type { Scene } from "./scene-fixture";
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});
initTableWorker<typeof features, Scene>({
  features,
  getRowId: (r) => r.id,
  columns: [
    { accessorKey: "id" },
    { accessorKey: "site" },
    { accessorKey: "coverage" },
  ],
});
