import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { scenes } from "../shared/scene-fixture";
import { col, rowId, useAppTable, GridHead } from "../shared/table-engine";

const columns = col.columns([
  col.accessor("region", { header: "Region" }),
  col.accessor("sensor", { header: "Sensor" }),
  col.accessor("site", { header: "Survey site" }),
  col.accessor("coverage", {
    header: "Area (km²)",
    aggregationFn: ["sum", "mean"],
  }),
  col.accessor("cloud", { header: "Mean cloud", aggregationFn: "mean" }),
]);
export function Example(props: RecipeProps = {}) {
  const [records] = useRecipeRows(props, () => scenes);
  const t = useAppTable({
    columns,
    data: records,
    getRowId: rowId,
    manualPagination: true,
    initialState: { grouping: ["region"], expanded: {} },
  });
  const groups = t.state.grouping;
  return (
    <>
      <div className="ta-tools">
        <b>Group by</b>
        {["region", "sensor"].map((id) => (
          <button
            key={id}
            aria-pressed={groups.includes(id)}
            onClick={() => t.getColumn(id)!.toggleGrouping()}
          >
            {id}
          </button>
        ))}
        <button
          onClick={() => t.toggleAllRowsExpanded(!t.getIsAllRowsExpanded())}
        >
          {t.getIsAllRowsExpanded() ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="ta-scroll">
        <table>
          <GridHead table={t} />
          <tbody>
            {t.getRowModel().rows.map((row) => (
              <tr key={row.id} className={row.getIsGrouped() ? "ta-group" : ""}>
                {row.getVisibleCells().map((c) => {
                  const value = c.getValue();
                  let node: React.ReactNode =
                    typeof value === "object" ? "" : String(value ?? "");
                  if (c.getIsGrouped())
                    node = (
                      <button
                        className="ta-link"
                        aria-expanded={row.getIsExpanded()}
                        onClick={row.getToggleExpandedHandler()}
                        style={{ paddingLeft: row.depth * 12 }}
                      >
                        {row.getIsExpanded() ? "▾" : "▸"} {String(value)}{" "}
                        <em>
                          {
                            row.getLeafRows().filter((r) => !r.getIsGrouped())
                              .length
                          }
                        </em>
                      </button>
                    );
                  else if (c.getIsPlaceholder()) node = null;
                  else if (row.getIsGrouped() && c.column.id === "coverage") {
                    const a = value as { sum: number; mean: number };
                    node = (
                      <>
                        <b>{a.sum.toLocaleString()}</b>{" "}
                        <small>μ {a.mean.toFixed(0)}</small>
                      </>
                    );
                  } else if (c.column.id === "cloud")
                    node =
                      Number(value).toFixed(row.getIsGrouped() ? 1 : 0) + "%";
                  else if (row.getIsGrouped()) node = null;
                  return <td key={c.id}>{node}</td>;
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={3}>All surveyed area</th>
              <td>
                {records
                  .reduce((sum, r) => sum + r.coverage, 0)
                  .toLocaleString()}{" "}
                km²
              </td>
              <td>{records.length} scenes</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
