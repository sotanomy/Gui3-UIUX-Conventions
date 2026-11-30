import { useRecipeRows, type RecipeProps } from "../shared/scene-fixture";
import { useRef, useState } from "react";
import {
  scenes,
  statuses,
  StatePill,
  type Scene,
} from "../shared/scene-fixture";
import { col, rowId, useAppTable, GridHead } from "../shared/table-engine";

const columns = col.columns([
  col.accessor("site", { header: "Survey site" }),
  col.accessor("coverage", { header: "Area (km²)" }),
  col.accessor("status", { header: "Status" }),
]);
type Field = "coverage" | "status";
type Draft = { id: string; field: Field; value: string | number };
export function Example(props: RecipeProps = {}) {
  const [data, setData] = useRecipeRows(props, () => scenes.slice(0, 8)),
    [drafts, setDrafts] = useState<Draft[]>([]),
    [edit, setEdit] = useState<{ id: string; field: Field } | null>(null),
    [value, setValue] = useState(""),
    [error, setError] = useState(""),
    [review, setReview] = useState(false),
    [msg, setMsg] = useState("");
  const orig = useRef<HTMLButtonElement | null>(null);
  const t = useAppTable({ columns, data, getRowId: rowId });
  function exit() {
    setError("");
    setEdit(null);
    requestAnimationFrame(() => orig.current?.focus());
  }
  function stage(r: Scene, field: Field) {
    const v = field === "coverage" ? Number(value) : value;
    if (
      field === "coverage" &&
      (!value.trim() || !Number.isFinite(v) || Number(v) < 0)
    ) {
      setError("Enter a non-negative area.");
      return;
    }
    const next = drafts.filter((d) => d.id !== r.id || d.field !== field);
    if (v !== r[field]) next.push({ id: r.id, field, value: v });
    setDrafts(next);
    exit();
  }
  function commit() {
    setData(
      data.map((r) => ({
        ...r,
        ...Object.fromEntries(
          drafts.filter((d) => d.id === r.id).map((d) => [d.field, d.value]),
        ),
      })),
    );
    setDrafts([]);
    setReview(false);
    setMsg("Changes committed to this fixture.");
  }
  return (
    <>
      {drafts.length > 0 && (
        <div className="ta-banner">
          <b>{drafts.length} staged</b>
          <button onClick={() => setReview(!review)}>Review diff</button>
          <button
            onClick={() => {
              setDrafts([]);
              setReview(false);
            }}
          >
            Discard
          </button>
          <button onClick={commit}>Commit changes</button>
        </div>
      )}
      {review && drafts.length > 0 && (
        <ul className="ta-diff">
          {drafts.map((d) => (
            <li key={d.id + d.field}>
              {d.id} · {d.field}{" "}
              <del>{data.find((r) => r.id === d.id)![d.field]}</del> →{" "}
              <ins>{d.value}</ins>
            </li>
          ))}
        </ul>
      )}
      <div className="ta-scroll">
        <table>
          <GridHead table={t} />
          <tbody>
            {t.getRowModel().rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.original.site}</th>
                {(["coverage", "status"] as Field[]).map((field) => {
                  const draft = drafts.find(
                      (d) => d.id === r.id && d.field === field,
                    ),
                    v = draft?.value ?? r.original[field];
                  const editing = edit?.id === r.id && edit.field === field;
                  return (
                    <td className={draft ? "ta-dirty" : ""} key={field}>
                      {editing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            stage(r.original, field);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") exit();
                          }}
                        >
                          {field === "status" ? (
                            <select
                              autoFocus
                              value={value}
                              aria-label="Edit status"
                              onChange={(e) => setValue(e.target.value)}
                            >
                              {statuses.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              autoFocus
                              aria-label="Edit area"
                              aria-invalid={!!error}
                              value={value}
                              onChange={(e) => setValue(e.target.value)}
                              inputMode="decimal"
                            />
                          )}
                          <button aria-label="Stage edit">✓</button>
                          <button
                            type="button"
                            aria-label="Cancel edit"
                            onClick={exit}
                          >
                            ×
                          </button>
                          {error && <small role="alert">{error}</small>}
                        </form>
                      ) : (
                        <button
                          ref={(el) => {
                            if (el && el.dataset.restore === "yes")
                              orig.current = el;
                          }}
                          data-restore={
                            orig.current?.id === r.id + field ? "yes" : "no"
                          }
                          id={r.id + field}
                          className="ta-link"
                          onClick={(e) => {
                            orig.current = e.currentTarget;
                            setEdit({ id: r.id, field });
                            setValue(String(v));
                            setError("");
                          }}
                        >
                          {field === "status" ? (
                            <StatePill value={String(v)} />
                          ) : (
                            Number(v).toLocaleString()
                          )}{" "}
                          <span className="ta-editmark">✎</span>
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ta-foot" role="status">
        {msg || "Choose an area or status to edit. Enter stages the change."}
      </div>
    </>
  );
}
