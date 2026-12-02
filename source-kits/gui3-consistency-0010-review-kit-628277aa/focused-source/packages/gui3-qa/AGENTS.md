# AGENTS.md — N13: gui3-qa (`@gui3/qa`)

- **Node Identity**: `N13` (`gui3-qa` / `@gui3/qa`), Wave 2, Gate `M4`, `deliveryIndependent: true`.
- **Graph Links**: `runtime: ["N05", "N06"]`, `peer: []`, `dev: ["N04"]`, `registry: null`.
- Core Node verifiers require no external runtime dependencies. Apply [UI-01] and [UI-02] to `src/styles.css`. Resolve N02 icon slugs through `@gui3/ux-core` and [COMP-01] through `@gui3/primitives`.
- **Normative Requirements**:
  - For `QA-REQ-001` use the [contrast and accessibility checks](tests/qa.test.mjs). Surface the recorded N06 `PRM-REQ-004` disabled-color readings and their open Wave M3 policy decision.
  - For `QA-REQ-002` exercise header shift, narrow toolbar breakpoints, the compact single-row ribbon and host chrome across density transitions against the [geometry verifier](src/geometry.ts).
  - For `QA-REQ-003` retain paired light and dark screenshots with offline local N02 `.woff2` fonts. Identify Light+ and Dark+ host baselines by name and record the actual N03 profile for standalone runs. The [visual diff](src/visual.ts) owns the pixel-drift calculation.
  - For `QA-REQ-004` apply [OUT-02] with distinct results for standalone browser, secondary browser `Window` document isolation and native Code-OSS Electron (`ICommandService` / `AuxiliaryWindow`).
  - For `QA-REQ-005` record the smoke duration and budget from the [reporter](src/report.ts).
- **Distribution Notice**: `fonts/custom-icons.woff2` mirrors the full N02 6.5.0/6.5.1 atlas (1,228 commercial-OSS + 72 internal-marvell glyphs) for deterministic offline QA visual rendering; commercial redistribution must restrict to `@gui3/ux-core/icons/commercial` or commercial-tier subsets per `THIRD-PARTY-NOTICES.md`.
