---
name: gui3-review
description: Review a UI against the GUI3 desktop conventions and say what to fix first, with a verdict. Use for an HTML file, a page URL, TSX or CSS code, a screenshot or image of a UI, or a planned page, when someone asks to review, check, validate, rate, critique or improve it, or asks whether it follows GUI3.
argument-hint: "<file.html|url|file.tsx|image.png>"
---

# GUI3 UI review

The UI to review is: $ARGUMENTS

If that line is empty or still reads `$ARGUMENTS`, take the UI to review from what the user wrote after the command or in their message.

## The GUI3 tools

The measured checks run from a checkout of the GUI3 repository (https://github.com/sotanomy/Gui3-UIUX-Conventions). They need Node 22.13 or newer and nothing installed. Check these two folders in order; the first that exists is called TOOLS below:

1. `tools/conventions` in the workspace, when you are in the GUI3 repository
2. `$GUI3_CONVENTIONS_HOME/tools/conventions`, when the user set that variable to a checkout

If neither exists, or you can't run commands, work from the rules in this skill and say under "Not checked" that the measured checks did not run. Don't clone or install anything unless the user asks. Tell them once that a checkout and `GUI3_CONVENTIONS_HOME` turn the measured checks on.

With TOOLS, run `node TOOLS/ui-review.mjs <target>` and add `--render` for an HTML file or a URL. It prints findings with severities, a machine verdict and, for a screenshot or a rendered page, the screenshots and the visual rubric. Use its findings for step 2 and open every screenshot it lists for step 3. If `--render` stops with "needs Playwright", run it again without `--render` and say the rendered checks did not run. Pasted code goes to a file first (`/tmp/review.html`, `.tsx` or `.css`).

Without TOOLS, do every step below by hand.

Follow these steps in order. Cite only the rule IDs and paths written here or found in the GUI3 sources; never invent a rule or a value.

## 1. Name the input

- **Code** (HTML, CSS, TSX or TS pasted or attached): do step 2.
- **A screenshot or image** of a UI: do step 3.
- **Both**: do steps 2 and 3.
- **A link to a page**: with the tools, run the review with `--render`. Without them, fetch the page's HTML if you can and do step 2 on it, saying you reviewed the source, not the rendered page; ask for a screenshot of the page in a pane about 960 px wide for step 3.
- **A page not built yet**: give the page anatomy (toolbar, data plane, inspector, readout line), Dense density and the five to eight checklist items that matter most for it, each with its "prefer" text. Then stop.

## 2. Check code line by line

Check every item. Record each finding as: severity, where (a line, or "whole file" for something missing), what is wrong, the fix, the rule ID. Also report anything else that breaks a GUI3 rule (for example a label not tied to its control), citing the closest checklist item or law ID named here; mark it minor unless the rule says otherwise.

- **literal-font-size** [major] (page-type-scale, GUI3-LAW-004): Use var(--gui3-font-size-small) (12 px) for labels, cells and toolbars, var(--gui3-font-size) (13 px) for paragraphs. Never below 12 px.
- **raw-color** [major] (GUI3-LAW-004, packages/gui3-standards/docs/appearance.md): Use a palette role such as var(--gui3-editor-fg), var(--gui3-border), var(--gui3-focus-ring) or var(--gui3-error-fg).
- **literal-size** [minor] (GUI3-LAW-004, page-density): Use the geometry role for what the size is for.
- **centred-column** [major] (page-anatomy, GUI3-LAW-001): Let the data plane fill the editor and scroll inside itself; drop the max-width wrapper and auto margins.
- **full-width-button** [major] (command-emphasis): Size the button to its label (padding var(--gui3-space-3) each side) and group it in the page toolbar.
- **utility-css** [major] (page-density, page-type-scale): Write page CSS with --gui3-* roles instead of utility spacing, radius, shadow and text-size classes.
- **card** [major] (density-row-purpose, page-label-column, GUI3-LAW-001): Show records as rows of a table or list at var(--gui3-table-row-height), and group settings as sections with one label column, not as cards with borders and padding.
- **page-heading** [major] (page-anatomy): The editor tab names the page. Start with the page toolbar; section titles are var(--gui3-font-size), semibold.
- **floating-action** [major] (command-emphasis, page-anatomy): Put the command in the page toolbar or a menu; no fixed footer of buttons and no floating action button.
- **iframe** [blocker] (GUI3-LAW-001): Mount the content in the workbench editor; never nest a workbench in an iframe.
- **focus-removed** [blocker] (access-focus): Keep a visible ring: outline: var(--gui3-focus-width) solid var(--gui3-focus-ring) on :focus-visible.
- **id-truthiness** [blocker] (GUI3-LAW-005): 0 is a real ID. Compare with === undefined or === null instead of !id, id ? … or id ||.
- **icon-button-name** [blocker] (access-discovery, packages/gui3-standards/docs/inside-pages.md#controls): Give the icon button an aria-label and a tooltip from the same string.
- **primary-buttons** [major] (packages/gui3-standards/docs/inside-pages.md#controls, command-emphasis): Keep one primary (accent) button per page or dialog, for the commit action; the rest are plain buttons.
- **unknown-token** [major] (GUI3-LAW-004): Use a role that exists in @gui3/tokens; run `tokens` to list them.
- **missing-root** [blocker] (page-density, packages/gui3-tokens/README.md#use-in-a-feature): Put the page inside an element with class gui3-root so the --gui3-* roles resolve.
- **missing-density** [major] (page-density): Set data-gui3-density="dense" on the .gui3-root of a desktop inside page.
- **aesthetic ramps** [minor; a literal drop shadow is major] (aesthetics-spacing-rhythm, aesthetics-corner-radius, aesthetics-type, aesthetics-elevation): literal spacing is one of 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40 px; radius one of 0, 2, 4, 6, 8, 12 px or a circle; font weight 400 or 600; no letter spacing; drop shadows only from an elevation token on overlays.

These are the only token roles that exist. Write fixes with these names, and report any other `--gui3-*` name as unknown-token:

- shell: `--gui3-activity-bar-width`, `--gui3-activity-item-size`, `--gui3-activity-icon-size`, `--gui3-tab-height`, `--gui3-activity-indicator-width`
- layout: `--gui3-sidebar-width`, `--gui3-sidebar-min-width`, `--gui3-view-title-height`, `--gui3-pane-header-height`, `--gui3-status-bar-height`, `--gui3-title-bar-height`, `--gui3-data-line-height`, `--gui3-indent-size`, `--gui3-border-width`, `--gui3-focus-width`, `--gui3-radius-control`, `--gui3-radius-widget`, `--gui3-popover-header-shift`, `--gui3-inspector-width`, `--gui3-splitter-hit-size`, `--gui3-space-1`, `--gui3-space-2`, `--gui3-space-3`, `--gui3-space-4`, `--gui3-space-5`, `--gui3-space-6`, `--gui3-space-8`, `--gui3-label-column-width`, `--gui3-dialog-button-min-width`, `--gui3-menu-min-width`, `--gui3-tooltip-max-width`, `--gui3-ruler-size`
- icon: `--gui3-icon-size`, `--gui3-icon-compact-size`, `--gui3-icon-status-size`
- type: `--gui3-font-size`, `--gui3-font-size-small`, `--gui3-font-size-status`, `--gui3-line-height`, `--gui3-font-ui`, `--gui3-font-mono`, `--gui3-font-icon`
- density: `--gui3-row-height`, `--gui3-table-row-height`, `--gui3-control-height`, `--gui3-action-target-size`, `--gui3-toolbar-height`, `--gui3-table-header-height`
- motion: `--gui3-motion-fast`, `--gui3-motion-enter`, `--gui3-motion-exit`, `--gui3-tooltip-delay`
- layer: `--gui3-z-content`, `--gui3-z-sticky`, `--gui3-z-popover`, `--gui3-z-dialog`, `--gui3-z-tooltip`, `--gui3-elevation-popover`, `--gui3-elevation-dialog`
- palette: `--gui3-editor-bg`, `--gui3-editor-fg`, `--gui3-sidebar-bg`, `--gui3-sidebar-fg`, `--gui3-activity-bg`, `--gui3-activity-fg`, `--gui3-activity-inactive-fg`, `--gui3-activity-active-border`, `--gui3-status-bg`, `--gui3-status-fg`, `--gui3-status-focus-ring`, `--gui3-tab-active-bg`, `--gui3-tab-active-fg`, `--gui3-tab-inactive-bg`, `--gui3-tab-inactive-fg`, `--gui3-title-bg`, `--gui3-title-fg`, `--gui3-border`, `--gui3-muted-fg`, `--gui3-hover-bg`, `--gui3-hover-fg`, `--gui3-selection-bg`, `--gui3-selection-fg`, `--gui3-selection-inactive-bg`, `--gui3-selection-inactive-fg`, `--gui3-focus-ring`, `--gui3-input-bg`, `--gui3-input-fg`, `--gui3-input-border`, `--gui3-button-bg`, `--gui3-button-fg`, `--gui3-button-hover-bg`, `--gui3-link-fg`, `--gui3-widget-bg`, `--gui3-widget-fg`, `--gui3-widget-border`, `--gui3-shadow-color`, `--gui3-error-fg`, `--gui3-warning-fg`, `--gui3-info-fg`, `--gui3-badge-bg`, `--gui3-badge-fg`, `--gui3-success-fg`, `--gui3-disabled-fg`, `--gui3-syntax-keyword-fg`, `--gui3-syntax-string-fg`, `--gui3-syntax-comment-fg`

## 3. Check a screenshot by eye

Answer every item PASS, FAIL or CAN'T TELL; the severity in brackets is what a FAIL costs. For each FAIL, quote what you see.

- Judge only the page inside the editor or view. The workbench chrome around it (title bar, tabs, breadcrumbs, Activity Bar, side bar, status bar) is not the page.
- Judge sizes against the text: a 12 px label sets the scale, and a Dense control or row is about twice its height. Name the reference you used ("status bar about 22 px, so 1x"). If labels look about 24 px tall, the image is at 2x; halve what you read. Say "about" for any size you estimated.
- A page that ships at Compact may keep 28 px controls and 32 px rows (the exception in page-density); call it out, don't fail it.
- In a high-contrast theme every control has an outline: don't fail V8, V11 or V12 for borders.
- Put a visible defect that no item covers (clipped text, overlapping panels) in Findings with the closest rule.

- **V1-anatomy** [major] (page-anatomy). Look at: What sits above the first data row, inside the editor or view (not the workbench title bar, tabs, breadcrumbs, Activity Bar or status bar). Pass when: Only a one-line page toolbar. No page title, introduction, hero, banner or second toolbar row.
- **V2-density** [major] (page-density, density-row-purpose). Look at: The height of fields, buttons and table rows against the 12 px text inside them. Pass when: A field, button or row is about twice the text height (24 px in Dense). No 36 px+ buttons, no airy rows. A page that ships at Compact may keep 28 px controls; note it, don't fail it.
- **V3-records** [major] (layout-data-alignment, layout-forms). Look at: How records and settings are laid out. Pass when: Records are rows of a table, list or tree; settings are rows with one label column. No card or tile per record.
- **V4-commands** [major] (command-emphasis, aesthetics-emphasis). Look at: Buttons: where they are, how wide, how many are filled with the accent colour. This item owns command placement and button styling. Pass when: Commands sit in the page toolbar, a menu or the panel they act on, sized to their labels. At most one accent-filled button. No full-width, floating or sticky-footer buttons.
- **V5-labels** [major] (page-label-column). Look at: Labels in an inspector, panel or form. Pass when: One label column per section; every control starts at the same x; long labels end in an ellipsis.
- **V6-type** [major] (page-type-scale, aesthetics-type). Look at: Text sizes, weights and capitals. Pass when: 12 px for labels and cells, 13 px for paragraphs; nothing larger than the body; two weights; capitals only for 11 px pane headers; no letter spacing.
- **V7-contrast** [major] (access-focus, GUI3-LAW-006). Look at: Text and icons against their background, and any focus ring shown. Pass when: Every label and icon reads clearly; a focused control has a visible 2 px ring.
- **V8-vscode** [major] (aesthetics-source-order). Look at: The whole view, imagined beside the VS Code Explorer and Settings editor. Pass when: It would look as if it shipped with VS Code: flat themed surfaces, thin borders, small corners, one accent.
- **V9-numbers** [minor] (layout-data-alignment). Look at: Numbers, addresses and units in tables and readouts. Pass when: Numbers are right-aligned in a monospace font with even digits; units sit in their own column or after the value.
- **V10-spacing** [minor] (aesthetics-spacing-rhythm). Look at: Gaps between controls, groups and sections. Pass when: Small, even gaps (4–6 px in a group, 8–12 px between groups); no wide empty margins around the content.
- **V11-corners** [minor] (aesthetics-corner-radius). Look at: Corner rounding of fields, buttons, menus and bars. Pass when: 4 px on fields and buttons, 8 px on menus and dialogs, square bars and panes that touch an edge, no pills.
- **V12-depth** [minor] (aesthetics-elevation). Look at: Shadows. Pass when: Only menus, dialogs, hovers and notifications cast a shadow; panels are separated by 1 px borders or a background step.
- **V13-icons** [minor] (aesthetics-icon-label, aesthetics-proportion, access-discovery). Look at: Icons and icon buttons. Pass when: One icon style and one size per group; icon-only buttons are square; an icon and its label share one centre line.
- **V14-alignment** [minor] (aesthetics-alignment). Look at: Left edges in each region and the centre line of the toolbar. Pass when: One start edge per region, indents only for hierarchy; toolbar items share one vertical centre.
- **V15-states** [minor] (density-badges, page-states). Look at: Badges, chips, empty, loading and error states. Pass when: Badges only for changing state (Modified, 3 errors); an empty or failed state is one line with its command, and the toolbar stays.

## 4. Decide the verdict

- Any blocker finding: **FAIL**.
- Any major finding, or a major rubric item that is FAIL: **NEEDS WORK**.
- Only minor findings or minor rubric FAILs: **PASS WITH NOTES**.
- Nothing failed: **PASS**. This means the checks found nothing, not that the page is right.
- CAN'T TELL never counts as a FAIL.

## 5. Write the report in this shape

1. `Verdict: <verdict>.` and one sentence with the main reason.
2. **Fix first**: at most five changes, blockers first, then majors, then minors if slots are left. Each is the change written with its token role (`var(--gui3-control-height)`, "24 px in Dense"), the rule ID and where. One change may fix several findings (for example "rebuild as rows with one label column" fixes cards, the heading and the centred column). For code, show the corrected code for the most important change when it fits in about 25 lines.
3. **Findings**: a table with Severity, Where, Problem, Rule. One row per check, with every line it hit. The Rule column holds the checklist, law or doc IDs in parentheses above, not the check name. Leave the table out when there are no findings.
4. **Visual rubric** (screenshots only): all fifteen items, one line each.
5. **Not checked**: keyboard only: Tab order, arrow keys in lists, Escape and focus return (access-focus, navigation-hierarchy); a 320 px pane and 400% zoom (resize-data-plane); dark and high-contrast themes (aesthetics-source-order); a long translated label (page-label-column); loading, empty and failed states that are not on screen (page-states). Drop what the input already shows (a 320 px screenshot shows the narrow pane).

Recommend the desktop direction only: dense rows, small exact controls, a label column, commands in the toolbar. Never recommend bigger buttons, cards, hero headings, a centred column or more whitespace.

