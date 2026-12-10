export interface Signal {
  id: string;
  label: string;
  identifier: string;
  group: string;
  role: string;
  description: string;
}

export const signals: Signal[] = [
  {id: "capture", label: "Capture clock", identifier: "clk_capture", group: "Clocking",
   role: "Clock", description: "Reference clock for the sample capture fixture."},
  {id: "stream", label: "Stream ready", identifier: "stream_ready", group: "Transport",
   role: "Handshake", description: "Indicates when the sample receiver can accept a transfer."},
  {id: "reset", label: "Reset request", identifier: "reset_request", group: "Control",
   role: "Request", description: "Requests that the sample controller return to its initial state."},
  {id: "sample", label: "Sample valid", identifier: "sample_valid", group: "Sampling",
   role: "Validity", description: "Marks a sample in this fixture as available for inspection."},
];

export const signalOptions = signals.map(signal => ({value: signal.id, label: signal.label}));
export type DataState = "ready" | "loading" | "readonly";
export interface LogEntry { sequence: number; text: string; subject: string }
