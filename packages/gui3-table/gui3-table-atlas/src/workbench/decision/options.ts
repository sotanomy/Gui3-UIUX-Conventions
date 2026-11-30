import type { IconName } from "../Codicon";
export const decisions = [
  {
    id: "inspect",
    label: "Inspect records",
    question: "How do you want to find a record?",
    choices: ["survey-inventory", "query-console", "acquisition-tree"],
  },
  {
    id: "edit",
    label: "Edit & prioritize",
    question: "How should changes be applied?",
    choices: ["staged-review", "measurement-sheet", "dispatch-queue"],
  },
  {
    id: "structure",
    label: "Organize & report",
    question: "What should the table produce?",
    choices: ["column-studio", "regional-rollup", "export-desk"],
  },
  {
    id: "scale",
    label: "Handle larger data",
    question: "Where is the bottleneck?",
    choices: [
      "sensor-matrix",
      "paged-endpoint",
      "stream-monitor",
      "worker-sort",
    ],
  },
];
type Option = { icon: IconName; fit: string; cost: string };
export const optionInfo: Record<string, Option> = {
  "survey-inventory": {
    icon: "table",
    fit: "Select several records and inspect one alongside the list.",
    cost: "The detail pane uses horizontal space.",
  },
  "query-console": {
    icon: "search",
    fit: "Narrow a dataset with ranked text, operators and a numeric range.",
    cost: "Users need to understand the filter fields.",
  },
  "acquisition-tree": {
    icon: "list-tree",
    fit: "Follow a known region and sensor to its acquisitions.",
    cost: "Closed branches hide records from view.",
  },
  "staged-review": {
    icon: "edit",
    fit: "Review before-and-after values before applying a batch.",
    cost: "Every batch needs an explicit commit.",
  },
  "measurement-sheet": {
    icon: "symbol-numeric",
    fit: "Paste a rectangular block of numeric measurements.",
    cost: "Edits target numeric cells and use local undo.",
  },
  "dispatch-queue": {
    icon: "list-ordered",
    fit: "Reorder work and pin urgent rows to a boundary.",
    cost: "The operator maintains the manual order.",
  },
  "column-studio": {
    icon: "split-horizontal",
    fit: "Let each operator size, pin and arrange columns.",
    cost: "Saved visibility presets belong to the browser.",
  },
  "regional-rollup": {
    icon: "graph",
    fit: "Explain a total by expanding its contributing groups.",
    cost: "Leaf records take another step to inspect.",
  },
  "export-desk": {
    icon: "package",
    fit: "Deliver a filtered, visible or selected subset as a file.",
    cost: "The operator must choose the export scope.",
  },
  "sensor-matrix": {
    icon: "symbol-array",
    fit: "Scroll in two dimensions across many loaded measurements.",
    cost: "The underlying records still occupy client memory.",
  },
  "paged-endpoint": {
    icon: "database",
    fit: "Request one sorted or filtered page at a time.",
    cost: "A production host needs a paging endpoint.",
  },
  "stream-monitor": {
    icon: "terminal",
    fit: "Follow arrivals or pause the tail to inspect an event.",
    cost: "A production host needs cursor and retention rules.",
  },
  "worker-sort": {
    icon: "layers",
    fit: "Move a large local sort off the UI thread.",
    cost: "A worker adds transfer overhead and uses an experimental API.",
  },
};
