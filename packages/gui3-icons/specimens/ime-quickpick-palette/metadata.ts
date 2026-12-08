import type { Gui3TemplateMetadata } from "../types";

export const metadata: Gui3TemplateMetadata = {
  "slug": "ime-quickpick-palette",
  "title": "IME-Safe Top-Layer <dialog> QuickPick",
  "icon": "search",
  "summary": "Modal <dialog closedby='any'> QuickPick enclosed in <search> with isComposing || keyCode === 229 guard.",
  "mwgGuide": "ime-safe-enter-submit + animate-to-from-top-layer",
  "mwgUrl": "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/forms/ime-safe-enter-submit/guide.md",
  "ponytailRung": "Rung 3 (<dialog closedby='any'> deletes custom focus-trap & backdrop JS)",
  "id": "atlas-templates.ime-quickpick-palette"
};
