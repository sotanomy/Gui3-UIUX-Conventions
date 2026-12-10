import type { Gui3TemplateMetadata } from "../types";

export const metadata: Gui3TemplateMetadata = {
  id: "atlas-templates.codeoss-compact-40px-toolbar",
  slug: "codeoss-compact-40px-toolbar",
  title: "Code-OSS Compact 40px Single-Row Control Bar & 0px-Reflow Popover",
  icon: "filter",
  summary: "Implements Compact React Table v2.6.0: one 40px resting row (28px controls, 16px canonical search/filter/sort-precedence/settings/ellipsis glyphs), 0px header shift on Filter open, and single-line fit at 320px.",
  mwgGuide: "declarative-dialog-popover-control + html (<search>)",
  mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-behaviors/declarative-dialog-popover-control/guide.md",
  ponytailRung: "Rung 3 (Single 40px CSS flex row + popover='auto' eliminates separate filter-strip layout shift)"
};
