import type { Gui3StateSpec } from "../types";

export const states: readonly Gui3StateSpec[] = [
  { id: "1020px-full", trigger: "Desktop >= 736px viewport", acceptance: "Shows collection identity, search, and labeled 28px Filter/Sort/Display/More controls on one 40px row." },
  { id: "530px-glyph-counts", trigger: "Narrow split pane <= 530px", acceptance: "Collapses command labels to 16px Code-OSS glyphs + numeric rule count badges with accessible names." },
  { id: "320px-single-line", trigger: "Minimum 320px side-panel allocation", acceptance: "Retains search and all enabled commands on one 40px line with 0px horizontal overflow." },
  { id: "filter-popover-open", trigger: "Activate Filter button", acceptance: "Opens top-layer popover='auto' rule editor while preserving exact 40px offset to grid header (0px shift)." }
];
