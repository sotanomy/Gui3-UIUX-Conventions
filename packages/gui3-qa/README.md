# @gui3/qa (`N13 · gui3-qa`)

Dual-mode conformance harness, 48-profile token verifier, WCAG 2.2 AA contrast and ARIA validator, zero-shift geometry checker, offline `.woff2` visual diff engine, and Honest Scope reporter for the GUI3 workbench ecosystem.

## Architecture & Exports

| Subpath | Responsibility | Normative Gate |
| --- | --- | --- |
| `@gui3/qa` | Barrel export of all verification modules and types | `M4` |
| `@gui3/qa/matrix` | 48 N03 token combinations (`4 themes × 3 densities × 2 rail × 2 tab`), axis decoupling & `0ms` reduced motion | `STD-REQ-004`, `TOK-REQ-006`, `TOK-REQ-008` |
| `@gui3/qa/contrast` | WCAG 2.2 AA `>= 4.5:1` text & `>= 3.0:1` indicator contrast engine + `PRM-REQ-004` policy tracking | `QA-REQ-001` |
| `@gui3/qa/geometry` | `0px` popover header shift, `320×40px` compact ribbon, `736/735` & `531/530` toolbar breakpoints, M5 split bounds | `QA-REQ-002` |
| `@gui3/qa/a11y` | Accessible name & ARIA parent-child role auditor + browser DOM collector | `QA-REQ-001` |
| `@gui3/qa/visual` | Pure-Node PNG decoder & pixel-diff verifier (`< 0.1%` drift threshold) with offline N02 `.woff2` assets | `QA-REQ-003` |
| `@gui3/qa/host` | Code-OSS `ICommandService` bridge (`ui.inspect`, `engine.execute`), Escape focus restoration, `gui3InputFocus` firewall | `M4`, `BRG-REQ-003` |
| `@gui3/qa/browser` | Playwright + `axe-core` WCAG 2.2 AA (`wcag2a..wcag22aa`) page driver | `QA-REQ-001`, `QA-REQ-003` |
| `@gui3/qa/report` | Honest Scope JSON & Markdown conformance reporter (`< 30s` smoke budget) | `QA-REQ-004`, `QA-REQ-005` |
| `@gui3/qa/fixtures` | Portable React conformance subject consuming `@gui3/ux-core` (N05) and `@gui3/primitives` (N06) | `R1–R10` |

## CLI Usage

```sh
npx gui3-qa matrix
npx gui3-qa contrast --registry ../gui3-tokens/registry/tokens.registry.json
npx gui3-qa visual-diff --baseline evidence/light-plus-baseline.png --candidate evidence/light-plus-run2.png
npx gui3-qa report --input evidence/summary-input.json --markdown evidence/RESULTS.md
```

## Licensing & Font Restriction Notice

Since GUI3 v0.10.0 the QA font is `@gui3/icons/fonts/custom-icons.woff2` (N02 6.5.2, GUI3-LAW-003: this package keeps no copy), used for deterministic offline visual regression testing (`QA-REQ-003`). It includes all 1,300 codepoints (1,228 commercial-tier OSS records and 72 internal Marvell records). Keep internal artwork scoped to internal QA and authorized builds; use `@gui3/ux-core/icons/commercial` for external commercial redistribution. See `THIRD-PARTY-NOTICES.md` and `notices/`.
