# N08 Tree browser review

The packed N08 alpha.1 Atlas passed its functional and automated accessibility checks in Chromium 158.0.8127.0 and Firefox 146.0.1. Each browser loaded the standalone HTML from disk with networking disabled. Neither made HTTP requests or reported an uncaught page error.

## Interaction and accessibility

- Both engines reported 50,000 visible rows and an initial mounted window of 21. A compact row measured 22 CSS px. End reached the final register, ID 49898. Home returned to the map. Arrow keys, typeahead, Space, Shift ranges and Control selection worked across the bounded DOM.
- Clicking a scrolled tree that had lost focus selected the row under the pointer without jumping back to the old focus. Collapsing the bank moved focus to ID 51000, while the inspector retained selected ID 0. Reopening the bank and choosing Focus selection brought ID 0 back into view. Hiding and restoring the pane revealed the active register. The file and state fixtures consumed the same component.
- Playwright's rendered accessibility snapshot on each engine exposed CONTROL as a selected level-3 treeitem. The hidden treeitem disappeared after collapse, and the inspector continued to expose CONTROL. Chromium's accessibility protocol independently confirmed this transition.
- N13 and axe-core 4.11.0 inspected all four themes at compact, comfortable and touch density in both browsers. All 24 profile scans and the two additional keyboard-opened context-menu scans reported zero WCAG-tagged axe violations. Each of the 24 profile scans also passed the separate N13 structure audit. Forced-colors emulation preserved the selected marker and the independent keyboard focus ring in both engines.
- Tree widths of 320, 360 and 520 CSS px matched their settings without horizontal overflow. Row pitches were 22, 32 and 44 CSS px. The disclosure targets measured 24 × 22, 32 × 32 and 44 × 44 CSS px respectively. The compact native 22-px pitch leaves the project's target-spacing decision open.
- For each of the eight browser/theme pairs, N13 compared two independently opened views and compared a fresh view to its candidate PNG. All comparisons returned zero pixels over the per-channel tolerance of 2, within the 0.1% area limit. The eight reference images in `candidate-baselines/` are developer captures awaiting visual approval.

## Scrolling

Each trajectory ran for 240 consecutive animation frames with the full 50,000-row register map expanded. One trajectory moved four rows per frame and one traversed the full 1,099,674 CSS px scroll range. The benchmark tracked the corresponding virtual row window for every requested change. Frame intervals reflect headless browser scheduling. Event-to-DOM measures scroll event delivery through observation of the newly mounted rows.

| Browser | Trajectory | Mean fps | Frame intervals >25 ms | Maximum interval | Event-to-DOM p95 | Event-to-DOM max |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Chromium 158 | Four rows per frame | 60.00 | 0 | 16.80 ms | 4.40 ms | 17.50 ms |
| Chromium 158 | Full extent | 59.26 | 2 | 50.00 ms | 4.00 ms | 9.50 ms |
| Firefox 146 | Four rows per frame | 60.00 | 0 | 17.20 ms | 5.00 ms | 7.00 ms |
| Firefox 146 | Full extent | 59.49 | 2 | 33.26 ms | 7.00 ms | 15.00 ms |

The benchmark confirmed all 960 requested row windows. Both full-extent runs missed refresh intervals, and one Chromium four-row update exceeded 16 ms. The strict uninterrupted 60 fps acceptance criterion remains open. A physical target-device run, native Code-OSS and screen-reader interaction, integrated N09 editing and visual approval also remain open.

The exact artifact hashes and measurements are in `replay/browser-report.json`. The `qa/` directory contains the locked runner and replay instructions.
