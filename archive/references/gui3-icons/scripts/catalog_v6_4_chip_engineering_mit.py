#!/usr/bin/env python3
"""
Clean-Room First-Party MIT Chip-Development Engineering Icon Suite (`0xF6D0`-`0xF70F`, 64 Icons).
Covers ALL 8 Silicon & Chip-Development Engineering Teams on the exact 16x16 vscode-codicons grid
(UPM=1200, 1px=75 UPM mitered monoline wireframe, safe box [1.0..15.0] x [1.0..15.0], 0 vendor trademarks):
  1. HSI, CSR & Register Database Team (0xF6D0-0xF6D7) — led by `register-database`
  2. SoC Architecture, Bus Fabric & Coherent Interconnect Team (0xF6D8-0xF6DF)
  3. RTL Design, Microarchitecture & Datapath Team (0xF6E0-0xF6E7)
  4. Design Verification (DV), UVM, SVA & Formal Team (0xF6E8-0xF6EF)
  5. Synthesis, LEC, Lint, CDC/RDC & Memory Compiler Team (0xF6F0-0xF6F7)
  6. DFT, Scan, MBIST, IJTAG & On-Chip Silicon Debug Team (0xF6F8-0xF6FF)
  7. Physical Design (PD), Floorplan, PnR, CTS & DRC/LVS Signoff Team (0xF700-0xF707)
  8. STA Timing, UPF Power, EM-IR & Post-Silicon Lab Bring-Up Team (0xF708-0xF70F)
License: MIT (tier: "commercial-oss", 100% cleared for commercial GUI3 redistribution).
"""

from shapely.affinity import scale as sh_scale
from codicon_primitives import ARC, BOX, FILL_BOX, RING, DOT, SEG, L, LOOP, U, DIFF


def _ah_right(x, y, arm=1.9, sw=1.0):
    return L([(x - arm, y - arm * 0.85), (x, y), (x - arm, y + arm * 0.85)], w=sw, cap="flat", join="mitre")


def _ah_left(x, y, arm=1.9, sw=1.0):
    return L([(x + arm, y - arm * 0.85), (x, y), (x + arm, y + arm * 0.85)], w=sw, cap="flat", join="mitre")


def _ah_up(x, y, arm=1.8, sw=1.0):
    return L([(x - arm * 0.85, y + arm), (x, y), (x + arm * 0.85, y + arm)], w=sw, cap="flat", join="mitre")


def _ah_down(x, y, arm=1.8, sw=1.0):
    return L([(x - arm * 0.85, y - arm), (x, y), (x + arm * 0.85, y - arm)], w=sw, cap="flat", join="mitre")


def _ellipse_ring(cx, cy, rx, ry, sw=1.0):
    base = RING(0.0, 0.0, 1.0, sw=sw / max(rx, ry))
    from shapely.affinity import translate as sh_trans
    outer = sh_scale(DOT(0.0, 0.0, 1.0), xfact=rx + sw * 0.5, yfact=ry + sw * 0.5, origin=(0, 0))
    inner = sh_scale(DOT(0.0, 0.0, 1.0), xfact=max(0.1, rx - sw * 0.5), yfact=max(0.1, ry - sw * 0.5), origin=(0, 0))
    return sh_trans(outer.difference(inner), xoff=cx, yoff=cy)


