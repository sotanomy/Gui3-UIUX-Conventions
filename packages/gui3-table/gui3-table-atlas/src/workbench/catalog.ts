export const looks = [
  [
    "list",
    "List",
    "Horizontal rules for record scanning"
  ],
  [
    "totals",
    "Summary",
    "Emphasized totals and group headers"
  ],
  [
    "grid",
    "Cell grid",
    "Column and row rules for cell editing"
  ],
  [
    "quiet",
    "Minimal",
    "Open rows with hover tracking"
  ],
  [
    "metrics",
    "Metrics",
    "Right-aligned numeric columns"
  ],
  [
    "stripe",
    "Alternating rows",
    "Alternating fills for following wide records"
  ],
  [
    "matrix",
    "Matrix",
    "Monospaced cells with column dividers"
  ],
  [
    "queue",
    "Queue",
    "Emphasized leading column for ordering"
  ],
  [
    "log",
    "Log",
    "Compact single-line monospace records"
  ],
  [
    "tree",
    "Tree",
    "Indented first-column emphasis"
  ],
  [
    "audit",
    "Audit",
    "Column rules with an emphasized key field"
  ],
  [
    "register",
    "Register",
    "Monospaced column headers with separators"
  ]
] as const;
export const groups = [
  "Browse & organize",
  "Analyze & edit",
  "Operate at scale",
];
export const recipes = [
  {
    id: "survey-inventory",
    name: "Survey inventory",
    group: 0,
    look: "list",
    ids: [6, 11, 16, 17, 25, 31, 32, 33],
    intent:
      "Triage incoming satellite scenes and inspect the acquisition behind each row.",
    try: "Filter to Review, select two scenes, then mark them ready. Choose a site name to inspect it.",
    scope:
      "Status facets, Shift-click multi-sort, page and range selection, bulk updates and a side inspector.",
  },
  {
    id: "column-studio",
    name: "Column studio",
    group: 0,
    look: "register",
    ids: [1, 2, 3, 4, 5],
    intent:
      "Arrange a wide acquisition table around the fields an operator needs.",
    try: "Hide Sensor and watch its header band shrink. Pin Survey site, resize a leaf header and save the view.",
    scope:
      "Drag within a header band or use Move. Visibility presets are stored in this browser. Start/end pins follow v9.3.1.",
  },
  {
    id: "query-console",
    name: "Query console",
    group: 0,
    look: "quiet",
    ids: [7, 8, 9, 10],
    intent:
      "Narrow a survey with a ranked text query, an operator and a numeric bound.",
    try: "Set sensor is not SAR, scrub the cloud cap, then sort Area. Reload to reproduce the query.",
    scope:
      "Ranked matching, categorical and numeric predicates, a two-ended cloud range and URL-encoded filters, sort and column view.",
  },
  {
    id: "regional-rollup",
    name: "Regional rollup",
    group: 1,
    look: "totals",
    ids: [12, 13],
    intent:
      "Compare coverage totals, then expand a region to explain its contribution.",
    try: "Add Sensor as a second group. Expand a region and compare its sum and mean with its children.",
    scope:
      "Nested disclosure with sum and mean area, mean cloud cover and a grand total.",
  },
  {
    id: "acquisition-tree",
    name: "Acquisition tree",
    group: 0,
    look: "tree",
    ids: [14, 15],
    intent: "Walk from a region through its sensors to one acquisition record.",
    try: "Expand a sensor and open a leaf. Collapse its region and verify the remaining branches stay in place.",
    scope:
      "Three-level subrows, native column spans on branch rows and inline leaf detail.",
  },
  {
    id: "measurement-sheet",
    name: "Measurement sheet",
    group: 1,
    look: "grid",
    ids: [18, 19, 20],
    intent:
      "Select, copy and paste numeric measurements as a rectangular block.",
    try: "Select four cells with Shift + arrows. Copy them, paste at a second origin, then undo. Try a negative area.",
    scope:
      "Native cell ranges, roving focus, TSV and HTML copy/paste, range validation and undo.",
  },
  {
    id: "staged-review",
    name: "Staged edit review",
    group: 1,
    look: "stripe",
    ids: [21, 22],
    intent:
      "Review proposed area and status changes before applying them together.",
    try: "Edit an area, press Enter, stage a status change and review the diff. Enter −1 to exercise validation.",
    scope:
      "Typed draft fields, validation, cell markers, diff, discard and atomic in-memory commit.",
  },
  {
    id: "dispatch-queue",
    name: "Dispatch queue",
    group: 0,
    look: "queue",
    ids: [23, 24],
    intent:
      "Keep priority acquisitions visible while rearranging the dispatch queue.",
    try: "Pin a target to the bottom, reorder two unpinned rows, then add a new target.",
    scope:
      "Native row pinning, pointer and keyboard reordering, and a quick-add row.",
  },
  {
    id: "sensor-matrix",
    name: "Sensor matrix",
    group: 2,
    look: "matrix",
    ids: [26, 27],
    intent:
      "Inspect a wide measurement matrix while rendering only the visible window.",
    try: "Jump to band 50 and row 9,001. Enable row notes and scroll horizontally and vertically.",
    scope:
      "Two TanStack Virtual windows with overscan and two measured layout modes. No frame-rate benchmark is claimed.",
  },
  {
    id: "paged-endpoint",
    name: "Paged endpoint",
    group: 2,
    look: "register",
    ids: [28],
    intent:
      "Inspect paging, sorting and recovery across a manual data boundary.",
    try: "Search for Osaka, change sort order and page, then simulate a failed request and retry it.",
    scope:
      "A local asynchronous fixture implements the endpoint contract. The table receives one page and the matching total.",
  },
  {
    id: "stream-monitor",
    name: "Stream monitor",
    group: 2,
    look: "log",
    ids: [29],
    intent:
      "Read a cursor feed and follow incoming observations without losing your place.",
    try: "Scroll to the end to request more events, then enable Follow tail and pause it.",
    scope:
      "Local cursor fixture, incremental fetch, tail-follow, per-cell async checks with retry and a finite end of stream.",
  },
  {
    id: "worker-sort",
    name: "Worker sort",
    group: 2,
    look: "metrics",
    ids: [30],
    intent:
      "Move the sort stage to a dedicated worker and inspect its latest result.",
    try: "Sort by area in both directions. Compare the first returned values and worker revision.",
    scope:
      "The v9 experimental worker plugin processes a 10,000-row fixture off the main thread.",
  },
  {
    id: "export-desk",
    name: "Export desk",
    group: 1,
    look: "audit",
    ids: [34],
    intent:
      "Export a filtered view or selection with the same columns the user sees.",
    try: "Select two scenes, hide Region and export Selected as JSON. Switch View to Error and retry.",
    scope:
      "CSV, TSV, JSON and Markdown exports, visibility-aware scopes, and ready, empty, loading and retry states.",
  },
];
