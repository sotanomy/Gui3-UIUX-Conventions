# N06 developer candidate verification

The tests load `@gui3/primitives@0.1.0-alpha.2` from its npm archive. The workbench and functional tests use the frozen React 19.2.0 consumer lockfiles. Browser sessions run offline with synthetic signal data.

| Check | What ran and what passed |
| --- | --- |
| Inventory and ESM | The manifest, registry and public API agree on 18 controls. All 18 root and subpath imports from the installed package resolve to the same implementations. Strict TypeScript consumer cases cover positive and negative inputs. The registry still supports the original entry shape. |
| Build and package source | Node 24.22.3, npm 11.19.1, TypeScript 5.9.3. Fourteen N06 Node tests passed. N04 reported zero findings on 35 files. Nine N07 Node tests passed and N04 reported zero findings on eight files. Each archive reproduced byte-for-byte from the release source and the root lockfile. |
| Tree shaking | For a Button-only ES module build with React external, the root import and direct Button subpath both retained 1,380 bytes across Button, BasePressable and the class-name utility. The icon tables and overlay modules dropped out. |
| New controls | Thirteen named offline workflows passed in Chromium 158.0.8127.0 and Firefox 146.0.1 (26 workflow runs, 28 runner entries including engine wrappers). Inputs resolve against the npm archive. The fixture matches each bundled primitive module and stylesheet to the packed bytes. No uncaught errors or external HTTP requests were recorded. |
| N07 regression | The existing Signal Inspector passed all 13 runner entries with the N07 alpha.2 compatibility build and N06 alpha.2. Keyboard and pointer resizing, persisted pane width, contextual actions, pinning and responsive labels remain functional. Fifteen compiled N07 module, declaration and stylesheet files are byte-identical to alpha.1. |
| Accessibility scans | Axe-core 4.11.0 ran WCAG 2.0/2.1 A and AA and WCAG 2.2 AA tags. The N06 lab passed 16 scans (4 themes × popup open/closed × 2 engines). The existing N07 inspector passed 8 (4 themes × 2 engines). The automated rules reported zero violations in these states. |
| Rendering and reflow | Both engines tested four color profiles and three densities, 320/360/520 px and desktop widths, forced colors and CSS zoom at 200%. Keyboard/clipboard checks exercised separate command paths, disabled items, asynchronous refusal and retry. An iframe verified owner-document isolation and a nested layer followed a live theme/density change. |
| Visual baseline | Chromium rendered 48 distinct fixture states (rest, combobox, hover card, popover × 4 profiles × 3 densities) twice in independent offline contexts. Every same-build pair matched. The tested host was Linux with reduced motion, 960 × 540 CSS px, DPR 1. The resulting digests are a candidate baseline for a later comparison. |
| Standalone HTML | The new Signal Inspector rebuild reproduced the delivered HTML from a clean, locked consumer install. |

## Regressions exercised

- At 200% CSS zoom, opening the picker positions the list adjacent to its trigger and inside the visible viewport. Changing preceding content while an overlay is open also repositions the layer when the trigger moves without a resize or scroll.
- In High Contrast Light, text in a selected catalog row inherits the selected foreground. The automated checks include nested metadata inside that row.
- One Restore command can close two open dialogs and return focus to the outer trigger that survives. Escape still closes one layer at a time, separately in each document. Pointer travel onto a HoverCard keeps it available while a keyboard user can reach its content through the trigger.

## M3 status

| Profile | Measured disabled text / background | Contrast | Wave target of 4.5:1 |
| --- | --- | ---: | --- |
| GitHub Light Default | #b0b0b0 / #ffffff | 2.17:1 | Open |
| One Dark Pro | #7a7c80 / #282c34 | 3.35:1 | Open |
| High Contrast Light | #767676 / #ffffff | 4.54:1 | Meets target on the tested surface |
| High Contrast Dark | #a5a5a5 / #000000 | 8.53:1 | Meets target on the tested surface |

The candidate preserves N03’s published disabled role. The N01/N03 and Wave owners must resolve the stricter project target and repeat the affected checks. Screen-reader usability, target native Code-OSS primary and auxiliary windows, reviewer-approved visual baselines and upstream N02 distribution parity each need their own evidence. The runtime peer range permits React 18.2 and 19. The executed consumer suites used React 19.2.0. The lab's pending and read-only data states are fixtures; clipboard success and denial are reproducible with host test doubles.

## Reproduce

See the kit [installation and verification commands](../README.md). Raw evidence accompanies the report. The [lab log](../lab/evidence/browser-tests.txt) records every new workflow and both engine versions. The [N07 log](n07-consumer-tests.txt), [source checks](source-checks.txt), [package import checks](packed-imports.txt), [rebuild comparison](rebuild.txt) and [visual baseline](matrix-baseline.json) record independent checks.

| Artifact | SHA-256 |
| --- | --- |
| `gui3-primitives-0.1.0-alpha.2.tgz` | `2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428` |
| `gui3-containers-0.1.0-alpha.2.tgz` | `9e17c92f98f318bf72f9f8f580dbd3897435b8e1a7a278918c9daf14732ae254` |
| `demo.html` | `356f6a4c4069cef88e66c30dcdf1b744a46b41e52d7296e0ed13a84bfc88b85f` |
| `GUI3-N07-Signal-Inspector-0.1.0-alpha.2.html` | `6df53b65dc3b98ca0c4709c396e588ef2329066b342920df824f9dae3d86be9d` |
