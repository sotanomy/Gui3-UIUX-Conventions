# AGENTS.md — N13: gui3-qa (`@gui3/qa`)

- **Node Identity**: `N13` (`gui3-qa` / `@gui3/qa`), Wave 2, Gate `M4`, `deliveryIndependent: true`.
- **Graph Links**: `runtime: ["N05", "N06"]`, `peer: []`, `dev: ["N04"]`, `registry: null`.
- **Ponytail Standard**: Zero speculative abstractions, zero external runtime dependencies in core Node verifiers, strict `.gui3-root` CSS scoping, zero raw hex/px literals in `src/styles.css`, and only canonical N02 icon slugs via `@gui3/ux-core` and controls via `@gui3/primitives`.
- **Normative Requirements**:
  - `QA-REQ-001`: Fail CI on any WCAG 2.2 AA violation (`>= 4.5:1` text contrast, `>= 3.0:1` non-text/focus indicator contrast, zero accessible-name or ARIA role errors). Surface N06 `PRM-REQ-004` (`disabled-fg` on `editor-bg`: `2.17:1` light / `3.35:1` dark) explicitly as an open Wave M3 policy item.
  - `QA-REQ-002`: Verify `0px` popover header shift (`--gui3-popover-header-shift: 0px`), `320x40px` compact single-row ribbon, `736/735px` and `531/530px` toolbar breakpoints, and host chrome invariance across density transitions.
  - `QA-REQ-003`: Execute deterministic Light+ and Dark+ visual regression checks with the offline N02 `.woff2` font from `@gui3/icons` (`< 0.1%` pixel area drift).
  - `QA-REQ-004`: Honest Scope Reporting — strictly separate standalone browser runs, secondary browser `Window` (`window.open`) document-isolation runs, and native Code-OSS Electron (`ICommandService` / `AuxiliaryWindow`) host runs.
  - `QA-REQ-005`: Local smoke conformance suite must complete in `< 30s` wall-clock time.
- **Distribution Notice**: `@gui3/icons/fonts/custom-icons.woff2` (the single N02 authority) carries the full atlas (1,228 commercial-OSS + 72 internal-marvell glyphs) for deterministic offline QA visual rendering; commercial redistribution must restrict to `@gui3/ux-core/icons/commercial` or commercial-tier subsets per `THIRD-PARTY-NOTICES.md`.
