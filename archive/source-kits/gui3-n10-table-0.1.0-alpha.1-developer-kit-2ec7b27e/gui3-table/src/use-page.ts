import { useEffect, useMemo, useState } from "react";
import type { DataSource, Page, TableColumn, TableQuery } from "./types.js";
import { queryRows } from "./query.js";

type Result<R> =
  | { phase: "ready"; page: Page<R> }
  | { phase: "loading" }
  | { phase: "error"; message: string };
export function usePage<R>(
  source: DataSource<R>,
  columns: readonly TableColumn<R>[],
  query: TableQuery,
  revision: number,
): Result<R> {
  const load = source.mode === "server" ? source.load : null;
  const rows = source.mode === "client" ? source.rows : null;
  const request = useMemo(
    () => ({ load, query, revision }),
    [load, query, revision],
  );
  const [remote, setRemote] = useState<{
    request: typeof request;
    result: Result<R>;
  }>();
  useEffect(() => {
    if (!request.load) return;
    const controller = new AbortController();
    const publish = (result: Result<R>) => {
      if (!controller.signal.aborted) setRemote({ request, result });
    };
    Promise.resolve()
      .then(() => request.load!(request.query, controller.signal))
      .then(
        (page) => publish({ phase: "ready", page }),
        (error) =>
          publish({
            phase: "error",
            message: error instanceof Error ? error.message : String(error),
          }),
      );
    return () => controller.abort();
  }, [request]);
  const local = useMemo(
    () => (rows ? queryRows(rows, columns, query) : null),
    [rows, columns, query],
  );
  if (local) return { phase: "ready", page: local };
  return remote?.request === request ? remote.result : { phase: "loading" };
}
