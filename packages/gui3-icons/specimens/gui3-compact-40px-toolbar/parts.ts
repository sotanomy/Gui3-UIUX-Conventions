import type { Gui3PartSpec } from "../types";

export const parts: readonly Gui3PartSpec[] = [
  { id: "compact-search", role: "search", icon: "search", grid: "16x16 in 28px input", keyboard: "Tab / type", description: "Paired with Filter trigger inside one 40px row.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] },
  { id: "filter-trigger", role: "button[popovertarget]", icon: "filter", grid: "16x16 + count pill", keyboard: "Enter / Esc", description: "Displays active rule count; opening popover shifts grid header top by 0px.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] },
  { id: "sort-trigger", role: "button[popovertarget]", icon: "sort-precedence", grid: "16x16 in 28px btn", keyboard: "Enter / Esc", description: "Canonical sort-precedence glyph per Compact Table v2.6.0.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] },
  { id: "display-more", role: "button[popovertarget]", icon: "settings", grid: "16x16 in 28px btn", keyboard: "Enter / Esc", description: "Density, 16x16 grid, and More (ellipsis) exports.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] }
];
