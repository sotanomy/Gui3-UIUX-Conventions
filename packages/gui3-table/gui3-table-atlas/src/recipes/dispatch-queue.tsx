import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useState, useRef } from "react";
import { scenes, StatePill } from "../shared/scene-fixture";
import { standardColumns, rowId, useAppTable } from "../shared/table-engine";

export function Example(props: RecipeProps = {}) {
  const [data, setData] = useRecipeRows(props, () => scenes.slice(0, 7)),
    [name, setName] = useState(""),
    [msg, setMsg] = useState("");
  const drag = useRef("");
  const t = useAppTable({
    columns: standardColumns,
    data,
    getRowId: rowId,
    manualPagination: true,
    initialState: {
      rowPinning: { top: data.length ? [data[0].id] : [], bottom: [] },
    },
  });
  function move(from: string, to: string) {
    if (!from || from === to) return;
    const old = data.find((r) => r.id === from);
    if (!old) return;
    const next = data.filter((r) => r.id !== from);
    next.splice(
      data.findIndex((r) => r.id === to),
      0,
      old,
    );
    setData(next);
    setMsg("Dispatch order updated.");
  }
  const display = [
    ...t.getTopRows(),
    ...t.getCenterRows(),
    ...t.getBottomRows(),
  ];
  return (
    <>
      <div className="ta-scroll">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Dispatch target</th>
              <th>Status</th>
              <th>Pin</th>
              <th>Move</th>
            </tr>
          </thead>
          <tbody>
            {display.map((r, i) => (
              <tr
                key={r.id}
                className={r.getIsPinned() ? "ta-group" : ""}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (!r.getIsPinned()) move(drag.current, r.id);
                }}
              >
                <td
                  draggable={!r.getIsPinned()}
                  onDragStart={() => (drag.current = r.id)}
                >
                  {r.getIsPinned() ? "◆" : "⠿"} {i + 1}
                </td>
                <th scope="row">{r.original.site}</th>
                <td>
                  <StatePill value={r.original.status} />
                </td>
                <td>
                  <select
                    aria-label={"Pin " + r.id}
                    value={r.getIsPinned() || ""}
                    onChange={(e) =>
                      r.pin(
                        (e.target.value || false) as "top" | "bottom" | false,
                      )
                    }
                  >
                    <option value="">Unpinned</option>
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                  </select>
                </td>
                <td>
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      aria-label={(d === 1 ? "Lower " : "Raise ") + r.id}
                      disabled={
                        !!r.getIsPinned() ||
                        !display[i + d] ||
                        !!display[i + d].getIsPinned()
                      }
                      onClick={() => move(r.id, display[i + d].id)}
                    >
                      {d === 1 ? "↓" : "↑"}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form
        className="ta-tools"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          setData([
            ...data,
            {
              ...scenes[0],
              id: "NEW-" + crypto.randomUUID(),
              site: name.trim(),
              status: "Queued",
            },
          ]);
          setName("");
          setMsg("Target added to queue.");
        }}
      >
        <input
          aria-label="New target name"
          placeholder="New dispatch target…"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button disabled={!name.trim()}>Add target</button>
        <span role="status">{msg}</span>
      </form>
    </>
  );
}
