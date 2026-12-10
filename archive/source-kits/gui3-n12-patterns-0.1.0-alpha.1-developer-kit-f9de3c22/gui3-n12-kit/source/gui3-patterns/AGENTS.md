# AGENTS.md — N12 `@gui3/patterns`

- **Node**: `N12` (`gui3-patterns`, `@gui3/patterns`)
- **Gate**: `M7` (Open — Iteration 0004 stages the first `MasterDetail` Dev candidate `@gui3/patterns@0.1.0-alpha.1`; remaining 7 canonical recipes and full M7 CLI/host/AT gates remain open).
- **Composition Discipline (`PAT-REQ-001`)**: Compose only public exports of `@gui3/containers@0.1.0-alpha.3`, `@gui3/tree@0.1.0-alpha.1`, `@gui3/forms@0.1.0-alpha.1`, `@gui3/table@0.1.0-alpha.2`, and `@gui3/charts@0.1.0` (`@gui3/charts/LineChart`). Keep `@gui3/table` and `@gui3/charts` engines decoupled and unmodified.
- **Continuity (`PAT-REQ-002`)**: Preserve numeric ID `0`, scroll offsets (`Tree` and `DataGrid`), and `expandedIds` across `320 px` and `1280 px` resizes, dock/drawer switches, filtering, sorting, and density changes.
- **Keyboard & Focus Ownership**: Active `N09` fields consume the first `Escape` to revert uncommitted drafts while keeping parent detail open and committed values intact. Subsequent `Escape` restores focus to the exact invoking master control in `ownerDocument` (closing the `320 px` drawer while keeping the `1280 px` split detail visible).
