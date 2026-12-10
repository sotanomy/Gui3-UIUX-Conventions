export interface Capture {
  id: string;
  label: string;
  group: string;
  clock: string;
  source: string;
  offsets: readonly number[];
}

export const captures: readonly Capture[] = [
  { id: "CAP-A", label: "Clock capture", group: "Timing", clock: "ref_clk", source: "Clock sampler", offsets: [4, 18, 35, 51, 68, 86] },
  { id: "CAP-B", label: "Link training", group: "Link", clock: "link_clk", source: "Link monitor", offsets: [2, 16, 42, 54, 72, 80] },
  { id: "CAP-C", label: "Buffer handoff", group: "Transport", clock: "core_clk", source: "Queue monitor", offsets: [8, 28, 36, 53, 70, 90] },
  { id: "CAP-D", label: "Frame alignment", group: "Framing", clock: "rx_clk", source: "Frame monitor", offsets: [3, 21, 44, 57, 74, 83] },
  { id: "CAP-E", label: "Reset recovery", group: "Control", clock: "ctrl_clk", source: "Reset monitor", offsets: [2, 15, 22, 55, 73, 92] },
  { id: "CAP-F", label: "Sample window", group: "Timing", clock: "sample_clk", source: "Sample monitor", offsets: [6, 22, 36, 48, 80, 95] },
];

export const lanes = ["Acquire", "Inspect", "Commit"] as const;
export function captureById(id: string) {
  return captures.find(record => record.id === id) ?? captures[0];
}
