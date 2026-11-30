import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useEffect, useState } from "react";
import {
  createTableWorker,
  workerRowModelsFeature,
  createWorkerRowModel,
} from "@tanstack/react-table/experimental-worker-plugin";
import {
  tableFeatures,
  rowSortingFeature,
  sortFns,
  useTable,
} from "@tanstack/react-table";
import { makeScenes } from "../shared/scene-fixture";
import { workerSource } from "../generated/worker-source";

const workerCols = [
  { accessorKey: "id", header: "Scene ID" },
  { accessorKey: "site", header: "Survey site" },
  { accessorKey: "coverage", header: "Area (km²)" },
];
export function Example(props: RecipeProps = {}) {
  const [data] = useRecipeRows(props, () => makeScenes(10000));
  const [setup] = useState(() => {
    const handle = createTableWorker({
      createWorker: () => {
        const url = URL.createObjectURL(
          new Blob([workerSource], { type: "text/javascript" }),
        );
        const worker = new Worker(url);
        URL.revokeObjectURL(url);
        return worker;
      },
    });
    return {
      handle,
      features: tableFeatures({
        workerRowModelsFeature,
        rowSortingFeature,
        sortFns,
        sortedRowModel: createWorkerRowModel(handle, "sorted"),
      }),
    };
  });
  useEffect(() => () => setup.handle.terminate(), [setup]);
  const t = useTable({
    features: setup.features,
    data,
    columns: workerCols,
    getRowId: (r) => r.id,
    initialState: { sorting: [{ id: "coverage", desc: true }] },
  });
  const rows = t.getRowModel().rows.slice(0, 10),
    state = t.state.workerRowModels;
  return (
    <>
      <div className="ta-tools">
        <b>Worker-backed sort</b>
        <span>
          {data.length.toLocaleString()} records · first {rows.length} shown
        </span>
      </div>
      <div className="ta-scroll">
        <table>
          <thead>
            <tr>
              {t.getHeaderGroups()[0].headers.map((h) => (
                <th key={h.id}>
                  <button
                    className="ta-heading"
                    onClick={h.column.getToggleSortingHandler()}
                  >
                    <t.FlexRender header={h} />{" "}
                    {h.column.getIsSorted() === "asc"
                      ? "↑"
                      : h.column.getIsSorted() === "desc"
                        ? "↓"
                        : "↕"}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {r.getAllCells().map((c) => (
                  <td key={c.id}>{String(c.getValue())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ta-foot" role="status">
        {state.isPending
          ? "Worker computing…"
          : state.version
            ? "Worker result received"
            : "Starting worker…"}{" "}
        · revision {state.version}
      </div>
    </>
  );
}
