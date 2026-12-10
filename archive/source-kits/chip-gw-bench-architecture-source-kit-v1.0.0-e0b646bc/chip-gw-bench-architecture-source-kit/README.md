# Chip-GW & Multi-Service Portable Bench Architecture — Source Kit (v1.0.0)

Reproducible, 100% offline source kit following the GUI3 Dev package convention (`src/`, `scripts/`, `dist/`, `SHA256SUMS.txt`).

## Directory Structure
- `src/base/chip_gw_mesh_base.html` — Base interactive architecture canvas, simulators, routing matrices, and 22 source code tabs.
- `src/icons/gui3_icons.json` — 35 official vector paths from `@gui3/ux-core` (`gui3-icons`).
- `src/layers/01..17_*.py` — 17 modular, deterministic build layers (strict `vscode.dev` Workbench Container, 17-case Sequence Studio, Diagram-First + `(i)` badges, 3-zone consistency, `ast.parse()`-verified setup code, All 11 Services File Tree, Dual-Mode `.proto` Proxy `L17`, Optimal 1-Port `Bench-GW` `L18`, and `EVO S0→S10` Modular Directory Simulator).
- `scripts/build.py` — Deterministic offline builder (`python3 scripts/build.py`).
- `scripts/verify.py` — Consistency & SHA-256 verification gate (`python3 scripts/verify.py`).
- `dist/chip_gw_mesh_architecture.html` — Pre-built standalone offline HTML studio.
- `SHA256SUMS.txt` — Byte-for-byte SHA-256 checksums.

## Rebuild & Verify Offline (Python 3.10+, Zero Network Required)
```bash
python3 scripts/build.py
python3 scripts/verify.py
```
(Or `npm run check` if Node.js is installed.)
