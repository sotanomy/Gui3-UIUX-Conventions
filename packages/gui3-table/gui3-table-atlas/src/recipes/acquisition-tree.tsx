import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useMemo, useState } from "react";
import { scenes, type Scene } from "../shared/scene-fixture";
import { col, rowId, useAppTable, GridHead } from "../shared/table-engine";

function groupScenes(scenes: Scene[]): Scene[] {
  return Array.from(new Set(scenes.map((r) => r.region))).map((region) => {
    const members = scenes.filter((r) => r.region === region);
    return {
      ...members[0],
      id: region,
      site: region,
      children: Array.from(new Set(members.map((r) => r.sensor))).map(
        (sensor) => ({
          ...members[0],
          id: region + "-" + sensor,
          site: sensor,
          children: members.filter((r) => r.sensor === sensor),
        }),
      ),
    };
  });
}
const columns = col.columns([
  col.accessor("site", {
    header: "Acquisition hierarchy",
    spanColumns: ({ row }) => (row.original.children ? 3 : 1),
  }),
  col.accessor("sensor", { header: "Sensor" }),
  col.accessor("status", { header: "Status" }),
]);
export function Example(props: RecipeProps = {}) {
  const [records] = useRecipeRows(props, () => scenes);
  const tree = useMemo(() => groupScenes(records), [records]);
  const [detail, setDetail] = useState<string | null>(null);
  const t = useAppTable({
    columns,
    data: tree,
    getSubRows: (r) => r.children,
    getRowId: rowId,
    manualPagination: true,
    initialState: { expanded: { Arctic: true, "Arctic-SAR": true } },
  });
  return (
    <>
      <div className="ta-tools">
        <button onClick={() => t.toggleAllRowsExpanded(true)}>
          Expand tree
        </button>
        <button onClick={() => t.toggleAllRowsExpanded(false)}>
          Collapse tree
        </button>
      </div>
      <div className="ta-scroll">
        <table>
          <GridHead table={t} />
          <tbody>
            {t.getRowModel().rows.map((r) => (
              <TreeRow
                key={r.id}
                row={r}
                expanded={detail === r.id}
                inspect={() => setDetail(detail === r.id ? null : r.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
type TreeItem = ReturnType<
  ReturnType<typeof useAppTable<Scene>>["getRowModel"]
>["rows"][number];
function TreeRow({
  row: r,
  expanded,
  inspect,
}: {
  row: TreeItem;
  expanded: boolean;
  inspect: () => void;
}) {
  return (
    <>
      <tr className={r.getCanExpand() ? "ta-group" : ""}>
        {r
          .getVisibleCells()
          .filter((c) => !c.getIsCovered())
          .map((c) => (
            <td key={c.id} colSpan={c.getColSpan()}>
              {c.column.id === "site" ? (
                <button
                  style={{ paddingLeft: 10 + r.depth * 20 }}
                  className="ta-link"
                  aria-expanded={
                    r.getCanExpand() ? r.getIsExpanded() : expanded
                  }
                  onClick={
                    r.getCanExpand() ? r.getToggleExpandedHandler() : inspect
                  }
                >
                  {r.getCanExpand() ? (r.getIsExpanded() ? "▾ " : "▸ ") : "↳ "}
                  {r.original.site}
                </button>
              ) : (
                String(c.getValue())
              )}
            </td>
          ))}
      </tr>
      {expanded && !r.getCanExpand() && (
        <tr>
          <td colSpan={3}>
            <strong>{r.id}</strong> · {r.original.day} · {r.original.coverage}{" "}
            km² · Assigned to {r.original.owner}
          </td>
        </tr>
      )}
    </>
  );
}
