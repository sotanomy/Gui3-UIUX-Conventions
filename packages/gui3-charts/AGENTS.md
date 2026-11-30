# AGENTS.md — `@gui3/charts` (`N11`)

- **Engine**: Wrap Apache ECharts (`echarts`) through `EChartsHost` and `echarts-options.ts`. Do not build custom chart renderers from scratch or import `@gui3/table`.
- **Layout & Geometry (`0.4.1`)**: Keep layout sizing in the parent container. Enforce `40/44/52px` toolbars, `28/32/44px` controls, `<=735px` shortened identity, `<=530px` glyph-only toolbar commands, and a single-row `320x40px` compact header with `0px` popover shift.
- **Tokens & Themes**: Read semantic `--gui3-*` custom properties (honoring Code-OSS `--vscode-*` overrides) from the mounted `.gui3-root` in `ownerDocument`, cache resolved styles by theme signature, and exercise both `canvas` and `svg` renderers across GitHub Light Default, One Dark Pro, High Contrast Light, and High Contrast Dark.
- **Identity & Overlays**: Preserve numeric ID `0` (`id !== null && id !== undefined`). Anchor hover/keyboard tooltips via `@gui3/ux-core` `<Portal>` in `trigger.ownerDocument.body`. Restore focus to the invoking control on `Escape`.
