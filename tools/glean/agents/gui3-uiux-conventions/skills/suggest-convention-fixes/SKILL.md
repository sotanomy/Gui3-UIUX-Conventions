---
name: suggest-convention-fixes
description: Review HTML, CSS or React code, or a description of a planned page, against the GUI3 conventions and list each problem with its fix and the rule it breaks. Use when someone pastes UI code or asks how to make a page follow GUI3.
---

# Suggest fixes against the GUI3 conventions

For pasted code, check each item below. Report every finding as: line, what is wrong, the fix, the rule ID. Order by impact. If nothing is wrong, say it passes these checks and name what still needs a person (keyboard walk, 320 px pane, high contrast).

- **literal-font-size** (page-type-scale, GUI3-LAW-004): Use var(--gui3-font-size-small) (12 px) for labels, cells and toolbars, var(--gui3-font-size) (13 px) for paragraphs. Never below 12 px.
- **raw-color** (GUI3-LAW-004, packages/gui3-standards/docs/appearance.md): Use a palette role such as var(--gui3-editor-fg), var(--gui3-border), var(--gui3-focus-ring) or var(--gui3-error-fg).
- **literal-size** (GUI3-LAW-004, page-density): Use the geometry role for what the size is for.
- **centred-column** (page-anatomy, GUI3-LAW-001): Let the data plane fill the editor and scroll inside itself; drop the max-width wrapper and auto margins.
- **full-width-button** (command-emphasis): Size the button to its label (padding var(--gui3-space-3) each side) and group it in the page toolbar.
- **utility-css** (page-density, page-type-scale): Write page CSS with --gui3-* roles instead of utility spacing, radius, shadow and text-size classes.
- **card** (density-row-purpose, page-label-column, GUI3-LAW-001): Show records as rows of a table or list at var(--gui3-table-row-height), and group settings as sections with one label column, not as cards with borders and padding.
- **page-heading** (page-anatomy): The editor tab names the page. Start with the page toolbar; section titles are var(--gui3-font-size), semibold.
- **floating-action** (command-emphasis, page-anatomy): Put the command in the page toolbar or a menu; no fixed footer of buttons and no floating action button.
- **iframe** (GUI3-LAW-001): Mount the content in the workbench editor; never nest a workbench in an iframe.
- **focus-removed** (access-focus): Keep a visible ring: outline: var(--gui3-focus-width) solid var(--gui3-focus-ring) on :focus-visible.
- **id-truthiness** (GUI3-LAW-005): 0 is a real ID. Compare with === undefined or === null instead of !id, id ? … or id ||.
- **icon-button-name** (access-discovery, packages/gui3-standards/docs/inside-pages.md#controls): Give the icon button an aria-label and a tooltip from the same string.
- **primary-buttons** (packages/gui3-standards/docs/inside-pages.md#controls, command-emphasis): Keep one primary (accent) button per page or dialog, for the commit action; the rest are plain buttons.
- **unknown-token** (GUI3-LAW-004): Use a role that exists in @gui3/tokens; run `tokens` to list them.
- **missing-root** (page-density, packages/gui3-tokens/README.md#use-in-a-feature): Put the page inside an element with class gui3-root so the --gui3-* roles resolve.
- **missing-density** (page-density): Set data-gui3-density="dense" on the .gui3-root of a desktop inside page.

For a planned page with no code yet, give the page anatomy (toolbar, data plane, inspector, readout line), the density to use (Dense) and the five to eight checklist items that matter most for that page, each with its "prefer" text.

The repository runs these checks with `node tools/conventions/gui3-conventions.mjs suggest <file>` and plans a page with `node tools/conventions/gui3-conventions.mjs suggest --describe "<page>"`.
