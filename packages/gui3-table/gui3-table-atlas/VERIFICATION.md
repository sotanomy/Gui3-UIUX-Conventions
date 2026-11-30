# Table Atlas 2.7.3 verification

The active 2.7.2 Drive release and Sites checkout shared the same Table Atlas workbench source. This release retains 13 focused recipes, the configured feature builder, the original TanStack package names, and the foundation starter.

| Check | Result |
| --- | --- |
| React build and TypeScript | Passed |
| Configured copied TSX and packaged entry | Preserved selected appearance, search, status, visibility, column order, pinning, widths, view density and wrapping |
| Chromium and Firefox, opened from file | Four N03 profiles, persistent theme/density, and row heights of 32, 36, 44 px passed |
| Default builder, desktop, each profile | axe-core WCAG 2 A/AA and 2.1 A/AA rules reported zero violations in both browsers |
| Checkbox, row inspector and focus return | Selecting one record and opening another retained the first selection. Closing restored the second row trigger |
| Responsive shell and CompactCommandBar | No horizontal overflow at widths of 1440, 768, 520, 360 and 320 px with Touch density |
| Virtual sensor matrix | Density changes matched rendered and virtual heights across 12,000 records. Jumped to row 9,001 and band 50 |
| Browser errors and external loading | Zero page errors and zero HTTP requests during the tested offline workflows |
| Published recipe archives | 14 local npm packages imported and server-rendered with High Contrast Light and Touch. Each archive includes the original theme license notices |

The browser checks cover the builder and virtual matrix workflows listed above. Historical design review HTML and recipe baseline snapshots document earlier design states.

From the source folder, run `npm ci`, `npm run build`, and `npm run test:live-table`. The README describes how to run `qa/check-appearance.cjs` with each browser. Generate the fourteen private npm packages with `node scripts/export-packages.mjs ../react`.
