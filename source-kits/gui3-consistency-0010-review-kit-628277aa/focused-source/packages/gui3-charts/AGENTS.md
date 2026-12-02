# AGENTS.md — `@gui3/charts` (`N11`)

- **Engine**: Wrap Apache ECharts (`echarts`) through `EChartsHost` and `echarts-options.ts`. Do not build custom chart renderers from scratch or import `@gui3/table`.
- Exercise [COMP-03] against the N01 [workbench measurements](../gui3-standards/contracts/workbench.json) and [desktop checklist](../gui3-standards/contracts/pro-desktop-checklist.json). Cover density, shortened and glyph-only commands in a narrow toolbar, the compact single row and popover displacement.
- For [UI-01] and [UI-02], resolve chart styles in the mounted root's `ownerDocument` and cache by theme signature. Exercise both `canvas` and `svg` across the four N03 theme profiles, including Code-OSS overrides.
- Exercise [MECH-03] with a zero-valued chart ID and a keyboard-triggered tooltip. Anchor the `@gui3/ux-core` `<Portal>` in `trigger.ownerDocument.body` and verify focus after Escape.
