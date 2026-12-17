// The rules a GUI3 UI review applies: severities for suggest's source checks, the checks measured in a rendered
// page and the visual rubric for screenshots. No imports, so the conventions command (Glean folder) and
// ui-review.mjs can both read it. Tests resolve every ref, so a renamed checklist item breaks the build.

/** Source rules from `suggest`, with the severity a review gives them. */
export const SOURCE_SEVERITY = {
  "missing-root": "blocker", iframe: "blocker", "focus-removed": "blocker", "icon-button-name": "blocker", "id-truthiness": "blocker",
  card: "major", "centred-column": "major", "full-width-button": "major", "page-heading": "major", "floating-action": "major",
  "primary-buttons": "major", "utility-css": "major", "unknown-token": "major", "raw-color": "major", "literal-font-size": "major",
  "missing-density": "major", "literal-size": "minor",
};

/** Rules measured in the rendered page. Each names the checklist items, laws or sections it enforces. */
export const RENDER_RULES = [
  { id: "render-page-scroll", severity: "blocker", refs: ["resize-data-plane", "page-anatomy"], fix: "The whole page scrolls sideways. Let the data plane own horizontal overflow (overflow: auto on the table or canvas) and let the toolbar overflow into More." },
  { id: "render-focus", severity: "blocker", refs: ["access-focus"], fix: "Show a ring on keyboard focus: outline: var(--gui3-focus-width) solid var(--gui3-focus-ring) on :focus-visible." },
  { id: "render-control-height", severity: "major", refs: ["page-density", "GUI3-LAW-004"], fix: "Fields, selects and text buttons are var(--gui3-control-height) high (24 px in Dense)." },
  { id: "render-row-height", severity: "major", refs: ["density-row-purpose", "page-density"], fix: "Single-line interactive rows are var(--gui3-table-row-height) (24 px in Dense); tree rows var(--gui3-row-height)." },
  { id: "render-toolbar", severity: "major", refs: ["page-anatomy", "layout-split-toolbar"], fix: "The page toolbar is one line, var(--gui3-toolbar-height) high; extra commands overflow into More instead of wrapping." },
  { id: "render-font-size", severity: "major", refs: ["page-type-scale"], fix: "Text is var(--gui3-font-size-small) (12 px) or var(--gui3-font-size) (13 px); nothing smaller." },
  { id: "render-heading", severity: "major", refs: ["page-anatomy", "page-type-scale"], fix: "No text larger than the 13 px body: the editor tab names the page; section titles are 13 px semibold." },
  { id: "render-full-width-button", severity: "major", refs: ["command-emphasis"], fix: "Size each button to its label and put commands in the page toolbar or a menu." },
  { id: "render-accent", severity: "major", refs: ["aesthetics-emphasis", "command-emphasis"], fix: "At most one accent-filled button in the view, for the commit action; the rest are plain buttons." },
  { id: "render-shadow", severity: "major", refs: ["aesthetics-elevation"], fix: "Drop shadows only on menus, dialogs, hovers and notifications; separate in-flow surfaces with a 1 px border." },
  { id: "render-card", severity: "major", refs: ["layout-data-alignment", "layout-forms"], fix: "Show records as rows of a table or list, and settings as rows with one label column, not as bordered cards." },
  { id: "render-centred-column", severity: "major", refs: ["page-anatomy"], fix: "Let the data plane fill the editor; drop the maximum width and auto margins." },
  { id: "render-pill", severity: "major", refs: ["aesthetics-corner-radius"], fix: "Buttons and fields use var(--gui3-radius-control) (4 px), not a pill shape." },
  { id: "render-icon-target", severity: "minor", refs: ["aesthetics-proportion", "density-target"], fix: "An icon-only button is a square of var(--gui3-action-target-size) (24 px in Dense)." },
  { id: "render-radius", severity: "minor", refs: ["aesthetics-corner-radius"], fix: "Corners come from the ramp: 0, 2, 4, 6, 8 or 12 px, or a circle for a badge." },
  { id: "render-weight", severity: "minor", refs: ["aesthetics-type"], fix: "Two weights only, 400 and 600, and the font's own letter spacing." },
  { id: "render-page-scroll-y", severity: "minor", refs: ["page-anatomy"], fix: "The page itself does not scroll; the data plane scrolls inside itself under a fixed toolbar." },
  { id: "render-a11y", severity: "major", refs: ["GUI3-LAW-006", "access-discovery"], fix: "Fix the accessibility violation axe reports (its help text says how)." },
];

/**
 * What a reviewer checks by eye in a screenshot or a rendered page. Machine checks can't judge these from pixels,
 * so the skill has the model (or a person) answer each one with pass, fail or can't tell.
 */