def build_v6_4_chip_engineering_icons():
    """Returns list of 64 tuples: (slug, cp, displayName, aliases, category, teamGroup, sourceUrl, geom16)."""
    RDL_URL = "https://www.accellera.org/downloads/standards/systemrdl"
    PEAKRDL_URL = "https://github.com/SystemRDL/PeakRDL"
    IPXACT_URL = "https://www.accellera.org/downloads/standards/ip-xact"
    UVM_URL = "https://www.accellera.org/downloads/standards/uvm"
    OPENROAD_URL = "https://github.com/The-OpenROAD-Project/OpenROAD"
    OPENLANE_URL = "https://github.com/The-OpenROAD-Project/openlane"
    FLOW_URL = "https://chipverify.com/verilog/asic-soc-chip-design-flow"

    icons = [
        # =====================================================================
        # TEAM 1: HSI, CSR & REGISTER DATABASE TEAM (0xF6D0 - 0xF6D7)
        # =====================================================================
        # 1. register-database (0xF6D0): Stacked DB cylinder + 4-bit [31:0] hardware CSR register strip
        (
            "register-database",
            0xF6D0,
            "CSR & Register Database",
            ["register-database", "csr-database", "reg-db", "rdl-database"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            RDL_URL,
            U(
                DIFF(
                    U(
                        _ellipse_ring(6.2, 3.0, 4.5, 1.65, sw=1.0),
                        SEG(1.7, 3.0, 1.7, 10.8, 1.0),
                        SEG(10.7, 3.0, 10.7, 8.4, 1.0),
                        ARC(6.2, 6.9, 4.5, 12, 168, sw=1.0),
                        ARC(6.2, 10.8, 4.5, 100, 176, sw=1.0),
                    ),
                    FILL_BOX(4.8, 8.3, 10.6, 6.7),
                ),
                # Crisp [31:0] 4-cell hardware CSR register strip at bottom-right
                BOX(5.6, 9.1, 9.2, 5.4, sw=1.0),
                SEG(7.9, 9.1, 7.9, 14.5, 0.9),
                SEG(10.2, 9.1, 10.2, 14.5, 0.9),
                SEG(12.5, 9.1, 12.5, 14.5, 0.9),
                DOT(6.75, 11.8, 0.52),
                DOT(11.35, 11.8, 0.52),
            ),
        ),
        # 2. register-bitfield (0xF6D1): 32-bit CSR register word with bitfield slices & [msb:lsb] span ticks
        (
            "register-bitfield",
            0xF6D1,
            "Register Bitfield Slice [31:0]",
            ["register-bitfield", "csr-bitfield", "bit-slice"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            RDL_URL,
            U(
                BOX(1.2, 5.2, 13.6, 5.6, sw=1.0),
                SEG(4.6, 5.2, 4.6, 10.8, 1.0),
                SEG(8.0, 5.2, 8.0, 10.8, 1.0),
                SEG(11.4, 5.2, 11.4, 10.8, 1.0),
                FILL_BOX(5.6, 6.9, 1.4, 2.2),
                DOT(9.7, 8.0, 0.65),
                # Top bit-range span bracket over [23:8]
                L([(4.6, 3.6), (4.6, 2.2), (11.4, 2.2), (11.4, 3.6)], w=1.0, cap="flat", join="mitre"),
                # Bottom lsb/msb index ticks
                SEG(2.2, 12.4, 3.6, 12.4, 1.0),
                SEG(12.4, 12.4, 13.8, 12.4, 1.0),
            ),
        ),
        # 3. address-map-table (0xF6D2): Memory & CSR base/offset decode aperture table
        (
            "address-map-table",
            0xF6D2,
            "Memory & CSR Address Map",
            ["address-map-table", "memory-map", "csr-offset-map"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            RDL_URL,
            U(
                BOX(4.2, 1.8, 10.4, 12.4, sw=1.0),
                SEG(7.4, 1.8, 7.4, 14.2, 1.0),
                SEG(4.2, 5.9, 14.6, 5.9, 1.0),
                SEG(4.2, 10.1, 14.6, 10.1, 1.0),
                SEG(9.0, 3.9, 13.0, 3.9, 1.0),
                SEG(9.0, 8.0, 13.0, 8.0, 1.0),
                SEG(9.0, 12.1, 12.2, 12.1, 1.0),
                # Base decode pointer arrow into middle aperture
                SEG(1.0, 8.0, 3.6, 8.0, 1.0),
                _ah_right(3.8, 8.0, arm=1.5, sw=1.0),
            ),
        ),
        # 4. systemrdl-spec (0xF6D3): Folded spec file containing miniature register bit-cells
        (
            "systemrdl-spec",
            0xF6D3,
            "SystemRDL 2.0 Register Spec",
            ["systemrdl-spec", "rdl-file", "peakrdl-spec"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            PEAKRDL_URL,
            U(
                LOOP([(2.5, 1.5), (10.2, 1.5), (13.5, 4.8), (13.5, 14.5), (2.5, 14.5)], w=1.0),
                L([(10.0, 1.6), (10.0, 5.0), (13.4, 5.0)], w=1.0, cap="flat", join="mitre"),
                SEG(4.5, 6.8, 8.6, 6.8, 1.0),
                BOX(4.5, 9.0, 7.0, 3.4, sw=1.0),
                SEG(6.8, 9.0, 6.8, 12.4, 0.9),
                SEG(9.2, 9.0, 9.2, 12.4, 0.9),
            ),
        ),
        # 5. ipxact-component (0xF6D4): IEEE 1685 IP-XACT packaged IP block with bus-interface pins & XML schema chevrons
        (
            "ipxact-component",
            0xF6D4,
            "IEEE 1685 IP-XACT Component",
            ["ipxact-component", "ip-xact-block", "bus-interface-ip"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            IPXACT_URL,
            U(
                BOX(3.4, 2.4, 9.2, 11.2, sw=1.0),
                FILL_BOX(1.2, 4.4, 2.2, 1.4),
                FILL_BOX(1.2, 7.3, 2.2, 1.4),
                FILL_BOX(1.2, 10.2, 2.2, 1.4),
                FILL_BOX(12.6, 4.4, 2.2, 1.4),
                FILL_BOX(12.6, 7.3, 2.2, 1.4),
                FILL_BOX(12.6, 10.2, 2.2, 1.4),
                L([(6.8, 6.0), (5.0, 8.0), (6.8, 10.0)], w=1.0, cap="flat", join="mitre"),
                L([(9.2, 6.0), (11.0, 8.0), (9.2, 10.0)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 6. csr-access-rw (0xF6D5): CSR register bar with Read-up & Write-down access strobes
        (
            "csr-access-rw",
            0xF6D5,
            "CSR Read/Write Access Policy (RW/W1C)",
            ["csr-access-rw", "rw-w1c-policy", "register-access"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            RDL_URL,
            U(
                BOX(1.5, 6.3, 13.0, 3.4, sw=1.0),
                SEG(5.8, 6.3, 5.8, 9.7, 0.9),
                SEG(10.2, 6.3, 10.2, 9.7, 0.9),
                # Read up-arrow on left
                SEG(5.0, 5.4, 5.0, 1.5, 1.0),
                _ah_up(5.0, 1.5, arm=1.7, sw=1.0),
                # Write down-arrow on right (into register)
                SEG(11.0, 1.5, 11.0, 5.2, 1.0),
                _ah_down(11.0, 5.3, arm=1.7, sw=1.0),
                # Bottom W1C/RO strobe bar
                SEG(3.0, 12.8, 13.0, 12.8, 1.0),
                DOT(8.0, 12.8, 0.8),
            ),
        ),
        # 7. register-reset-val (0xF6D6): Hardware POR/rst_n reset arc over 3-bit register value cells
        (
            "register-reset-val",
            0xF6D6,
            "Hardware Register Reset Value",
            ["register-reset-val", "por-reset-reg", "rst-n-value"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            RDL_URL,
            U(
                ARC(8.2, 5.6, 3.6, 195, 355, sw=1.0),
                L([(3.2, 3.8), (4.6, 5.5), (6.4, 4.3)], w=1.0, cap="flat", join="mitre"),
                BOX(1.6, 9.4, 12.8, 4.6, sw=1.0),
                SEG(5.8, 9.4, 5.8, 14.0, 0.9),
                SEG(10.2, 9.4, 10.2, 14.0, 0.9),
                DOT(3.7, 11.7, 0.65),
                SEG(8.0, 10.6, 8.0, 12.8, 1.0),
                DOT(12.3, 11.7, 0.65),
            ),
        ),
        # 8. hsi-header-gen (0xF6D7): CSR register block generating firmware C/Rust HAL braces
        (
            "hsi-header-gen",
            0xF6D7,
            "HSI C/Rust Header & SVD Generator",
            ["hsi-header-gen", "c-header-codegen", "svd-hal-gen"],
            "Chip Engineering & EDA",
            "HSI, CSR & Register Database",
            PEAKRDL_URL,
            U(
                BOX(1.2, 2.5, 5.4, 11.0, sw=1.0),
                SEG(1.2, 6.2, 6.6, 6.2, 0.9),
                SEG(1.2, 9.8, 6.6, 9.8, 0.9),
                SEG(7.4, 8.0, 10.2, 8.0, 1.0),
                _ah_right(10.3, 8.0, arm=1.5, sw=1.0),
                # Firmware HAL code curly/angle bracket rail on right
                L([(12.6, 2.5), (11.2, 2.5), (11.2, 7.0), (10.4, 8.0), (11.2, 9.0), (11.2, 13.5), (12.6, 13.5)], w=1.0, cap="flat", join="mitre"),
                SEG(13.2, 5.6, 14.8, 5.6, 1.0),
                SEG(13.2, 10.4, 14.8, 10.4, 1.0),
            ),
        ),

        # =====================================================================
        # TEAM 2: SOC ARCHITECTURE, BUS FABRIC & INTERCONNECT TEAM (0xF6D8 - 0xF6DF)
        # =====================================================================
        # 9. noc-mesh-router (0xF6D8): 2D Network-on-Chip router mesh with central crossbar tile
        (
            "noc-mesh-router",
            0xF6D8,
            "2D Mesh Network-on-Chip Router",
            ["noc-mesh-router", "network-on-chip", "noc-tile"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                BOX(1.5, 1.5, 3.4, 3.4, sw=1.0),
                BOX(11.1, 1.5, 3.4, 3.4, sw=1.0),
                BOX(1.5, 11.1, 3.4, 3.4, sw=1.0),
                BOX(11.1, 11.1, 3.4, 3.4, sw=1.0),
                BOX(5.8, 5.8, 4.4, 4.4, sw=1.0),
                DOT(8.0, 8.0, 0.7),
                SEG(4.9, 3.2, 11.1, 3.2, 1.0),
                SEG(4.9, 12.8, 11.1, 12.8, 1.0),
                SEG(3.2, 4.9, 3.2, 11.1, 1.0),
                SEG(12.8, 4.9, 12.8, 11.1, 1.0),
                SEG(4.6, 4.6, 5.9, 5.9, 1.0),
                SEG(11.4, 4.6, 10.1, 5.9, 1.0),
                SEG(4.6, 11.4, 5.9, 10.1, 1.0),
                SEG(11.4, 11.4, 10.1, 10.1, 1.0),
            ),
        ),
        # 10. axi-crossbar (0xF6D9): Multi-master / multi-subordinate crossbar switch matrix
        (
            "axi-crossbar",
            0xF6D9,
            "AXI / Coherent Crossbar Matrix",
            ["axi-crossbar", "amba-interconnect", "bus-matrix"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                BOX(1.2, 2.2, 3.0, 3.2, sw=1.0),
                BOX(1.2, 10.6, 3.0, 3.2, sw=1.0),
                BOX(11.8, 2.2, 3.0, 3.2, sw=1.0),
                BOX(11.8, 10.6, 3.0, 3.2, sw=1.0),
                SEG(4.2, 3.8, 11.8, 3.8, 1.0),
                SEG(4.2, 12.2, 11.8, 12.2, 1.0),
                SEG(5.4, 3.8, 10.6, 12.2, 1.0),
                SEG(5.4, 12.2, 10.6, 3.8, 1.0),
                DOT(8.0, 8.0, 1.05),
            ),
        ),
        # 11. apb-ahb-bridge (0xF6DA): High-bandwidth dual-rail fabric to single-rail peripheral bridge
        (
            "apb-ahb-bridge",
            0xF6DA,
            "High-Speed to Peripheral Bus Bridge",
            ["apb-ahb-bridge", "fabric-bridge", "protocol-downsizer"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                SEG(1.2, 5.4, 5.6, 5.4, 1.0),
                SEG(1.2, 7.6, 5.6, 7.6, 1.0),
                SEG(1.2, 10.6, 5.6, 10.6, 1.0),
                BOX(5.6, 2.6, 4.8, 10.8, sw=1.0),
                SEG(8.0, 4.8, 8.0, 11.2, 1.0),
                SEG(10.4, 8.0, 14.6, 8.0, 1.0),
                _ah_right(14.6, 8.0, arm=1.8, sw=1.0),
            ),
        ),
        # 12. cache-coherency (0xF6DB): Dual L1/L2 cache tags with bidirectional snoop coherency arcs
        (
            "cache-coherency",
            0xF6DB,
            "Cache Coherency & Snoop Filter",
            ["cache-coherency", "mesi-snoop", "l2-l3-cache"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                BOX(1.4, 5.0, 4.6, 6.0, sw=1.0),
                SEG(1.4, 7.8, 6.0, 7.8, 0.9),
                BOX(10.0, 5.0, 4.6, 6.0, sw=1.0),
                SEG(10.0, 7.8, 14.6, 7.8, 0.9),
                ARC(8.0, 5.4, 3.6, 205, 335, sw=1.0),
                _ah_right(11.2, 3.8, arm=1.5, sw=1.0),
                ARC(8.0, 10.6, 3.6, 25, 155, sw=1.0),
                _ah_left(4.8, 12.2, arm=1.5, sw=1.0),
            ),
        ),
        # 13. mmu-iommu-tlb (0xF6DC): Virtual page block -> TLB translation arrow -> Physical frame grid
        (
            "mmu-iommu-tlb",
            0xF6DC,
            "MMU / IOMMU Page-Table & TLB",
            ["mmu-iommu-tlb", "tlb-page-walk", "smmu-translate"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                BOX(1.4, 1.6, 5.4, 4.6, sw=1.0),
                SEG(3.0, 3.9, 5.2, 3.9, 1.0),
                BOX(9.2, 9.8, 5.4, 4.6, sw=1.0),
                SEG(11.9, 9.8, 11.9, 14.4, 0.9),
                SEG(9.2, 12.1, 14.6, 12.1, 0.9),
                L([(4.2, 6.4), (4.2, 8.2), (11.8, 8.2), (11.8, 9.4)], w=1.0, cap="flat", join="mitre"),
                _ah_down(11.8, 9.6, arm=1.5, sw=1.0),
                DOT(8.0, 8.2, 1.0),
            ),
        ),
        # 14. dma-descriptor-ring (0xF6DD): Scatter-gather circular DMA descriptor ring + directional head
        (
            "dma-descriptor-ring",
            0xF6DD,
            "Scatter-Gather DMA Descriptor Ring",
            ["dma-descriptor-ring", "dma-engine", "ring-buffer-dma"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                ARC(8.0, 8.0, 4.8, 22, 315, sw=1.0),
                L([(11.0, 2.8), (12.6, 4.8), (10.2, 5.2)], w=1.0, cap="flat", join="mitre"),
                FILL_BOX(7.0, 1.4, 2.0, 2.0),
                FILL_BOX(1.4, 7.0, 2.0, 2.0),
                FILL_BOX(7.0, 12.6, 2.0, 2.0),
                BOX(6.3, 6.3, 3.4, 3.4, sw=1.0),
            ),
        ),
        # 15. interrupt-plic (0xF6DE): 3 incoming IRQ lines -> PLIC priority funnel -> vectored IRQ arrow
        (
            "interrupt-plic",
            0xF6DE,
            "Interrupt Controller (PLIC / GIC)",
            ["interrupt-plic", "irq-arbiter", "gic-vectored"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                SEG(1.2, 4.0, 5.2, 4.0, 1.0),
                SEG(1.2, 8.0, 5.2, 8.0, 1.0),
                SEG(1.2, 12.0, 5.2, 12.0, 1.0),
                LOOP([(5.2, 2.2), (10.4, 4.6), (10.4, 11.4), (5.2, 13.8)], w=1.0),
                DOT(7.5, 6.2, 0.65),
                DOT(7.5, 9.8, 0.65),
                SEG(10.4, 8.0, 14.6, 8.0, 1.0),
                _ah_right(14.6, 8.0, arm=1.8, sw=1.0),
            ),
        ),
        # 16. mailbox-spinlock (0xF6DF): Dual-core IPC mailbox register + central hardware mutex lock
        (
            "mailbox-spinlock",
            0xF6DF,
            "Inter-Core Mailbox & HW Spinlock",
            ["mailbox-spinlock", "hw-mutex", "ipc-mailbox"],
            "Chip Engineering & EDA",
            "SoC Architecture & Interconnect",
            FLOW_URL,
            U(
                BOX(1.6, 6.2, 12.8, 7.8, sw=1.0),
                ARC(8.0, 6.2, 2.6, 180, 360, sw=1.0),
                DOT(8.0, 9.8, 0.9),
                SEG(8.0, 10.4, 8.0, 12.3, 1.0),
                SEG(1.6, 4.0, 4.4, 4.0, 1.0),
                SEG(11.6, 4.0, 14.4, 4.0, 1.0),
            ),
        ),

        # =====================================================================
        # TEAM 3: RTL DESIGN, MICROARCHITECTURE & DATAPATH TEAM (0xF6E0 - 0xF6E7)
        # =====================================================================
        # 17. rtl-module-port (0xF6E0): SystemVerilog/VHDL RTL module frame with input/output port pins
        (
            "rtl-module-port",
            0xF6E0,
            "RTL Module & I/O Port Interface",
            ["rtl-module-port", "sv-module", "hdl-entity"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                BOX(3.6, 2.0, 8.8, 12.0, sw=1.0),
                SEG(1.0, 4.6, 3.6, 4.6, 1.0),
                SEG(1.0, 8.0, 3.6, 8.0, 1.0),
                SEG(1.0, 11.4, 3.6, 11.4, 1.0),
                SEG(12.4, 6.0, 15.0, 6.0, 1.0),
                SEG(12.4, 10.0, 15.0, 10.0, 1.0),
                BOX(6.0, 5.2, 4.0, 5.6, sw=1.0),
            ),
        ),
        # 18. fsm-state-bubble (0xF6E1): 3-state Finite State Machine bubble transition graph
        (
            "fsm-state-bubble",
            0xF6E1,
            "Finite State Machine (FSM) Graph",
            ["fsm-state-bubble", "state-machine-rtl", "mealy-moore-fsm"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                RING(4.0, 4.6, 2.1, sw=1.0),
                DOT(4.0, 4.6, 0.65),
                RING(12.0, 4.6, 2.1, sw=1.0),
                RING(8.0, 12.0, 2.1, sw=1.0),
                SEG(6.2, 4.2, 9.8, 4.2, 1.0),
                _ah_right(9.8, 4.2, arm=1.3, sw=1.0),
                SEG(11.0, 6.6, 9.3, 10.0, 1.0),
                SEG(6.7, 10.0, 5.0, 6.6, 1.0),
            ),
        ),
        # 19. pipeline-stage-reg (0xF6E2): Two clocked pipeline register walls flanking combinational stage
        (
            "pipeline-stage-reg",
            0xF6E2,
            "Pipelined Datapath & Stage Registers",
            ["pipeline-stage-reg", "pipe-reg-slice", "retimed-stage"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                BOX(1.6, 2.2, 2.8, 11.6, sw=1.0),
                L([(1.6, 10.4), (3.2, 11.6), (1.6, 12.8)], w=0.9, cap="flat", join="mitre"),
                BOX(11.6, 2.2, 2.8, 11.6, sw=1.0),
                L([(11.6, 10.4), (13.2, 11.6), (11.6, 12.8)], w=0.9, cap="flat", join="mitre"),
                LOOP([(8.0, 4.6), (10.4, 8.0), (8.0, 11.4), (5.6, 8.0)], w=1.0),
                SEG(4.4, 8.0, 5.6, 8.0, 1.0),
                SEG(10.4, 8.0, 11.6, 8.0, 1.0),
            ),
        ),
        # 20. fifo-elastic-buf (0xF6E3): Open-ended FIFO queue slots with push & pop arrows
        (
            "fifo-elastic-buf",
            0xF6E3,
            "Elastic FIFO & Skid Buffer Queue",
            ["fifo-elastic-buf", "cdc-fifo-queue", "skid-buffer"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                SEG(3.6, 4.0, 12.4, 4.0, 1.0),
                SEG(3.6, 12.0, 12.4, 12.0, 1.0),
                SEG(5.4, 4.0, 5.4, 12.0, 1.0),
                SEG(8.0, 4.0, 8.0, 12.0, 1.0),
                SEG(10.6, 4.0, 10.6, 12.0, 1.0),
                SEG(1.0, 8.0, 3.8, 8.0, 1.0),
                _ah_right(3.8, 8.0, arm=1.5, sw=1.0),
                SEG(12.2, 8.0, 15.0, 8.0, 1.0),
                _ah_right(15.0, 8.0, arm=1.5, sw=1.0),
            ),
        ),
        # 21. arbiter-round-robin (0xF6E4): Mux trapezoid housing circular round-robin token arrow
        (
            "arbiter-round-robin",
            0xF6E4,
            "Round-Robin Bus & QoS Arbiter",
            ["arbiter-round-robin", "rr-arbiter", "qos-grant"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                LOOP([(3.4, 1.8), (11.8, 4.2), (11.8, 11.8), (3.4, 14.2)], w=1.0),
                ARC(7.2, 8.0, 2.2, 35, 315, sw=1.0),
                _ah_right(9.1, 6.6, arm=1.3, sw=1.0),
                SEG(1.0, 5.0, 3.4, 5.0, 1.0),
                SEG(1.0, 11.0, 3.4, 11.0, 1.0),
                SEG(11.8, 8.0, 15.0, 8.0, 1.0),
            ),
        ),
        # 22. alu-datapath (0xF6E5): Classic IEEE V-notched Arithmetic Logic Unit (ALU) trapezoid
        (
            "alu-datapath",
            0xF6E5,
            "ALU & SIMD Execution Datapath",
            ["alu-datapath", "simd-mac-alu", "execution-unit"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                LOOP([(2.8, 1.8), (6.4, 1.8), (8.0, 4.8), (9.6, 1.8), (13.2, 1.8), (10.8, 13.8), (5.2, 13.8)], w=1.0),
                SEG(6.6, 9.6, 9.4, 9.6, 1.0),
                SEG(8.0, 8.2, 8.0, 11.0, 1.0),
                SEG(8.0, 13.8, 8.0, 15.0, 1.0),
            ),
        ),
        # 23. cdc-synchronizer (0xF6E6): 2-FF Clock-Domain Crossing synchronizer across domain divider
        (
            "cdc-synchronizer",
            0xF6E6,
            "2-FF Clock-Domain Crossing (CDC) Sync",
            ["cdc-synchronizer", "metastability-2ff", "cdc-crossing"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                BOX(1.4, 4.4, 4.2, 7.6, sw=1.0),
                L([(1.4, 9.4), (3.0, 10.5), (1.4, 11.6)], w=0.9, cap="flat", join="mitre"),
                BOX(10.4, 4.4, 4.2, 7.6, sw=1.0),
                L([(10.4, 9.4), (12.0, 10.5), (10.4, 11.6)], w=0.9, cap="flat", join="mitre"),
                SEG(5.6, 7.2, 10.4, 7.2, 1.0),
                # Dashed vertical clock-domain boundary at x=8.0
                SEG(8.0, 1.2, 8.0, 3.8, 1.0),
                SEG(8.0, 5.0, 8.0, 6.2, 1.0),
                SEG(8.0, 8.2, 8.0, 10.6, 1.0),
                SEG(8.0, 11.8, 8.0, 14.8, 1.0),
            ),
        ),
        # 24. clock-gating-icg (0xF6E7): Integrated Clock-Gating cell (latch + AND gate + gated clk pulse)
        (
            "clock-gating-icg",
            0xF6E7,
            "Integrated Clock-Gating Cell (ICG)",
            ["clock-gating-icg", "icg-latch-and", "clk-gate-cell"],
            "Chip Engineering & EDA",
            "RTL Design & Microarchitecture",
            FLOW_URL,
            U(
                BOX(1.6, 2.4, 4.8, 5.4, sw=1.0),
                SEG(3.2, 5.1, 4.8, 5.1, 1.0),
                # Gating AND-dome on right
                L([(8.4, 4.2), (8.4, 12.2)], w=1.0, cap="flat", join="mitre"),
                SEG(8.4, 4.2, 11.0, 4.2, 1.0),
                SEG(8.4, 12.2, 11.0, 12.2, 1.0),
                ARC(11.0, 8.2, 4.0, -90, 90, sw=1.0),
                SEG(6.4, 5.8, 8.4, 5.8, 1.0),
                # Raw clk line at bottom-left
                L([(1.4, 11.6), (3.2, 11.6), (3.2, 9.8), (5.2, 9.8), (5.2, 11.6), (8.4, 11.6)], w=1.0, cap="flat", join="mitre"),
            ),
        ),

        # =====================================================================
        # TEAM 4: DESIGN VERIFICATION (DV), UVM, SVA & FORMAL TEAM (0xF6E8 - 0xF6EF)
        # =====================================================================
        # 25. uvm-testbench (0xF6E8): IEEE 1800.2 UVM outer env frame probing inner DUT block
        (
            "uvm-testbench",
            0xF6E8,
            "IEEE 1800.2 UVM Verification Testbench",
            ["uvm-testbench", "uvm-env-dut", "dv-harness"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            UVM_URL,
            U(
                BOX(1.4, 1.8, 13.2, 12.4, sw=1.0),
                SEG(1.4, 4.8, 14.6, 4.8, 0.9),
                BOX(5.6, 6.8, 4.8, 5.2, sw=1.0),
                SEG(2.8, 9.4, 5.6, 9.4, 1.0),
                _ah_right(5.4, 9.4, arm=1.2, sw=0.9),
                SEG(10.4, 9.4, 13.2, 9.4, 1.0),
                DOT(12.6, 3.3, 0.65),
            ),
        ),
        # 26. uvm-ral-mirror (0xF6E9): Mirrored desired/hardware CSR register bars across RAL reflection plane
        (
            "uvm-ral-mirror",
            0xF6E9,
            "UVM RAL Shadow & Hardware Register Mirror",
            ["uvm-ral-mirror", "ral-predictor", "shadow-register"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            UVM_URL,
            U(
                BOX(2.0, 2.0, 12.0, 3.8, sw=1.0),
                SEG(6.0, 2.0, 6.0, 5.8, 0.9),
                SEG(10.0, 2.0, 10.0, 5.8, 0.9),
                # Reflection axis
                SEG(1.2, 8.0, 4.2, 8.0, 1.0),
                SEG(6.2, 8.0, 9.8, 8.0, 1.0),
                SEG(11.8, 8.0, 14.8, 8.0, 1.0),
                BOX(2.0, 10.2, 12.0, 3.8, sw=1.0),
                SEG(6.0, 10.2, 6.0, 14.0, 0.9),
                SEG(10.0, 10.2, 10.0, 14.0, 0.9),
            ),
        ),
        # 27. sva-assertion-prop (0xF6EA): SystemVerilog SVA temporal implication |-> + verified check
        (
            "sva-assertion-prop",
            0xF6EA,
            "SystemVerilog SVA Temporal Assertion (|->)",
            ["sva-assertion-prop", "sva-implication", "property-assert"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            UVM_URL,
            U(
                SEG(2.0, 4.0, 2.0, 12.0, 1.0),
                SEG(2.0, 8.0, 8.6, 8.0, 1.0),
                _ah_right(8.8, 8.0, arm=2.2, sw=1.0),
                L([(9.8, 8.6), (11.6, 10.6), (14.8, 5.4)], w=1.05, cap="flat", join="mitre"),
            ),
        ),
        # 28. functional-coverage (0xF6EB): 3x3 cross-coverage bin matrix with hit cells filled
        (
            "functional-coverage",
            0xF6EB,
            "Functional & Cross-Coverage Matrix",
            ["functional-coverage", "covergroup-bins", "code-toggle-cov"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            UVM_URL,
            U(
                BOX(2.0, 2.0, 12.0, 12.0, sw=1.0),
                SEG(6.0, 2.0, 6.0, 14.0, 0.9),
                SEG(10.0, 2.0, 10.0, 14.0, 0.9),
                SEG(2.0, 6.0, 14.0, 6.0, 0.9),
                SEG(2.0, 10.0, 14.0, 10.0, 0.9),
                FILL_BOX(3.1, 3.1, 1.8, 1.8),
                FILL_BOX(7.1, 7.1, 1.8, 1.8),
                FILL_BOX(11.1, 3.1, 1.8, 1.8),
                FILL_BOX(11.1, 11.1, 1.8, 1.8),
            ),
        ),
        # 29. waveform-cursor-delta (0xF6EC): Digital waveform traces + dual vertical measurement cursors
        (
            "waveform-cursor-delta",
            0xF6EC,
            "Digital Waveform & Delta-T Cursors",
            ["waveform-cursor-delta", "fsdb-vcd-wave", "timing-diagram-dv"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            FLOW_URL,
            U(
                L([(1.2, 6.6), (3.6, 6.6), (3.6, 3.8), (7.6, 3.8), (7.6, 6.6), (11.2, 6.6), (11.2, 3.8), (14.8, 3.8)], w=1.0, cap="flat", join="mitre"),
                L([(1.2, 12.6), (5.4, 12.6), (5.4, 9.8), (10.2, 9.8), (10.2, 12.6), (14.8, 12.6)], w=1.0, cap="flat", join="mitre"),
                SEG(4.6, 1.4, 4.6, 14.6, 0.95),
                SEG(12.2, 1.4, 12.2, 14.6, 0.95),
                SEG(4.6, 2.0, 12.2, 2.0, 0.95),
            ),
        ),
        # 30. formal-cone-proof (0xF6ED): Fan-in logic cone converging to proven target property ring
        (
            "formal-cone-proof",
            0xF6ED,
            "Formal Logic Cone & Property Proof",
            ["formal-cone-proof", "bounded-model-check", "jg-formal-cone"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            FLOW_URL,
            U(
                LOOP([(2.0, 2.0), (10.4, 8.0), (2.0, 14.0)], w=1.0),
                SEG(2.0, 5.6, 6.8, 8.0, 0.9),
                SEG(2.0, 10.4, 6.8, 8.0, 0.9),
                RING(12.6, 8.0, 2.0, sw=1.0),
                DOT(12.6, 8.0, 0.7),
            ),
        ),
        # 31. vip-bfm-agent (0xF6EE): Protocol VIP agent with sequencer bars, active driver & monitor tap
        (
            "vip-bfm-agent",
            0xF6EE,
            "Protocol VIP & Bus Functional Model",
            ["vip-bfm-agent", "sequencer-driver", "uvc-agent"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            UVM_URL,
            U(
                BOX(1.6, 2.4, 8.4, 11.2, sw=1.0),
                SEG(3.4, 5.2, 8.2, 5.2, 1.0),
                SEG(3.4, 8.0, 8.2, 8.0, 1.0),
                SEG(3.4, 10.8, 6.8, 10.8, 1.0),
                SEG(10.0, 6.2, 14.6, 6.2, 1.0),
                _ah_right(14.6, 6.2, arm=1.5, sw=1.0),
                L([(14.2, 10.6), (11.4, 10.6), (11.4, 13.6)], w=1.0, cap="flat", join="mitre"),
                DOT(14.2, 10.6, 0.75),
            ),
        ),
        # 32. regression-seed-pass (0xF6EF): Seeded DV regression run list + pass check badge
        (
            "regression-seed-pass",
            0xF6EF,
            "Seeded DV Regression & Triage",
            ["regression-seed-pass", "sim-seed-matrix", "ci-dv-triage"],
            "Chip Engineering & EDA",
            "Design Verification (DV), UVM & Formal",
            UVM_URL,
            U(
                BOX(1.6, 2.0, 9.2, 9.6, sw=1.0),
                DOT(4.2, 4.6, 0.75),
                DOT(8.2, 4.6, 0.75),
                DOT(6.2, 6.8, 0.75),
                DOT(4.2, 9.0, 0.75),
                DOT(8.2, 9.0, 0.75),
                L([(8.8, 12.2), (10.8, 14.2), (14.6, 9.6)], w=1.1, cap="flat", join="mitre"),
            ),
        ),

        # =====================================================================
        # TEAM 5: SYNTHESIS, LEC, LINT, CDC/RDC & MEMORY COMPILER TEAM (0xF6F0 - 0xF6F7)
        # =====================================================================
        # 33. rtl-synthesis-gate (0xF6F0): RTL angle brackets -> arrow -> synthesized inverter/gate node
        (
            "rtl-synthesis-gate",
            0xF6F0,
            "RTL-to-Gate Logic Synthesis",
            ["rtl-synthesis-gate", "yosys-synth", "tech-mapping"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            OPENLANE_URL,
            U(
                L([(4.4, 4.4), (1.6, 8.0), (4.4, 11.6)], w=1.0, cap="flat", join="mitre"),
                SEG(5.4, 8.0, 8.2, 8.0, 1.0),
                LOOP([(8.4, 4.4), (13.0, 8.0), (8.4, 11.6)], w=1.0),
                RING(14.1, 8.0, 0.9, sw=0.9),
            ),
        ),
        # 34. lec-equiv-cone (0xF6F1): Golden vs Revised cones facing central equivalence triple-bars
        (
            "lec-equiv-cone",
            0xF6F1,
            "Logical Equivalence Check (LEC)",
            ["lec-equiv-cone", "formal-equiv-lec", "golden-revised"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            FLOW_URL,
            U(
                LOOP([(1.4, 3.0), (5.6, 8.0), (1.4, 13.0)], w=1.0),
                LOOP([(14.6, 3.0), (10.4, 8.0), (14.6, 13.0)], w=1.0),
                SEG(6.5, 5.8, 9.5, 5.8, 1.0),
                SEG(6.5, 8.0, 9.5, 8.0, 1.0),
                SEG(6.5, 10.2, 9.5, 10.2, 1.0),
            ),
        ),
        # 35. lint-rule-waiver (0xF6F2): Static RTL code lines + magnifier lens & waiver tick
        (
            "lint-rule-waiver",
            0xF6F2,
            "Static RTL Lint & Rule Waiver",
            ["lint-rule-waiver", "spyglass-lint", "rule-check-hdl"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            FLOW_URL,
            U(
                SEG(1.6, 3.0, 11.6, 3.0, 1.0),
                SEG(1.6, 6.0, 8.0, 6.0, 1.0),
                SEG(1.6, 9.0, 6.4, 9.0, 1.0),
                SEG(1.6, 12.0, 6.4, 12.0, 1.0),
                RING(10.6, 9.8, 2.7, sw=1.0),
                SEG(12.6, 11.8, 14.6, 13.8, 1.05),
                DOT(10.6, 9.8, 0.65),
            ),
        ),
        # 36. rdc-reset-domain (0xF6F3): Dual reset domains with isolation barrier & synchronized release edge
        (
            "rdc-reset-domain",
            0xF6F3,
            "Reset-Domain Crossing (RDC) Check",
            ["rdc-reset-domain", "async-reset-rdc", "reset-tree"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            FLOW_URL,
            U(
                BOX(1.4, 3.0, 4.8, 6.4, sw=1.0),
                BOX(9.8, 3.0, 4.8, 6.4, sw=1.0),
                SEG(8.0, 1.4, 8.0, 10.4, 1.0),
                # Reset release step waveform across domains at bottom
                L([(1.4, 13.8), (7.2, 13.8), (8.8, 11.4), (14.6, 11.4)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 37. netlist-hierarchy (0xF6F4): Top module block branching orthogonally to 3 gate/leaf instances
        (
            "netlist-hierarchy",
            0xF6F4,
            "Gate-Level Netlist Hierarchy",
            ["netlist-hierarchy", "verilog-netlist", "instance-tree"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            OPENLANE_URL,
            U(
                BOX(5.2, 1.6, 5.6, 3.6, sw=1.0),
                SEG(8.0, 5.2, 8.0, 8.0, 1.0),
                SEG(3.0, 8.0, 13.0, 8.0, 1.0),
                SEG(3.0, 8.0, 3.0, 10.4, 1.0),
                SEG(8.0, 8.0, 8.0, 10.4, 1.0),
                SEG(13.0, 8.0, 13.0, 10.4, 1.0),
                BOX(1.4, 10.4, 3.2, 3.6, sw=1.0),
                BOX(6.4, 10.4, 3.2, 3.6, sw=1.0),
                BOX(11.4, 10.4, 3.2, 3.6, sw=1.0),
            ),
        ),
        # 38. eco-patch-gate (0xF6F5): Functional / metal-only ECO spare-cell jumper arc bypassing cut net
        (
            "eco-patch-gate",
            0xF6F5,
            "Functional & Metal-Only ECO Patch",
            ["eco-patch-gate", "spare-cell-eco", "netlist-patch"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            OPENROAD_URL,
            U(
                SEG(1.2, 10.8, 5.4, 10.8, 1.0),
                SEG(10.6, 10.8, 14.8, 10.8, 1.0),
                # Cut X on old net
                SEG(7.0, 9.6, 9.0, 12.0, 0.95),
                SEG(9.0, 9.6, 7.0, 12.0, 0.95),
                # ECO bypass jumper through top spare-cell box
                L([(3.8, 10.8), (3.8, 4.6), (5.8, 4.6)], w=1.0, cap="flat", join="mitre"),
                BOX(5.8, 2.6, 4.4, 4.0, sw=1.0),
                L([(10.2, 4.6), (12.2, 4.6), (12.2, 10.8)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 39. sram-macro-compiler (0xF6F6): Compiled SRAM macro array with row decoder & sense-amp periphery
        (
            "sram-macro-compiler",
            0xF6F6,
            "Compiled SRAM Bitcell Macro",
            ["sram-macro-compiler", "1rw-2p-sram", "memory-compiler"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            OPENROAD_URL,
            U(
                BOX(1.6, 1.6, 12.8, 12.8, sw=1.0),
                # Row decoder column on left & sense-amp row at bottom
                SEG(4.8, 1.6, 4.8, 14.4, 1.0),
                SEG(1.6, 11.2, 14.4, 11.2, 1.0),
                # Bitcell array grid in upper-right quadrant
                SEG(8.0, 1.6, 8.0, 11.2, 0.9),
                SEG(11.2, 1.6, 11.2, 11.2, 0.9),
                SEG(4.8, 4.8, 14.4, 4.8, 0.9),
                SEG(4.8, 8.0, 14.4, 8.0, 0.9),
            ),
        ),
        # 40. efuse-otp-array (0xF6F7): Non-volatile eFuse / OTP bank with intact & programmed fuse links
        (
            "efuse-otp-array",
            0xF6F7,
            "eFuse & OTP Non-Volatile Array",
            ["efuse-otp-array", "otp-fuse-bank", "anti-fuse-key"],
            "Chip Engineering & EDA",
            "Synthesis, LEC, Lint & Memory",
            FLOW_URL,
            U(
                SEG(2.4, 1.6, 2.4, 14.4, 1.05),
                SEG(13.6, 1.6, 13.6, 14.4, 1.05),
                # Top intact fuse
                SEG(2.4, 4.2, 5.8, 4.2, 1.0),
                BOX(5.8, 3.0, 4.4, 2.4, sw=0.95),
                SEG(10.2, 4.2, 13.6, 4.2, 1.0),
                # Middle blown/programmed eFuse (open gap)
                SEG(2.4, 8.0, 6.0, 8.0, 1.0),
                DOT(6.0, 8.0, 0.75),
                DOT(10.0, 8.0, 0.75),
                SEG(10.0, 8.0, 13.6, 8.0, 1.0),
                # Bottom intact fuse
                SEG(2.4, 11.8, 5.8, 11.8, 1.0),
                BOX(5.8, 10.6, 4.4, 2.4, sw=0.95),
                SEG(10.2, 11.8, 13.6, 11.8, 1.0),
            ),
        ),

        # =====================================================================
        # TEAM 6: DFT, SCAN, MBIST, IJTAG & SILICON DEBUG TEAM (0xF6F8 - 0xF6FF)
        # =====================================================================
        # 41. dft-scan-chain (0xF6F8): 3 scan flip-flops stitched in serpentine SI -> SO shift chain
        (
            "dft-scan-chain",
            0xF6F8,
            "DFT Mux-D Scan Chain Stitch",
            ["dft-scan-chain", "scan-shift-chain", "edt-scan"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                BOX(1.4, 3.8, 2.6, 8.4, sw=0.95),
                BOX(6.7, 3.8, 2.6, 8.4, sw=0.95),
                BOX(12.0, 3.8, 2.6, 8.4, sw=0.95),
                SEG(4.0, 10.4, 5.35, 10.4, 0.95),
                SEG(5.35, 5.6, 5.35, 10.4, 0.95),
                SEG(5.35, 5.6, 6.7, 5.6, 0.95),
                SEG(9.3, 10.4, 10.65, 10.4, 0.95),
                SEG(10.65, 5.6, 10.65, 10.4, 0.95),
                SEG(10.65, 5.6, 12.0, 5.6, 0.95),
            ),
        ),
        # 42. atpg-fault-stuck (0xF6F9): Signal net with stuck-at fault lightning strike & observe node
        (
            "atpg-fault-stuck",
            0xF6F9,
            "ATPG Stuck-At & Transition Fault",
            ["atpg-fault-stuck", "stuck-at-0-1", "fault-coverage"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                SEG(1.2, 9.6, 12.2, 9.6, 1.0),
                RING(13.4, 9.6, 1.3, sw=1.0),
                L([(9.2, 1.6), (6.4, 6.2), (9.2, 6.2), (6.8, 13.8)], w=1.05, cap="flat", join="mitre"),
            ),
        ),
        # 43. mbist-collar-mem (0xF6FA): SRAM block surrounded by U-shaped MBIST march-test collar & arrow
        (
            "mbist-collar-mem",
            0xF6FA,
            "Memory BIST (MBIST) & BISR Collar",
            ["mbist-collar-mem", "bist-sram-repair", "bira-bisr"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                BOX(5.0, 4.6, 6.0, 6.8, sw=1.0),
                SEG(5.0, 8.0, 11.0, 8.0, 0.9),
                SEG(8.0, 4.6, 8.0, 11.4, 0.9),
                L([(13.8, 5.0), (13.8, 13.8), (2.2, 13.8), (2.2, 2.2), (11.6, 2.2)], w=1.0, cap="flat", join="mitre"),
                _ah_right(11.8, 2.2, arm=1.6, sw=1.0),
            ),
        ),
        # 44. lbist-misr-prpg (0xF6FB): PRPG LFSR feedback loop driving scan channels into MISR signature box
        (
            "lbist-misr-prpg",
            0xF6FB,
            "Logic BIST (PRPG + MISR Signature)",
            ["lbist-misr-prpg", "lfsr-signature", "in-field-bist"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                BOX(1.4, 3.8, 3.2, 8.4, sw=1.0),
                BOX(11.4, 3.8, 3.2, 8.4, sw=1.0),
                SEG(4.6, 5.4, 11.4, 5.4, 1.0),
                SEG(4.6, 8.0, 11.4, 8.0, 1.0),
                SEG(4.6, 10.6, 11.4, 10.6, 1.0),
                # Feedback tap loop over PRPG
                L([(4.6, 3.8), (4.6, 1.8), (1.4, 1.8), (1.4, 3.8)], w=0.95, cap="flat", join="mitre"),
                DOT(13.0, 8.0, 0.7),
            ),
        ),
        # 45. boundary-scan-bsdl (0xF6FC): IEEE 1149.1 package ring with chained boundary-scan cells
        (
            "boundary-scan-bsdl",
            0xF6FC,
            "IEEE 1149.1 Boundary-Scan (BSDL)",
            ["boundary-scan-bsdl", "jtag-bsr-ring", "extest-pads"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                BOX(3.2, 3.2, 9.6, 9.6, sw=1.0),
                BOX(6.0, 6.0, 4.0, 4.0, sw=1.0),
                FILL_BOX(5.0, 1.2, 1.8, 2.0),
                FILL_BOX(9.2, 1.2, 1.8, 2.0),
                FILL_BOX(5.0, 12.8, 1.8, 2.0),
                FILL_BOX(9.2, 12.8, 1.8, 2.0),
                FILL_BOX(1.2, 5.0, 2.0, 1.8),
                FILL_BOX(1.2, 9.2, 2.0, 1.8),
                FILL_BOX(12.8, 5.0, 2.0, 1.8),
                FILL_BOX(12.8, 9.2, 2.0, 1.8),
            ),
        ),
        # 46. ijtag-1687-sib (0xF6FD): IEEE 1687 IJTAG scan highway with Segment Insertion Bit (SIB) branch to TDR
        (
            "ijtag-1687-sib",
            0xF6FD,
            "IEEE 1687 IJTAG & SIB Network",
            ["ijtag-1687-sib", "tdr-sib-network", "reconfig-scan"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                SEG(1.2, 11.4, 5.8, 11.4, 1.0),
                RING(8.0, 11.4, 2.1, sw=1.0),
                DOT(8.0, 11.4, 0.7),
                SEG(10.2, 11.4, 14.8, 11.4, 1.0),
                # Reconfigurable TDR instrument loop above SIB
                BOX(4.4, 2.0, 7.2, 4.2, sw=1.0),
                L([(5.8, 9.8), (5.8, 6.2)], w=1.0),
                L([(10.2, 6.2), (10.2, 9.8)], w=1.0),
            ),
        ),
        # 47. occ-onchip-clock (0xF6FE): On-Chip Clock Controller (slow scan shift -> fast at-speed launch/capture)
        (
            "occ-onchip-clock",
            0xF6FE,
            "On-Chip At-Speed Clock Controller (OCC)",
            ["occ-onchip-clock", "at-speed-launch-capture", "dft-occ"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                BOX(1.4, 2.2, 13.2, 11.6, sw=1.0),
                L([
                    (2.8, 10.6), (5.2, 10.6), (5.2, 6.4), (7.2, 6.4), (7.2, 10.6),
                    (8.8, 10.6), (8.8, 4.8), (10.2, 4.8), (10.2, 10.6),
                    (11.6, 10.6), (11.6, 4.8), (13.0, 4.8), (13.0, 10.6),
                ], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 48. silicon-trace-ela (0xF6FF): Embedded Logic Analyzer trigger reticle + on-chip trace lanes
        (
            "silicon-trace-ela",
            0xF6FF,
            "Embedded Logic Analyzer & Silicon Trace",
            ["silicon-trace-ela", "coresight-ela-trace", "dfd-trigger"],
            "Chip Engineering & EDA",
            "DFT, Scan, MBIST & Silicon Debug",
            FLOW_URL,
            U(
                RING(6.0, 6.0, 3.6, sw=1.0),
                SEG(6.0, 1.2, 6.0, 3.4, 1.0),
                SEG(6.0, 8.6, 6.0, 10.8, 1.0),
                SEG(1.2, 6.0, 3.4, 6.0, 1.0),
                SEG(8.6, 6.0, 10.8, 6.0, 1.0),
                DOT(6.0, 6.0, 0.8),
                SEG(9.8, 11.8, 14.8, 11.8, 1.0),
                SEG(5.0, 14.0, 14.8, 14.0, 1.0),
            ),
        ),

        # =====================================================================
        # TEAM 7: PHYSICAL DESIGN (PD), FLOORPLAN, PNR, CTS & SIGNOFF TEAM (0xF700 - 0xF707)
        # =====================================================================
        # 49. floorplan-die-halo (0xF700): Die floorplan partitioning with hard-macro blocks & core channels
        (
            "floorplan-die-halo",
            0xF700,
            "Die Floorplan & Macro Partitioning",
            ["floorplan-die-halo", "def-floorplan", "io-core-partition"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENROAD_URL,
            U(
                BOX(1.6, 1.6, 12.8, 12.8, sw=1.0),
                BOX(3.4, 3.4, 4.2, 5.2, sw=1.0),
                BOX(9.2, 3.4, 3.4, 3.4, sw=1.0),
                BOX(3.4, 10.2, 9.2, 2.4, sw=1.0),
            ),
        ),
        # 50. macro-keepout-grid (0xF701): Hard macro core inside concentric keepout placement blockage halo
        (
            "macro-keepout-grid",
            0xF701,
            "Hard Macro Keepout & Blockage Halo",
            ["macro-keepout-grid", "placement-blockage", "halo-margin"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENROAD_URL,
            U(
                BOX(4.4, 4.4, 7.2, 7.2, sw=1.0),
                FILL_BOX(6.4, 6.4, 3.2, 3.2),
                # Corner halo brackets around [1.8..14.2]
                L([(1.8, 5.0), (1.8, 1.8), (5.0, 1.8)], w=1.0, cap="flat", join="mitre"),
                L([(11.0, 1.8), (14.2, 1.8), (14.2, 5.0)], w=1.0, cap="flat", join="mitre"),
                L([(1.8, 11.0), (1.8, 14.2), (5.0, 14.2)], w=1.0, cap="flat", join="mitre"),
                L([(11.0, 14.2), (14.2, 14.2), (14.2, 11.0)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 51. stdcell-row-legal (0xF702): 3 standard-cell placement site rows with legalized cell widths
        (
            "stdcell-row-legal",
            0xF702,
            "Standard-Cell Site Rows & Legalization",
            ["stdcell-row-legal", "detailed-placement", "cell-abutment"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENROAD_URL,
            U(
                BOX(1.6, 2.0, 12.8, 3.2, sw=1.0),
                SEG(5.6, 2.0, 5.6, 5.2, 0.95),
                SEG(10.6, 2.0, 10.6, 5.2, 0.95),
                BOX(1.6, 6.4, 12.8, 3.2, sw=1.0),
                SEG(7.4, 6.4, 7.4, 9.6, 0.95),
                SEG(11.4, 6.4, 11.4, 9.6, 0.95),
                BOX(1.6, 10.8, 12.8, 3.2, sw=1.0),
                SEG(4.8, 10.8, 4.8, 14.0, 0.95),
                SEG(9.4, 10.8, 9.4, 14.0, 0.95),
            ),
        ),
        # 52. cts-htree-skew (0xF703): Symmetric balanced H-tree Clock Tree Synthesis network
        (
            "cts-htree-skew",
            0xF703,
            "Balanced H-Tree Clock Tree Synthesis (CTS)",
            ["cts-htree-skew", "clock-htree", "zero-skew-cts"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENROAD_URL,
            U(
                DOT(8.0, 8.0, 1.15),
                SEG(3.6, 8.0, 12.4, 8.0, 1.0),
                SEG(3.6, 3.4, 3.6, 12.6, 1.0),
                SEG(12.4, 3.4, 12.4, 12.6, 1.0),
                FILL_BOX(2.4, 2.2, 2.4, 2.0),
                FILL_BOX(2.4, 11.8, 2.4, 2.0),
                FILL_BOX(11.2, 2.2, 2.4, 2.0),
                FILL_BOX(11.2, 11.8, 2.4, 2.0),
            ),
        ),
        # 53. pdn-power-straps (0xF704): Orthogonal VDD/VSS power delivery straps + via intersections
        (
            "pdn-power-straps",
            0xF704,
            "Power Delivery Network (PDN) Mesh",
            ["pdn-power-straps", "power-grid-stripes", "m8-m9-pdn"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENROAD_URL,
            U(
                SEG(4.4, 1.4, 4.4, 14.6, 1.1),
                SEG(11.6, 1.4, 11.6, 14.6, 1.1),
                SEG(1.4, 4.4, 14.6, 4.4, 1.1),
                SEG(1.4, 11.6, 14.6, 11.6, 1.1),
                FILL_BOX(3.3, 3.3, 2.2, 2.2),
                FILL_BOX(10.5, 3.3, 2.2, 2.2),
                FILL_BOX(3.3, 10.5, 2.2, 2.2),
                FILL_BOX(10.5, 10.5, 2.2, 2.2),
            ),
        ),
        # 54. routing-via-stack (0xF705): 3 metal layers M1/M2/M3 linked vertically by via cut pillars
        (
            "routing-via-stack",
            0xF705,
            "Multi-Layer Metal & Via Pillar Stack",
            ["routing-via-stack", "detailed-routing", "via-array-cut"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENROAD_URL,
            U(
                BOX(1.6, 2.0, 12.8, 2.4, sw=1.0),
                BOX(3.0, 6.8, 10.0, 2.4, sw=1.0),
                BOX(1.6, 11.6, 12.8, 2.4, sw=1.0),
                FILL_BOX(5.0, 4.4, 1.6, 2.4),
                FILL_BOX(9.4, 9.2, 1.6, 2.4),
            ),
        ),
        # 55. drc-spacing-check (0xF706): Two metal polygons + min-spacing caliper arrow between them
        (
            "drc-spacing-check",
            0xF706,
            "Physical Signoff DRC Spacing Check",
            ["drc-spacing-check", "klayout-drc", "min-space-rule"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENLANE_URL,
            U(
                BOX(1.4, 2.2, 3.2, 11.6, sw=1.0),
                BOX(11.4, 2.2, 3.2, 11.6, sw=1.0),
                SEG(5.2, 8.0, 10.8, 8.0, 1.0),
                _ah_left(5.2, 8.0, arm=1.5, sw=1.0),
                _ah_right(10.8, 8.0, arm=1.5, sw=1.0),
            ),
        ),
        # 56. lvs-layout-schem (0xF707): Layout polygon L-shape matched (=) against transistor gate symbol
        (
            "lvs-layout-schem",
            0xF707,
            "Layout-Versus-Schematic (LVS) Signoff",
            ["lvs-layout-schem", "netlist-vs-gds", "lvs-clean"],
            "Chip Engineering & EDA",
            "Physical Design, PnR & Signoff",
            OPENLANE_URL,
            U(
                # Left layout L-polygon
                LOOP([(1.4, 2.4), (4.6, 2.4), (4.6, 9.8), (6.4, 9.8), (6.4, 13.6), (1.4, 13.6)], w=1.0),
                # Center match bars
                SEG(7.2, 6.8, 9.2, 6.8, 1.0),
                SEG(7.2, 9.2, 9.2, 9.2, 1.0),
                # Right MOSFET schematic gate
                SEG(10.8, 4.2, 10.8, 11.8, 1.0),
                SEG(9.6, 8.0, 10.8, 8.0, 1.0),
                L([(14.2, 2.4), (14.2, 5.4), (12.0, 5.4), (12.0, 10.6), (14.2, 10.6), (14.2, 13.6)], w=1.0, cap="flat", join="mitre"),
            ),
        ),

        # =====================================================================
        # TEAM 8: STA TIMING, UPF POWER, EM-IR & POST-SILICON LAB TEAM (0xF708 - 0xF70F)
        # =====================================================================
        # 57. sta-setup-hold (0xF708): Capture clock edge + setup/hold window & data arrival arrow
        (
            "sta-setup-hold",
            0xF708,
            "Static Timing Analysis (STA Setup/Hold)",
            ["sta-setup-hold", "opensta-slack", "setup-hold-window"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            OPENROAD_URL,
            U(
                L([(1.4, 13.2), (9.6, 13.2), (9.6, 2.4), (14.6, 2.4)], w=1.0, cap="flat", join="mitre"),
                # Setup window dashed/bracket marker & arrival arrow
                SEG(5.4, 3.0, 5.4, 10.4, 0.95),
                SEG(1.4, 6.8, 8.4, 6.8, 1.0),
                _ah_right(8.5, 6.8, arm=1.6, sw=1.0),
            ),
        ),
        # 58. sdc-clock-constraint (0xF709): Clock period square wave under T_clk span dimension bar
        (
            "sdc-clock-constraint",
            0xF709,
            "SDC Clock Period & I/O Constraint",
            ["sdc-clock-constraint", "create-clock-sdc", "io-delay-spec"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            OPENROAD_URL,
            U(
                L([(1.4, 13.0), (3.4, 13.0), (3.4, 7.2), (8.0, 7.2), (8.0, 13.0), (12.6, 13.0), (12.6, 7.2), (14.6, 7.2)], w=1.0, cap="flat", join="mitre"),
                SEG(3.4, 2.4, 3.4, 5.2, 0.95),
                SEG(12.6, 2.4, 12.6, 5.2, 0.95),
                SEG(3.4, 3.6, 12.6, 3.6, 1.0),
            ),
        ),
        # 59. spef-rc-parasitic (0xF70A): Extracted interconnect resistor zig-zag + shunt capacitor plates
        (
            "spef-rc-parasitic",
            0xF70A,
            "SPEF RC Parasitic Extraction (PEX)",
            ["spef-rc-parasitic", "pex-rc-network", "coupling-cap"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            OPENLANE_URL,
            U(
                L([(1.2, 4.8), (3.2, 4.8), (4.2, 2.6), (5.8, 7.0), (7.4, 2.6), (9.0, 7.0), (10.0, 4.8), (14.8, 4.8)], w=1.0, cap="flat", join="mitre"),
                SEG(11.8, 4.8, 11.8, 8.8, 1.0),
                SEG(9.6, 8.8, 14.0, 8.8, 1.0),
                SEG(9.6, 10.8, 14.0, 10.8, 1.0),
                SEG(11.8, 10.8, 11.8, 14.0, 1.0),
                SEG(10.2, 14.0, 13.4, 14.0, 1.0),
            ),
        ),
        # 60. upf-power-domain (0xF70B): IEEE 1801 UPF power-gated voltage island with header switch
        (
            "upf-power-domain",
            0xF70B,
            "IEEE 1801 UPF Power-Gated Domain",
            ["upf-power-domain", "power-switch-iso", "retention-els"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            FLOW_URL,
            U(
                BOX(2.0, 5.6, 12.0, 8.6, sw=1.0),
                # Top VDD header power switch blade
                SEG(2.6, 2.6, 6.2, 2.6, 1.0),
                SEG(6.2, 2.6, 9.4, 1.2, 1.0),
                SEG(9.8, 2.6, 13.4, 2.6, 1.0),
                DOT(6.2, 2.6, 0.7),
                DOT(9.8, 2.6, 0.7),
                # Power bolt / rail inside island
                L([(8.6, 7.2), (6.8, 9.8), (9.0, 9.8), (7.4, 12.6)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 61. ir-drop-heatmap (0xF70C): Die frame with concentric EM-IR voltage droop hotspot rings
        (
            "ir-drop-heatmap",
            0xF70C,
            "EM-IR Voltage Drop & Hotspot Map",
            ["ir-drop-heatmap", "em-ir-hotspot", "rail-droop"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            OPENROAD_URL,
            U(
                BOX(1.8, 1.8, 12.4, 12.4, sw=1.0),
                RING(8.0, 8.0, 3.8, sw=0.95),
                RING(8.0, 8.0, 1.9, sw=0.95),
                DOT(8.0, 8.0, 0.75),
            ),
        ),
        # 62. wafer-map-bin (0xF70D): 300mm Silicon wafer sort map with bottom alignment notch & die grid
        (
            "wafer-map-bin",
            0xF70D,
            "Silicon Wafer Sort & Yield Bin Map",
            ["wafer-map-bin", "wafer-notch-die", "cp-wafer-sort"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            FLOW_URL,
            U(
                ARC(8.0, 8.0, 6.2, 108, 432, sw=1.0),
                L([(6.4, 13.9), (8.0, 12.4), (9.6, 13.9)], w=1.0, cap="flat", join="mitre"),
                SEG(4.2, 6.2, 11.8, 6.2, 0.9),
                SEG(4.2, 9.8, 11.8, 9.8, 0.9),
                SEG(6.2, 4.2, 6.2, 11.8, 0.9),
                SEG(9.8, 4.2, 9.8, 11.8, 0.9),
            ),
        ),
        # 63. shmoo-plot-vdd-freq (0xF70E): Post-silicon VDD vs Frequency Shmoo pass/fail staircase plot
        (
            "shmoo-plot-vdd-freq",
            0xF70E,
            "Post-Silicon VDD/Freq Shmoo Plot",
            ["shmoo-plot-vdd-freq", "silicon-shmoo", "margin-characterization"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            FLOW_URL,
            U(
                L([(2.2, 1.8), (2.2, 13.8), (14.4, 13.8)], w=1.0, cap="flat", join="mitre"),
                # Stepped Shmoo pass envelope boundary + pass check dots
                L([(4.2, 13.8), (4.2, 10.2), (7.2, 10.2), (7.2, 7.0), (10.6, 7.0), (10.6, 3.8), (14.2, 3.8)], w=1.0, cap="flat", join="mitre"),
                DOT(9.2, 11.4, 0.7),
                DOT(12.2, 8.6, 0.7),
                DOT(12.2, 11.4, 0.7),
            ),
        ),
        # 64. ate-probe-card (0xF70F): ATE tester cantilever probe needles touching down onto silicon die pads
        (
            "ate-probe-card",
            0xF70F,
            "ATE Probe Card & Silicon Bring-Up",
            ["ate-probe-card", "wafer-prober-ate", "slt-socket-bringup"],
            "Chip Engineering & EDA",
            "STA Timing, UPF Power & Post-Silicon Lab",
            FLOW_URL,
            U(
                BOX(4.8, 8.8, 6.4, 5.2, sw=1.0),
                DOT(6.6, 10.8, 0.65),
                DOT(9.4, 10.8, 0.65),
                # Left & right angled cantilever probe needles from upper probe ring
                SEG(1.4, 2.4, 14.6, 2.4, 1.05),
                L([(2.6, 2.4), (2.6, 4.8), (6.4, 9.8)], w=1.0, cap="flat", join="mitre"),
                L([(13.4, 2.4), (13.4, 4.8), (9.6, 9.8)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
    ]
    from codicon_composite_kit import build_v6_5_codicon_composed_overrides
    composed_overrides = build_v6_5_codicon_composed_overrides()
    icons = [
        (t[0], t[1], t[2], t[3], t[4], t[5], t[6], composed_overrides[t[0]]) if t[0] in composed_overrides else t
        for t in icons
    ]
    return icons
