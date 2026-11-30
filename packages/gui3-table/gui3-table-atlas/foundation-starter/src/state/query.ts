import { useEffect, useState } from "react";
import type { SortingState, PaginationState } from "@tanstack/react-table";
export interface DataTableQueryParams {
  search: string;
  sorting: SortingState;
  pagination: PaginationState;
}
export interface DataTableQueryResponse<T> {
  rows: T[];
  total: number;
}
export type LoadPage<T> = (
  query: DataTableQueryParams,
  signal: AbortSignal,
) => Promise<DataTableQueryResponse<T>>;
export function useServerPage<T>(
  query: DataTableQueryParams,
  load: LoadPage<T>,
  revision = 0,
) {
  const [state, setState] = useState<{
    result: DataTableQueryResponse<T> | null;
    phase: "loading" | "ready" | "refetching" | "error";
    error?: string;
  }>({ result: null, phase: "loading" });
  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    setState((old) => ({
      result: old.result,
      phase: old.result ? "refetching" : "loading",
    }));
    Promise.resolve()
      .then(() => load(query, controller.signal))
      .then(
        (result) => {
          if (current) setState({ result, phase: "ready" });
        },
        (e) => {
          if (current)
            setState((old) => ({
              ...old,
              phase: "error",
              error: e instanceof Error ? e.message : String(e),
            }));
        },
      );
    return () => {
      current = false;
      controller.abort();
    };
  }, [query, load, revision]);
  return state;
}