export const VISUAL_RUBRIC = [
  { id: "V1-anatomy", severity: "major", refs: ["page-anatomy"], look: "What sits above the first data row, inside the editor or view (not the workbench title bar, tabs, breadcrumbs, Activity Bar or status bar).", pass: "Only a one-line page toolbar. No page title, introduction, hero, banner or second toolbar row." },
  { id: "V2-density", severity: "major", refs: ["page-density", "density-row-purpose"], look: "The height of fields, buttons and table rows against the 12 px text inside them.", pass: "A field, button or row is about twice the text height (24 px in Dense). No 36 px+ buttons, no airy rows. A page that ships at Compact may keep 28 px controls; note it, don't fail it." },
  { id: "V3-records", severity: "major", refs: ["layout-data-alignment", "layout-forms"], look: "How records and settings are laid out.", pass: "Records are rows of a table, list or tree; settings are rows with one label column. No card or tile per record." },
  { id: "V4-commands", severity: "major", refs: ["command-emphasis", "aesthetics-emphasis"], look: "Buttons: where they are, how wide, how many are filled with the accent colour. This item owns command placement and button styling.", pass: "Commands sit in the page toolbar, a menu or the panel they act on, sized to their labels. At most one accent-filled button. No full-width, floating or sticky-footer buttons." },
  { id: "V5-labels", severity: "major", refs: ["page-label-column"], look: "Labels in an inspector, panel or form.", pass: "One label column per section; every control starts at the same x; long labels end in an ellipsis." },
  { id: "V6-type", severity: "major", refs: ["page-type-scale", "aesthetics-type"], look: "Text sizes, weights and capitals.", pass: "12 px for labels and cells, 13 px for paragraphs; nothing larger than the body; two weights; capitals only for 11 px pane headers; no letter spacing." },
  { id: "V7-contrast", severity: "major", refs: ["access-focus", "GUI3-LAW-006"], look: "Text and icons against their background, and any focus ring shown.", pass: "Every label and icon reads clearly; a focused control has a visible 2 px ring." },
  { id: "V8-vscode", severity: "major", refs: ["aesthetics-source-order"], look: "The whole view, imagined beside the VS Code Explorer and Settings editor.", pass: "It would look as if it shipped with VS Code: flat themed surfaces, thin borders, small corners, one accent." },
  { id: "V9-numbers", severity: "minor", refs: ["layout-data-alignment"], look: "Numbers, addresses and units in tables and readouts.", pass: "Numbers are right-aligned in a monospace font with even digits; units sit in their own column or after the value." },
  { id: "V10-spacing", severity: "minor", refs: ["aesthetics-spacing-rhythm"], look: "Gaps between controls, groups and sections.", pass: "Small, even gaps (4–6 px in a group, 8–12 px between groups); no wide empty margins around the content." },
  { id: "V11-corners", severity: "minor", refs: ["aesthetics-corner-radius"], look: "Corner rounding of fields, buttons, menus and bars.", pass: "4 px on fields and buttons, 8 px on menus and dialogs, square bars and panes that touch an edge, no pills." },
  { id: "V12-depth", severity: "minor", refs: ["aesthetics-elevation"], look: "Shadows.", pass: "Only menus, dialogs, hovers and notifications cast a shadow; panels are separated by 1 px borders or a background step." },
  { id: "V13-icons", severity: "minor", refs: ["aesthetics-icon-label", "aesthetics-proportion", "access-discovery"], look: "Icons and icon buttons.", pass: "One icon style and one size per group; icon-only buttons are square; an icon and its label share one centre line." },
  { id: "V14-alignment", severity: "minor", refs: ["aesthetics-alignment"], look: "Left edges in each region and the centre line of the toolbar.", pass: "One start edge per region, indents only for hierarchy; toolbar items share one vertical centre." },
  { id: "V15-states", severity: "minor", refs: ["density-badges", "page-states"], look: "Badges, chips, empty, loading and error states.", pass: "Badges only for changing state (Modified, 3 errors); an empty or failed state is one line with its command, and the toolbar stays." },
];

/** What a picture or a single render cannot show; every report names these as not checked. */
export const NOT_CHECKABLE = [
  "keyboard only: Tab order, arrow keys in lists, Escape and focus return (access-focus, navigation-hierarchy)",
  "a 320 px pane and 400% zoom (resize-data-plane), unless --render ran at 320 px",
  "dark and high-contrast themes (aesthetics-source-order)",
  "a long translated label (page-label-column)",
  "loading, empty and failed states that are not on screen (page-states)",
];
