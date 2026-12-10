# Chip-GW & Multi-Service Portable Bench Architecture — Interactive Visual Studio

Self-contained offline interactive workbench built with the `vscode.dev` UI container layout and official `gui3-icons` (`@gui3/ux-core`).

## Quick Start

1. Download `chip_gw_mesh_architecture.html` and open it directly in any modern browser (Chrome, Edge, Firefox, Safari).  
2. Press `Ctrl+P` (or click the centered Command Center pill) to fuzzy-jump to any view, sequence diagram, lab, or code file.  
3. Hover or click any **`(i)`** badge on a diagram node to inspect ports, NATS subjects, trace propagation, and reliability guardrails.

## Included Views (53 Interactive Views)

- **Executive & Formula Views (`1. Executive Overview`)**:  
  - `EVO`: Modular Directory Evolution & Formula (`S0→S10`) across 3 Architecture Modes (Optimal 1-Port `Bench-GW :19000`, Per-Chip `Chip-GW :19001–19064`, Offline `--sim` CI Twin)  
  - `ARCH`: New `.proto` (0 GW / 0 VS Code Rebuild) & 6-Perspective Consistency/Reliability Matrix \+ Deterministic Route Resolver  
- **Architecture Layers (`L0`–`L18`)**: Including `L17` Dual-Mode `Chip-GW` (Path A \+ Path B) and `L18` Optimal 1-Port `Bench-GW` (-97% overhead)  
- **17 Interactive Sequence Diagrams (`2B. Sequence Diagrams`)**: `Q1`–`Q6` Service Query & RPC patterns, `S1`–`S6` Process/Service Setup & New `.proto` flows, and `R1`–`R5` Runtime & Fault containment flows  
- **11 Interactive Simulators & Labs**: Port Budget Inspector, Single-Connector HAL Arbiter, Long-Run Stress Simulator, Deterministic Decision Engine, NATS 503 Guard Tester, etc.  
- **All 11 Services Master Setup File Structure (`TREE`)** & **22+ Verified Code Snippets (`CODE`)**
