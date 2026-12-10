export type AsyncViewMode = "loading" | "empty" | "error" | "stale" | "populated";

export interface TraceCaptureRow {
  readonly captureId: number;
  readonly signal: string;
  readonly clockDomain: "rx_clk" | "sys_clk";
  readonly samples: number;
  readonly status: "locked" | "aligned" | "armed";
}

export const SAMPLE_CAPTURES: readonly TraceCaptureRow[] = [
  { captureId: 0, signal: "rx_clock_lock", clockDomain: "rx_clk", samples: 4096, status: "locked" },
  { captureId: 1, signal: "tx_lane_align", clockDomain: "rx_clk", samples: 2048, status: "aligned" },
  { captureId: 2, signal: "irq_fifo_threshold", clockDomain: "sys_clk", samples: 1024, status: "armed" },
];

export interface AsyncCaptureViewState {
  readonly mode: AsyncViewMode;
  readonly rows: readonly TraceCaptureRow[];
  readonly selectedEntityId: number | null;
  readonly lastCommandTargetId: number | null;
  readonly errorMessage: string | null;
  readonly revision: number;
}

export const INITIAL_ASYNC_STATE: AsyncCaptureViewState = {
  mode: "populated",
  rows: SAMPLE_CAPTURES,
  selectedEntityId: 0,
  lastCommandTargetId: 0,
  errorMessage: null,
  revision: 1,
};

export function transitionAsyncMode(
  prev: AsyncCaptureViewState,
  nextMode: AsyncViewMode
): AsyncCaptureViewState {
  switch (nextMode) {
    case "loading":
      return {
        mode: "loading",
        rows: [],
        selectedEntityId: prev.selectedEntityId,
        lastCommandTargetId: prev.lastCommandTargetId,
        errorMessage: null,
        revision: prev.revision + 1,
      };
    case "empty":
      return {
        mode: "empty",
        rows: [],
        selectedEntityId: null,
        lastCommandTargetId: prev.lastCommandTargetId,
        errorMessage: null,
        revision: prev.revision + 1,
      };
    case "error":
      return {
        mode: "error",
        rows: prev.rows,
        selectedEntityId: prev.selectedEntityId,
        lastCommandTargetId: prev.lastCommandTargetId,
        errorMessage: "Trace adapter timed out waiting for capture buffer acknowledgement (ERR_CAPTURE_TIMEOUT).",
        revision: prev.revision + 1,
      };
    case "stale":
      return {
        mode: "stale",
        rows: prev.rows.length > 0 ? prev.rows : SAMPLE_CAPTURES,
        selectedEntityId: prev.selectedEntityId ?? 0,
        lastCommandTargetId: prev.lastCommandTargetId ?? 0,
        errorMessage: null,
        revision: prev.revision + 1,
      };
    case "populated":
      return {
        mode: "populated",
        rows: SAMPLE_CAPTURES,
        selectedEntityId: prev.selectedEntityId ?? 0,
        lastCommandTargetId: prev.lastCommandTargetId ?? 0,
        errorMessage: null,
        revision: prev.revision + 1,
      };
  }
}
