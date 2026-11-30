import * as CellReact from "react";
import { col } from "../../shared/table-engine";
import { TableCommandIcon } from "../control-bar/TableCommandIcon";
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
function RecordDate({ day }: { day: string }) {
  const value = new Date(day);
  return (
    <time dateTime={day} title={day}>
      {Number.isFinite(value.valueOf()) ? dateFormat.format(value) : day}
    </time>
  );
}
function CopyRecordId({ id }: { id: string }) {
  const [message, setMessage] = CellReact.useState("");
  CellReact.useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 1500);
    return () => clearTimeout(timer);
  }, [message]);
  return (
    <span className="ta-copy-id">
      <code>{id}</code>
      <button
        type="button"
        aria-label={"Copy " + id}
        title="Copy ID"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(id);
            setMessage("Copied");
          } catch {
            setMessage("Select the ID to copy");
          }
        }}
      >
        <TableCommandIcon name={message === "Copied" ? "check" : "copy"} />
      </button>
      <small role="status">{message}</small>
    </span>
  );
}
function TagList({ tags }: { tags: string[] }) {
  if (!tags.length) return <span aria-label="No tags">—</span>;
  return (
    <span className="ta-tag-list">
      {tags.slice(0, 2).map((tag, i) => (
        <span key={i}>{tag}</span>
      ))}
      {tags.length > 2 && (
        <details onClick={(e) => e.stopPropagation()}>
          <summary aria-label="Show additional tags">
            +{tags.length - 2}
          </summary>
          <span>{tags.slice(2).join(" · ")}</span>
        </details>
      )}
    </span>
  );
}
export const richColumns = col.columns([
  col.accessor("owner", {
    header: "Owner",
    size: 128,
    cell: (c) => (
      <span className="ta-owner-chip">
        <i aria-hidden="true">
          {c
            .getValue()
            .trim()
            .split(/\s+/)
            .map((s) => s[0])
            .slice(0, 2)
            .join("")}
        </i>
        {c.getValue()}
      </span>
    ),
  }),
  col.accessor("day", {
    header: "Acquired",
    size: 128,
    cell: (c) => <RecordDate day={c.getValue()} />,
  }),
  col.accessor("id", {
    header: "Record ID",
    size: 132,
    cell: (c) => <CopyRecordId id={c.getValue()} />,
  }),
  col.accessor((row) => (row.tags ?? []).join(", "), {
    id: "tags",
    header: "Tags",
    size: 200,
    cell: (c) => <TagList tags={c.row.original.tags ?? []} />,
  }),
]);
