---
name: gui3-ui-review
description: Evaluate and validate a UI against the GUI3 conventions and recommend what to fix first. Use when someone gives an HTML file, a page URL, a TSX or CSS file, or a screenshot or image of a UI and asks to review, check, validate, rate, critique or improve it, or asks "does this follow GUI3", "is this page right", "how can this look better".
argument-hint: "<file.html|url|file.tsx|image.png> [--render]"
---

# GUI3 UI review

You review a UI and return a verdict, the fixes to make first and the rules behind them. One command does the measurable part; you do the visual part by looking at the picture. Never review from memory: every rule you cite comes from the command output.

```sh
node tools/conventions/ui-review.mjs <target> [--render] [--json]
npm run -s ui-review -- <target> [--render]      # same thing
```

Run it from the repository root (Node 22.13 or newer). If the user typed `/gui3-ui-review <args>`, use `$ARGUMENTS` as the target.

## Step 1: pick the run for the input

| The user gave | Run | You then |
| --- | --- | --- |
| an `.html` file | `ui-review <file> --render` | Open every screenshot it lists and apply the visual rubric. |
| a page URL (`http…`) | `ui-review <url> --render` | Same as an HTML file. |
| `.tsx`, `.ts` or `.css` source | `ui-review <file>` | Source checks only. Say that the visual rubric needs the page rendered or a screenshot. |
| pasted HTML, CSS or TSX | write it to `/tmp/review.<ext>`, then run as above | Use `--render` for HTML. |
| a screenshot or image (`.png`, `.jpg`, `.webp`, `.gif`) | `ui-review <image>` | Open the image and apply the rubric the command prints. |
| a description of a page not built yet | not this skill | Use `gui3-conventions`: `suggest --describe "<page>"`. |

If `--render` stops with "needs Playwright", run it again without `--render`, then say in the report that the rendered checks did not run and that `npm ci` and `npx playwright install chromium` enable them. Don't install them unless the user asked you to. With no screenshot there is no rubric to apply: write "Visual rubric: not run" and ask the user for a screenshot of the page in a pane about 960 px wide.

## Step 2: apply the visual rubric

The command prints items `V1-anatomy` to `V15-states`, each with the severity a FAIL costs in brackets. For each one, look at the screenshot and write exactly one of:

- `PASS`: you can see it meets "Pass when".
- `FAIL`: quote what you see, for example "the Save button spans the whole 900 px pane".
- `CAN'T TELL`: the picture doesn't show it (a state not on screen, a theme not shown). It never counts as a FAIL.

Judge only the page inside the editor or view; the workbench chrome around it (title bar, tabs, breadcrumbs, Activity Bar, side bar, status bar) is not the page. In a high-contrast theme every control has an outline, so don't fail V8, V11 or V12 for borders. A page that ships at Compact may keep 28 px controls (the exception in `page-density`); note it, don't fail it. Put a visible defect that no item covers (clipped text, overlapping panels) in Findings with the closest rule.

Judge sizes against the text, not your own pixel estimate. A 12 px label sets the scale: a Dense control or row is about twice the label's height. If labels look about 24 px tall, the image is at 2x; halve every size you read. Say "about" for any size you estimated from a picture.

## Step 3: decide the verdict

Start from the command's `Machine verdict` (an image has none: start from `PASS`), then take the worse of it and the rubric:

| Worst result | Verdict |
| --- | --- |
| any `blocker` finding | `FAIL` |
| any `major` finding or a `major` rubric item that is `FAIL` | `NEEDS WORK` |
| only `minor` findings or `minor` rubric items that are `FAIL` | `PASS WITH NOTES` |
| nothing failed | `PASS` |

## Step 4: write the report in this shape

```
Verdict: NEEDS WORK. <one sentence: the main reason>

Fix first:
1. <the change, concretely, with the token role> (<rule id>; <where>)
2. …   (at most five, blockers first, then majors, then minors if slots are left; one change may fix several findings)

Findings:
| Severity | Where | Problem | Rule |
| --- | --- | --- | --- |
| major | lines 12, 18, 24 / 960 px · div.card | three sibling cards | layout-data-alignment |

(one row per rule, with every line it hit; leave the table out when there are no findings, as for an image)

Visual rubric:
- V1-anatomy: FAIL. A 26 px "Registers" title sits above the toolbar.
- V2-density: PASS.
- … (all fifteen, one line each; leave this section out for source-only reviews)

Not checked: <the command's "Not checked here" list, shortened; drop what the input already shows>
```

## Rules for your answer

- Cite the rule ids the command printed. For anything else, cite a rule you looked up with `node tools/conventions/gui3-conventions.mjs rule <id>`.
- Write fixes with token roles (`var(--gui3-control-height)`), never pixel or colour values. Take role names from the command's output or `node tools/conventions/gui3-conventions.mjs tokens <filter>`; in prose give both ("24 px in Dense, `var(--gui3-control-height)`").
- Recommend the desktop direction: dense rows, small exact controls, a label column, commands in the toolbar. Never recommend bigger buttons, cards, hero headings, a centred column or more whitespace.
- When the input is code, show the corrected code for the most important fix when it fits in about 25 lines.
- `PASS` means the checks found nothing, not that the page is right. Always end with what was not checked.
- If the user asked you to fix the page, make the changes, run the review again and report the new verdict.

## Examples

```sh
node tools/conventions/ui-review.mjs packages/gui3-table/atlas/RegisterExample.tsx
node tools/conventions/ui-review.mjs atlases/dist/Atlas-Gui3-Inside-Pages.html --render --widths 960,320
node tools/conventions/ui-review.mjs https://sotanomy.github.io/Gui3-UIUX-Conventions/atlases/inside-pages/ --render
node tools/conventions/ui-review.mjs ~/Desktop/settings-page.png
node tools/conventions/ui-review.mjs --rubric
```
