# GUI3 v0.12.0-rc1 — Separated Multi-Atlas Release Candidate Suite (VS Code 1.150.0 Core)

This Release Candidate directory packs **6 separated, 100%-element-integrated Domain Atlases (`Atlas-01` .. `Atlas-06`) + 1 Suite Hub (`index.html`)** built strictly on the clean-room **VS Code `1.150.0` React + Vite + TypeScript `@gui3/atlas-framework` Core** (`1f2gkXffSaDUi_PMiEWggl4cOE9dywvY1`).

## Separated Domain Atlases (`dist/` & `atlases/`)

| Atlas | Standalone Zero-CDN Build | GitHub Pages Route | Owned `@gui3/*` Packages (`23/23`) | Integrated Elements |
| --- | --- | --- | --- | --- |
| **Atlas-00** | `dist/index.html` (`582.2 KiB`) | `/` | Suite Portal (`@gui3/gallery`, `@gui3/atlas-framework`) | Indexes all 6 separated Atlases, SHA-256 checksums, directory map & 23-package matrix |
| **Atlas-01** | `dist/Atlas-01-Icons-and-Product-Icons.html` (`869.1 KiB`) | `/atlases/icons/` | `@gui3/icons@6.5.2`, `@gui3/product-icons@6.5.2` | 1,300 `custom-icons.woff2` glyphs (`1,228` OSS, `64` Chip MIT `0xF6D0-0xF70F`, `72` Marvell), 75 collections, 10 silicon/IDE fixtures (40 states), 12–36px optical scales, live chrome slot mapper, TS/Rust `u32` exporter & `16×16` (1200-UPM) pixel-grid inspector |
| **Atlas-02** | `dist/Atlas-02-Table-and-CSR-RegMap.html` (`595.2 KiB`) | `/atlases/table/` | `@gui3/table@0.12.0` (`N10`) | 1,024 virtualized CSR rows across 8 Silicon IP Banks, 40px `0px`-reflow control bar & filter popover, Local/Server, Browse/Inline Hex Edit, Single/Bulk actions, `[31:0]` 32-bit lane toggles & SystemRDL/CSV export |
| **Atlas-03** | `dist/Atlas-03-UI-Containers-727-and-Workbench.html` (`791.1 KiB`) | `/atlases/ui-containers/` | `@gui3/containers` (`N07`), `@gui3/workbench`, `@gui3/host-bridge`, `@gui3/workbench-reviewer` | All 727 adopted `UIC-*` containers (`4+9+204+129+230+133+18`, 32 domains, 28 kinds, 0 orphans), 4 tree modes, live structural specimen per container, 29 N07 Dual-Host Web/Dioxus shells (21 + 8 promoted Tier-2) & `GOV-COV-001` gate |
| **Atlas-04** | `dist/Atlas-04-Primitives-and-Forms.html` (`594.8 KiB`) | `/atlases/primitives-forms/` | `@gui3/primitives` (`N06`), `@gui3/forms` (`N09`), `@gui3/ux-core` (`N05`) | All 18 N06 primitive families (37 exports), 14 N09 form exports, validated Clock PLL Divider, SERDES Receiver Threshold, 4-Byte Aligned HexAddressField, ArrayField, Draft/Commit/Revert, roving tabindex & IME 229 harness |
| **Atlas-05** | `dist/Atlas-05-Charts-and-Telemetry.html` (`586.4 KiB`) | `/atlases/charts/` | `@gui3/charts` (`N11`), `@gui3/echarts-offline-bridge@5.6.1` | 6 canonical chart families (`LineChart`, `BarChart`, `AreaChart`, `ScatterChart`, `Heatmap` VDD/Freq Shmoo, `Sparkline`), 50,000-point LTTB `<canvas>` drag-brush zoom studio, sparse null gaps & accessible Data Table (`T`) |
| **Atlas-06** | `dist/Atlas-06-Tree-Patterns-Graph-and-Governance.html` (`595.1 KiB`) | `/atlases/tree-patterns-graph/` | `@gui3/tree` (`N08`), `@gui3/patterns` (`N12`), `@gui3/graph` (`N00`), `@gui3/tokens` (`N03`), `@gui3/standards` (`N01`), `@gui3/lint` (`N04`), `@gui3/qa`, `@gui3/conventions-coverage`, `@gui3/design-governance` | 10,000-node 60fps virtualized tree, all 8 N12 pattern shells, interactive 23-package Wave `0..5` DAG & CI blast-radius simulator, and 8-theme VS Code `1.150.0` WCAG 2.2 AA token sovereignty matrix |

## Build & Verification Commands

```bash
node scripts/build-all-atlases.mjs
node scripts/verify-all-atlases-rc1.mjs
```
