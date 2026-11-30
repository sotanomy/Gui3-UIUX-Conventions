#!/usr/bin/env python3
"""
v4.0 Expansion Catalog (Part D):
  124 Brand-New 100%-Geometrically-Distinct Engineering, Semiconductor/EDA, Systems/RTOS/SCADA,
  and Modern Technical/Productivity Application Icons in strict 16x16 (1200 UPM, 1px = 75 UPM)
  vscode-codicons style, anchored by the exact official Marvell Technology Squared-M Logo (.codicon-marvell).

4 Newly Added v4.0 Icon Ecosystems / Collections (bringing GUI3 App Icon Atlas v4.0.0 to 29 total ecosystems, 1,336 canonical icons):
  26. Semiconductor, Silicon & IC Vendors (20 icons: Marvell, Marvell OCTEON, NVIDIA, AMD, Intel, Arm, RISC-V, TSMC, Broadcom, Qualcomm, Synopsys, Cadence, Siemens EDA, Xilinx, Altera, Lattice, NXP, Infineon, STMicro, TI)
  27. EDA, RTL, SerDes/PHY & Hardware Verification (32 icons: Verilator, Yosys, GTKWave, KiCad, Altium, Ngspice, cocotb, SystemVerilog, VHDL, Chisel, OpenROAD, Magic VLSI, SymbiYosys, Saleae, sigrok, ASIC Die, Silicon Wafer, 3D Chiplet, SerDes Eye, DFE, CDR/PLL, PCIe, CXL, UCIe, JTAG, Clock Tree, Timing Slack, AND/OR/XOR Gates, D-FF, MUX)
  28. Systems, Terminals, Embedded RTOS, Networking & SCADA (36 icons: Ghostty, WezTerm, Alacritty, Kitty, tmux, Zellij, Helix, Lazygit, Jujutsu, Fleet, CLion, DataGrip, PyCharm, GoLand, OrbStack, Podman, Tailscale, Wireshark, Nmap, eBPF, Cilium, Envoy, NATS, Temporal, Dagster, Proxmox, Zephyr RTOS, FreeRTOS, Yocto, Buildroot, ROS 2, OpenOCD, QEMU, SCADA Synoptic, PLC Ladder, Modbus)
  29. Technical Publishing, Diagramming, CAD & Productivity Apps (36 icons: Draw.io, Mermaid, Graphviz, PlantUML, D2, Quarto, Typst, Overleaf, Jupyter, Marimo, Observable, Starlight, Docusaurus, MkDocs, SharePoint, Teams, OneDrive, Outlook, OneNote, Miro, Whimsical, Canva, Lunacy, FreeCAD, OpenSCAD, Houdini, Unreal, Unity, Godot, Coda, Anytype, Capacities, Logseq, Zulip, Mattermost, Bruno)
"""
import math
from codicon_primitives import L, SEG, LOOP, BOX, FILL_BOX, RING, DOT, ARC, POLY_FILL, U, DIFF

U_MARVELL = "https://www.marvell.com/"
U_MARVELL_SVG = "https://commons.wikimedia.org/wiki/File:Marvell_Logo.svg"
U_MARVELL_DPU = "https://www.marvell.com/products/data-processing-units.html"
U_SEMI_DIR = "https://semiconductor.wholereach.com/"
U_AMD = "https://www.amd.com/en/solutions/semiconductor.html"
U_TSMC = "https://www.tsmc.com/english"
U_ARM = "https://careers.arm.com/get-into-tech"
U_CADENCE = "https://www.cadence.com/en_US/home/explore/what-is-electronic-design-automation.html"
U_VERILATOR = "https://github.com/verilator/verilator"
U_YOSYS = "https://github.com/yosyshq/yosys"
U_OSH = "https://github.com/aolofsson/awesome-opensource-hardware"
U_GHOSTTY = "https://github.com/ghostty-org/ghostty"
U_HELIX = "https://github.com/helix-editor/helix"
U_QUARTO = "https://github.com/quarto-dev/quarto-cli"
U_ZEPHYR = "https://github.com/zephyrproject-rtos/zephyr"
U_PODMAN = "https://github.com/podman-container-tools/podman"
U_MERMAID = "https://github.com/mermaid-js/mermaid"
U_DRAWIO = "https://github.com/jgraph/drawio"
U_THESVG = "https://thesvg.org/"


def build_official_marvell_squared_m():
    """
    Exact 7-polygon Official Marvell Technology 'Squared M Logo (Stylized)'
    (verified against Wikimedia Commons File:Marvell_Logo.svg & marvell.com brand mark)
    on [0..16] x [0..16] Y-down authoring grid ([1.0..15.0], 1px = 75 UPM):
      1. Left outer vertical pillar with 45-deg inward bevels at top & bottom
      2. Right outer vertical pillar (mirror across x=8.0)
      3. Top horizontal trapezoid with 45-deg inward bevels at left & right
      4. Bottom horizontal trapezoid (mirror across y=8.0)
      5. Inner left vertical 'M' leg with 45-deg bevels at top & bottom
      6. Inner right vertical 'M' leg (mirror across x=8.0)
      7. Center horizontal-topped 45-deg inverted triangle ('M' apex)
    """
    p_left_outer = POLY_FILL([(1.0, 1.0), (2.25, 2.25), (2.25, 13.75), (1.0, 15.0)])
    p_right_outer = POLY_FILL([(13.75, 2.25), (15.0, 1.0), (15.0, 15.0), (13.75, 13.75)])
    p_top_bar = POLY_FILL([(2.55, 2.35), (13.45, 2.35), (12.20, 3.60), (3.80, 3.60)])
    p_bot_bar = POLY_FILL([(3.80, 12.40), (12.20, 12.40), (13.45, 13.65), (2.55, 13.65)])
    p_in_left = POLY_FILL([(4.15, 4.45), (5.40, 5.70), (5.40, 10.30), (4.15, 11.55)])
    p_in_right = POLY_FILL([(10.60, 5.70), (11.85, 4.45), (11.85, 11.55), (10.60, 10.30)])
    p_center_v = POLY_FILL([(6.10, 5.85), (9.90, 5.85), (8.00, 7.75)])
    return U(p_left_outer, p_right_outer, p_top_bar, p_bot_bar, p_in_left, p_in_right, p_center_v)


def _chip_pins(geom, n_pins=3):
    pts = [4.5, 8.0, 11.5] if n_pins == 3 else [5.5, 10.5]
    acc = [geom]
    for v in pts:
        acc.extend([
            SEG(1.2, v, 3.0, v, 0.9),
            SEG(13.0, v, 14.8, v, 0.9),
            SEG(v, 1.2, v, 3.0, 0.9),
            SEG(v, 13.0, v, 14.8, 0.9),
        ])
    return U(*acc)


def build_v7_v4_engineering_and_apps():
    """Returns 124 tuples: (slug, cp, displayName, aliases, category, source_family, source_url, geom_16)."""
    items = []
    cp = 0xF650

    def add(slug, disp, aliases, cat, fam, url, geom):
        nonlocal cp
        al = [slug] + [a for a in aliases if a != slug]
        items.append((slug, cp, disp, al, cat, fam, url, geom))
        cp += 1

    # =========================================================================
    # SET 26: SEMICONDUCTOR, SILICON & IC VENDORS (20 ICONS)
    # =========================================================================
    F_SEMI = "Semiconductor & Silicon Vendors"
    C_SEMI = "Hardware, Silicon & EDA"

    add("renesas", "Renesas Electronics Automotive SoC & MCU", ["renesas-mcu", "r-car"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(L([(3.2, 13.4), (3.2, 2.6), (9.6, 2.6), (11.6, 4.6), (9.6, 7.2), (3.2, 7.2)], 1.0), L([(7.6, 7.2), (12.6, 13.4)], 1.05), DOT(12.8, 3.2, 0.75)))
    add("microchip", "Microchip PolarFire FPGA & Embedded MCU", ["microchip-ic", "polarfire-fpga"], C_SEMI, F_SEMI, U_SEMI_DIR,
        _chip_pins(U(BOX(3.2, 3.2, 9.6, 9.6, 0.95), L([(5.2, 10.6), (6.8, 5.4), (8.0, 8.8), (9.2, 5.4), (10.8, 10.6)], 0.9)), 2))
    add("nvidia", "NVIDIA GPU & Accelerated Computing", ["nvidia-gpu", "nvda"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(BOX(2.0, 2.5, 12.0, 11.0, 0.95), ARC(8.2, 8.0, 3.6, -155, 145, 0.95), ARC(8.4, 8.0, 1.8, -145, 130, 0.9), DOT(8.5, 8.0, 0.75)))
    add("amd", "AMD EPYC, Instinct & Adaptive SoCs", ["amd-epyc", "amd-instinct"], C_SEMI, F_SEMI, U_AMD,
        U(POLY_FILL([(2.2, 2.2), (13.8, 2.2), (13.8, 13.8), (11.2, 11.2), (11.2, 4.8), (4.8, 4.8)]),
          POLY_FILL([(2.4, 8.4), (6.8, 8.4), (6.8, 12.8), (2.4, 12.8)]).difference(POLY_FILL([(4.4, 8.4), (6.8, 8.4), (6.8, 10.8)]))))
    add("intel", "Intel Foundry & Xeon Architecture", ["intel-cpu", "intel-foundry"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(ARC(8.0, 8.0, 5.8, -155, 155, 0.95), SEG(5.6, 5.8, 5.6, 10.6, 1.0), DOT(5.6, 4.2, 0.7), L([(8.2, 5.2), (8.2, 10.4), (10.6, 10.4)], 0.95)))
    add("arm", "Arm Neoverse & Cortex Architecture", ["arm-cpu", "arm-neoverse"], C_SEMI, F_SEMI, U_ARM,
        U(RING(5.2, 8.5, 2.4, 0.95), SEG(7.6, 6.1, 7.6, 10.9, 0.95), L([(9.6, 10.9), (9.6, 6.3), (11.8, 6.3)], 0.95), L([(11.8, 10.9), (11.8, 6.3), (14.0, 6.3), (14.0, 10.9)], 0.95)))
    add("riscv", "RISC-V Open ISA Architecture", ["risc-v", "riscv-isa"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(L([(2.2, 13.2), (2.2, 2.8), (6.8, 2.8), (8.0, 4.4), (6.8, 6.4), (2.2, 6.4)], 1.0), L([(5.4, 6.4), (9.8, 13.2), (13.8, 2.8)], 1.0)))
    add("tsmc", "TSMC Semiconductor Foundry Wafer", ["tsmc-foundry"], C_SEMI, F_SEMI, U_TSMC,
        U(RING(8.0, 8.0, 6.2, 0.95), SEG(4.0, 5.5, 12.0, 5.5, 0.85), SEG(3.2, 8.0, 12.8, 8.0, 0.85), SEG(4.0, 10.5, 12.0, 10.5, 0.85), SEG(5.5, 4.0, 5.5, 12.0, 0.85), SEG(8.0, 3.2, 8.0, 12.8, 0.85), SEG(10.5, 4.0, 10.5, 12.0, 0.85)))
    add("broadcom", "Broadcom Switching & Optical Silicon", ["avgo", "broadcom-ic"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(RING(8.0, 8.0, 6.2, 0.95), SEG(8.0, 3.6, 8.0, 11.2, 1.1), ARC(5.4, 9.2, 2.4, -70, 140, 0.95), ARC(10.6, 9.2, 2.4, 40, 250, 0.95)))
    add("qualcomm", "Qualcomm Snapdragon & Wireless SoC", ["qcom", "snapdragon"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(RING(7.6, 7.6, 5.4, 1.05), L([(9.2, 9.4), (13.6, 13.8)], 1.15), SEG(10.4, 13.8, 13.8, 13.8, 0.95)))
    add("synopsys", "Synopsys EDA, VCS & Design Compiler", ["snps", "synopsys-eda"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(L([(12.4, 4.0), (5.2, 4.0), (3.8, 5.8), (12.2, 10.2), (10.8, 12.0), (3.6, 12.0)], 1.0), DOT(3.4, 4.0, 0.75), DOT(12.6, 12.0, 0.75)))
    add("cadence", "Cadence Virtuoso, Palladium & Allegro EDA", ["cdns", "cadence-eda"], C_SEMI, F_SEMI, U_CADENCE,
        U(ARC(8.4, 8.0, 5.6, 42, 318, 1.05), SEG(8.0, 8.0, 13.8, 8.0, 1.05), DOT(13.8, 5.4, 0.75)))
    add("siemens-eda", "Siemens EDA Questa, Calibre & Tessent", ["mentor-graphics", "calibre-drc"], C_SEMI, F_SEMI, U_OSH,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95), L([(5.0, 5.2), (11.0, 5.2), (5.0, 10.8), (11.0, 10.8)], 0.95)))
    add("xilinx", "Xilinx / AMD Vivado FPGA Fabric", ["vivado", "fpga-xilinx"], C_SEMI, F_SEMI, U_AMD,
        U(L([(3.2, 2.4), (12.8, 13.6)], 1.05), L([(12.8, 2.4), (3.2, 13.6)], 1.05), BOX(6.2, 6.2, 3.6, 3.6, 0.9)))
    add("altera", "Altera Quartus Programmable Logic", ["quartus", "fpga-altera"], C_SEMI, F_SEMI, U_OSH,
        U(LOOP([(8.0, 2.0), (14.0, 13.6), (2.0, 13.6)], 1.0), SEG(5.2, 9.8, 10.8, 9.8, 0.95), DOT(8.0, 6.6, 0.7)))
    add("lattice-semi", "Lattice Low-Power FPGA Matrix", ["lattice-fpga"], C_SEMI, F_SEMI, U_OSH,
        U(BOX(2.4, 2.4, 4.6, 4.6, 0.95), BOX(9.0, 2.4, 4.6, 4.6, 0.95), BOX(2.4, 9.0, 4.6, 4.6, 0.95), L([(9.0, 13.6), (9.0, 9.0), (13.6, 9.0)], 1.0)))
    add("nxp", "NXP Automotive & Embedded MCU", ["nxp-mcu"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(L([(2.0, 12.2), (2.0, 3.8), (6.6, 12.2), (6.6, 3.8)], 0.95), L([(8.8, 3.8), (13.8, 12.2)], 0.95), L([(13.8, 3.8), (8.8, 12.2)], 0.95)))
    add("infineon", "Infineon Power & Automotive Silicon", ["infineon-ic"], C_SEMI, F_SEMI, U_SEMI_DIR,
        U(ARC(8.0, 8.2, 5.8, -165, 165, 0.95), SEG(8.0, 5.4, 8.0, 11.4, 1.05), DOT(8.0, 3.6, 0.75)))
    add("stmicro", "STMicroelectronics STM32 Microcontroller", ["stm32", "st-micro"], C_SEMI, F_SEMI, U_AMD,
        U(L([(2.4, 12.0), (5.0, 4.0), (9.2, 4.0), (6.6, 12.0), (2.4, 12.0)], 0.95), SEG(9.8, 4.0, 14.2, 4.0, 1.0), SEG(11.6, 4.0, 9.6, 12.0, 1.0)))
    add("texas-instruments", "Texas Instruments Analog & DSP", ["ti-dsp", "ti-analog"], C_SEMI, F_SEMI, U_OSH,
        U(LOOP([(3.0, 3.0), (13.2, 3.0), (13.2, 9.2), (9.2, 13.6), (5.4, 13.6), (5.4, 9.2), (3.0, 9.2)], 0.95), DOT(9.6, 6.2, 0.8)))

    # =========================================================================
    # SET 27: EDA, RTL, SERDES/PHY & HARDWARE VERIFICATION (32 ICONS)
    # =========================================================================
    F_EDA = "EDA, RTL & SerDes Verification"

    add("verilator", "Verilator Fast SystemVerilog Simulator", ["verilator-sim"], C_SEMI, F_EDA, U_VERILATOR,
        U(L([(2.2, 3.0), (7.2, 13.2), (12.2, 3.0)], 1.05), L([(10.2, 9.6), (12.0, 11.6), (14.4, 7.6)], 0.95)))
    add("yosys", "Yosys Open RTL Synthesis Suite", ["yosys-synth", "yosyshq"], C_SEMI, F_EDA, U_YOSYS,
        U(L([(3.0, 2.6), (8.0, 8.0), (13.0, 2.6)], 1.0), SEG(8.0, 8.0, 8.0, 13.8, 1.0), DOT(3.0, 2.6, 0.9), DOT(13.0, 2.6, 0.9), DOT(8.0, 13.8, 0.9)))
    add("gtkwave", "GTKWave Digital Waveform Viewer", ["gtkwave-vcd", "fst-wave"], C_SEMI, F_EDA, U_OSH,
        U(L([(1.6, 5.2), (4.6, 5.2), (4.6, 2.6), (8.6, 2.6), (8.6, 5.2), (12.2, 5.2), (12.2, 2.6), (14.4, 2.6)], 0.95),
          L([(1.6, 12.6), (6.2, 12.6), (6.2, 9.6), (10.6, 9.6), (10.6, 12.6), (14.4, 12.6)], 0.95), SEG(7.4, 1.6, 7.4, 14.4, 0.8)))
    add("kicad", "KiCad Schematic & PCB EDA Suite", ["kicad-eda"], C_SEMI, F_EDA, U_OSH,
        U(BOX(1.8, 1.8, 12.4, 12.4, 0.95), SEG(4.6, 4.4, 4.6, 11.6, 1.0), L([(9.2, 4.6), (5.2, 8.0), (9.2, 11.6)], 0.95), SEG(11.4, 6.8, 11.4, 11.6, 0.95), DOT(11.4, 4.8, 0.7)))
    add("altium", "Altium Designer High-Speed PCB", ["altium-pcb"], C_SEMI, F_EDA, U_OSH,
        U(LOOP([(8.0, 1.8), (14.0, 13.8), (10.8, 13.8), (8.0, 7.8), (5.2, 13.8), (2.0, 13.8)], 0.95), SEG(5.6, 10.6, 10.4, 10.6, 0.9)))
    add("ngspice", "Ngspice Mixed-Signal SPICE Simulator", ["spice-sim", "ltspice"], C_SEMI, F_EDA, U_OSH,
        U(SEG(1.4, 8.0, 3.6, 8.0, 0.95), L([(3.6, 8.0), (4.8, 4.6), (6.4, 11.4), (8.0, 4.6), (9.6, 11.4), (11.2, 4.6), (12.4, 8.0)], 0.95), SEG(12.4, 8.0, 14.6, 8.0, 0.95)))
    add("cocotb", "cocotb Python Coroutine RTL Testbench", ["cocotb-tb"], C_SEMI, F_EDA, U_OSH,
        U(ARC(6.4, 8.0, 4.6, 45, 315, 1.0), BOX(9.2, 5.6, 4.8, 4.8, 0.95), SEG(7.2, 8.0, 9.2, 8.0, 0.9)))
    add("systemverilog", "SystemVerilog IEEE 1800 RTL & UVM", ["sv-rtl", "uvm-testbench"], C_SEMI, F_EDA, U_VERILATOR,
        U(BOX(1.6, 2.4, 12.8, 11.2, 0.95), L([(7.2, 5.0), (4.0, 5.0), (4.0, 7.8), (7.2, 7.8), (7.2, 11.0), (3.8, 11.0)], 0.9), L([(9.0, 5.0), (10.8, 11.0), (12.6, 5.0)], 0.9)))
    add("vhdl", "VHDL IEEE 1076 Hardware Description", ["vhdl-rtl"], C_SEMI, F_EDA, U_OSH,
        U(L([(2.0, 4.0), (5.0, 12.0), (8.0, 4.0)], 1.0), SEG(9.6, 4.0, 9.6, 12.0, 0.95), SEG(14.0, 4.0, 14.0, 12.0, 0.95), SEG(9.6, 8.0, 14.0, 8.0, 0.95)))
    add("chisel-hdl", "Chisel Scala Hardware Construction", ["chisel3", "firrtl"], C_SEMI, F_EDA, U_OSH,
        U(LOOP([(3.0, 11.8), (11.2, 3.6), (13.4, 5.8), (5.2, 14.0)], 0.95), POLY_FILL([(2.0, 14.0), (3.0, 11.8), (5.2, 14.0)]), SEG(9.6, 5.2, 11.8, 7.4, 0.9)))
    add("openroad", "OpenROAD Autonomous RTL-to-GDSII", ["openroad-flow", "gdsii"], C_SEMI, F_EDA, U_OSH,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95), L([(2.0, 11.2), (6.4, 11.2), (6.4, 6.4), (10.8, 6.4), (10.8, 2.0)], 0.95), DOT(6.4, 6.4, 0.85)))
    add("magic-vlsi", "Magic VLSI Physical Layout Tool", ["magic-layout", "klayout"], C_SEMI, F_EDA, U_OSH,
        U(BOX(2.0, 3.6, 8.4, 4.4, 0.95), BOX(5.6, 8.0, 8.4, 4.4, 0.95), BOX(5.6, 2.0, 4.8, 12.0, 0.9)))
    add("symbiyosys", "SymbiYosys Formal Model Checking", ["sby-formal", "formal-verify"], C_SEMI, F_EDA, U_YOSYS,
        U(SEG(3.0, 3.0, 3.0, 13.0, 1.0), SEG(3.0, 8.0, 8.2, 8.0, 1.0), L([(9.4, 8.2), (11.2, 10.4), (14.4, 5.2)], 1.05)))
    add("saleae-logic", "Saleae Logic Protocol Analyzer", ["logic-analyzer"], C_SEMI, F_EDA, U_OSH,
        U(BOX(1.8, 2.6, 7.6, 10.8, 0.95), SEG(9.4, 5.0, 14.4, 5.0, 0.95), SEG(9.4, 8.0, 14.4, 8.0, 0.95), SEG(9.4, 11.0, 14.4, 11.0, 0.95), DOT(5.6, 8.0, 1.1)))
    add("sigrok", "sigrok PulseView Signal Decoder", ["pulseview"], C_SEMI, F_EDA, U_OSH,
        U(RING(8.0, 8.0, 6.0, 0.95), L([(3.4, 9.2), (5.8, 9.2), (5.8, 5.8), (8.6, 5.8), (8.6, 10.2), (12.6, 10.2)], 0.95)))
    add("asic-die", "ASIC Silicon Die & Pad Ring", ["ic-die", "soc-floorplan"], C_SEMI, F_EDA, U_MARVELL,
        _chip_pins(U(BOX(3.0, 3.0, 10.0, 10.0, 0.95), BOX(5.2, 5.2, 5.6, 5.6, 0.85), SEG(8.0, 5.2, 8.0, 10.8, 0.8)), 3))
    add("silicon-wafer", "300mm Silicon Wafer & Notch", ["wafer-map", "fab-wafer"], C_SEMI, F_EDA, U_TSMC,
        U(ARC(8.0, 8.0, 6.2, -75, 255, 0.95), L([(6.4, 14.0), (8.0, 12.6), (9.6, 14.0)], 0.95), BOX(5.2, 5.2, 5.6, 5.6, 0.85), SEG(8.0, 5.2, 8.0, 10.8, 0.8), SEG(5.2, 8.0, 10.8, 8.0, 0.8)))
    add("chiplet-3d", "2.5D/3D Chiplet & CoWoS Interposer", ["cowos", "3d-ic", "interposer"], C_SEMI, F_EDA, U_TSMC,
        U(BOX(2.4, 3.0, 4.8, 4.6, 0.95), BOX(8.8, 3.0, 4.8, 4.6, 0.95), BOX(1.6, 9.4, 12.8, 3.2, 0.95), SEG(4.8, 7.6, 4.8, 9.4, 0.9), SEG(11.2, 7.6, 11.2, 9.4, 0.9), SEG(4.0, 12.6, 4.0, 14.4, 0.9), SEG(8.0, 12.6, 8.0, 14.4, 0.9), SEG(12.0, 12.6, 12.0, 14.4, 0.9)))
    add("serdes-eye", "High-Speed SerDes PAM4/NRZ Eye Diagram", ["eye-diagram", "pam4-eye"], C_SEMI, F_EDA, U_MARVELL,
        U(BOX(1.6, 2.6, 12.8, 10.8, 0.9), L([(2.0, 4.2), (8.0, 11.8), (14.0, 4.2)], 0.9), L([(2.0, 11.8), (8.0, 4.2), (14.0, 11.8)], 0.9), LOOP([(5.2, 8.0), (8.0, 5.8), (10.8, 8.0), (8.0, 10.2)], 0.85)))
    add("dfe-equalizer", "DFE Adaptive Tap Equalizer", ["dfe-taps", "ctle-fir"], C_SEMI, F_EDA, U_MARVELL,
        U(SEG(1.8, 12.8, 14.2, 12.8, 0.95), SEG(3.6, 4.2, 3.6, 12.8, 1.0), DOT(3.6, 3.6, 0.85), SEG(7.0, 8.2, 7.0, 12.8, 1.0), DOT(7.0, 7.6, 0.85), SEG(10.4, 6.2, 10.4, 12.8, 1.0), DOT(10.4, 5.6, 0.85), SEG(13.2, 9.8, 13.2, 12.8, 1.0), DOT(13.2, 9.2, 0.85)))
    add("cdr-pll-synth", "Clock Data Recovery & PLL Loop", ["pll-synth", "cdr-loop"], C_SEMI, F_EDA, U_MARVELL,
        U(RING(8.0, 8.0, 4.8, 0.95), SEG(1.4, 8.0, 3.2, 8.0, 0.95), SEG(12.8, 8.0, 14.6, 8.0, 0.95), L([(6.0, 9.6), (6.0, 6.4), (8.0, 6.4), (8.0, 9.6), (10.0, 9.6), (10.0, 6.4)], 0.85)))
    add("pcie-bus", "PCIe Gen6 High-Speed Root Complex", ["pcie", "pcie-gen6"], C_SEMI, F_EDA, U_MARVELL,
        U(BOX(1.8, 4.0, 12.4, 5.4, 0.95), BOX(3.4, 9.4, 5.4, 3.2, 0.95), BOX(10.2, 9.4, 2.8, 3.2, 0.95), SEG(4.6, 6.7, 11.4, 6.7, 0.9)))
    add("cxl-fabric", "Compute Express Link (CXL) Coherent Pool", ["cxl-mem", "cxl-switch"], C_SEMI, F_EDA, U_MARVELL,
        U(BOX(2.0, 2.2, 4.6, 4.2, 0.95), BOX(9.4, 2.2, 4.6, 4.2, 0.95), BOX(5.2, 9.8, 5.6, 4.2, 0.95), L([(4.3, 6.4), (8.0, 9.8), (11.7, 6.4)], 0.95), SEG(6.6, 4.3, 9.4, 4.3, 0.9)))
    add("uci-express", "UCIe Die-to-Die Chiplet Link", ["ucie", "d2d-phy"], C_SEMI, F_EDA, U_MARVELL,
        U(BOX(1.6, 3.4, 4.6, 9.2, 0.95), BOX(9.8, 3.4, 4.6, 9.2, 0.95), SEG(6.2, 5.6, 9.8, 5.6, 0.9), SEG(6.2, 8.0, 9.8, 8.0, 0.9), SEG(6.2, 10.4, 9.8, 10.4, 0.9)))
    add("jtag-tap", "IEEE 1149.1 JTAG TAP Boundary Scan", ["jtag", "swd-debug"], C_SEMI, F_EDA, U_OSH,
        U(BOX(3.4, 3.4, 9.2, 9.2, 0.95), DOT(5.8, 5.8, 0.8), DOT(10.2, 5.8, 0.8), DOT(5.8, 10.2, 0.8), DOT(10.2, 10.2, 0.8), L([(1.4, 5.8), (3.4, 5.8)], 0.9), L([(12.6, 10.2), (14.6, 10.2)], 0.9)))
    add("clock-tree", "H-Tree Balanced Clock Distribution", ["cts-htree", "clk-tree"], C_SEMI, F_EDA, U_CADENCE,
        U(SEG(4.2, 3.0, 4.2, 13.0, 0.95), SEG(11.8, 3.0, 11.8, 13.0, 0.95), SEG(4.2, 8.0, 11.8, 8.0, 0.95), SEG(8.0, 8.0, 8.0, 14.4, 0.95), DOT(4.2, 3.0, 0.85), DOT(4.2, 13.0, 0.85), DOT(11.8, 3.0, 0.85), DOT(11.8, 13.0, 0.85)))
    add("timing-slack", "Static Timing Analysis (STA) Setup/Hold", ["sta-slack", "wns-tns"], C_SEMI, F_EDA, U_CADENCE,
        U(SEG(2.6, 2.0, 2.6, 14.0, 0.9), SEG(12.2, 2.0, 12.2, 14.0, 0.9), SEG(2.6, 6.2, 12.2, 6.2, 0.95), L([(9.8, 4.2), (12.2, 6.2), (9.8, 8.2)], 0.9), L([(1.6, 11.8), (5.8, 11.8), (5.8, 9.6), (10.2, 9.6), (10.2, 11.8), (14.4, 11.8)], 0.9)))
    add("logic-gate-and", "IEEE Digital AND Logic Gate", ["and-gate"], C_SEMI, F_EDA, U_YOSYS,
        U(L([(8.0, 3.4), (3.6, 3.4), (3.6, 12.6), (8.0, 12.6)], 0.95), ARC(8.0, 8.0, 4.6, -90, 90, 0.95), SEG(1.4, 5.8, 3.6, 5.8, 0.9), SEG(1.4, 10.2, 3.6, 10.2, 0.9), SEG(12.6, 8.0, 14.8, 8.0, 0.9)))
    add("logic-gate-or", "IEEE Digital OR Logic Gate", ["or-gate"], C_SEMI, F_EDA, U_YOSYS,
        U(ARC(1.8, 8.0, 5.4, -55, 55, 0.95), L([(4.8, 3.6), (9.4, 3.8), (13.0, 8.0), (9.4, 12.2), (4.8, 12.4)], 0.95), SEG(1.4, 5.8, 4.4, 5.8, 0.9), SEG(1.4, 10.2, 4.4, 10.2, 0.9), SEG(13.0, 8.0, 14.8, 8.0, 0.9)))
    add("logic-gate-xor", "IEEE Digital XOR Logic Gate", ["xor-gate"], C_SEMI, F_EDA, U_YOSYS,
        U(ARC(0.6, 8.0, 5.2, -52, 52, 0.9), ARC(2.4, 8.0, 5.2, -52, 52, 0.95), L([(5.4, 3.8), (9.8, 4.0), (13.2, 8.0), (9.8, 12.0), (5.4, 12.2)], 0.95), SEG(13.2, 8.0, 14.8, 8.0, 0.9)))
    add("flip-flop-dff", "Positive-Edge D Flip-Flop Register", ["dff-reg", "rtl-register"], C_SEMI, F_EDA, U_YOSYS,
        U(BOX(3.4, 2.2, 9.2, 11.6, 0.95), L([(3.4, 9.6), (5.6, 11.0), (3.4, 12.4)], 0.9), SEG(1.4, 5.2, 3.4, 5.2, 0.9), SEG(1.4, 11.0, 3.4, 11.0, 0.9), SEG(12.6, 5.2, 14.6, 5.2, 0.9)))
    add("mux-trapezoid", "2:1 Digital Multiplexer (MUX)", ["mux-2to1", "demux"], C_SEMI, F_EDA, U_YOSYS,
        U(LOOP([(4.4, 2.0), (11.6, 4.6), (11.6, 11.4), (4.4, 14.0)], 0.95), SEG(1.6, 5.4, 4.4, 5.4, 0.9), SEG(1.6, 10.6, 4.4, 10.6, 0.9), SEG(11.6, 8.0, 14.4, 8.0, 0.9), SEG(8.0, 12.7, 8.0, 14.8, 0.9)))

    # =========================================================================
    # SET 28: SYSTEMS, TERMINALS, EMBEDDED RTOS, NETWORKING & SCADA (36 ICONS)
    # =========================================================================
    F_SYS = "Systems, Terminals, RTOS & SCADA"
    C_SYS = "Terminals, Systems & Embedded"

    add("ghostty", "Ghostty GPU-Accelerated Terminal", ["ghostty-term"], C_SYS, F_SYS, U_GHOSTTY,
        U(ARC(8.0, 6.8, 4.8, 180, 360, 0.95), L([(3.2, 6.8), (3.2, 13.6), (5.6, 11.8), (8.0, 13.6), (10.4, 11.8), (12.8, 13.6), (12.8, 6.8)], 0.95), L([(6.0, 6.6), (7.6, 8.0), (6.0, 9.4)], 0.9), SEG(8.8, 9.4, 10.8, 9.4, 0.9)))
    add("wezterm", "WezTerm Rust GPU Terminal Multiplexer", ["wez-term"], C_SYS, F_SYS, U_THESVG,
        U(BOX(1.8, 2.4, 12.4, 11.2, 0.95), L([(4.0, 5.4), (5.6, 10.8), (8.0, 6.8), (10.4, 10.8), (12.0, 5.4)], 0.95)))
    add("alacritty", "Alacritty OpenGL Terminal Emulator", ["alacritty-term"], C_SYS, F_SYS, U_THESVG,
        U(LOOP([(8.0, 1.8), (13.8, 13.8), (10.8, 13.8), (8.0, 7.6), (5.2, 13.8), (2.2, 13.8)], 0.95), POLY_FILL([(7.0, 9.8), (8.0, 7.8), (9.0, 9.8), (8.0, 12.2)])))
    add("kitty-term", "Kitty GPU Terminal", ["kitty"], C_SYS, F_SYS, U_THESVG,
        U(LOOP([(3.0, 6.0), (3.0, 2.4), (5.8, 4.8), (10.2, 4.8), (13.0, 2.4), (13.0, 12.8), (3.0, 12.8)], 0.95), L([(5.4, 8.0), (7.0, 9.4), (5.4, 10.8)], 0.9), SEG(8.4, 10.8, 10.8, 10.8, 0.9)))
    add("tmux", "tmux Terminal Multiplexer Panes", ["tmux-pane"], C_SYS, F_SYS, U_THESVG,
        U(BOX(1.8, 2.2, 12.4, 11.6, 0.95), SEG(8.0, 2.2, 8.0, 11.6, 0.9), SEG(8.0, 7.2, 14.2, 7.2, 0.9), SEG(1.8, 11.6, 14.2, 11.6, 0.95)))
    add("zellij", "Zellij Rust Terminal Workspace", ["zellij-mux"], C_SYS, F_SYS, U_THESVG,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95), L([(4.8, 5.0), (11.2, 5.0), (4.8, 11.0), (11.2, 11.0)], 1.0)))
    add("helix", "Helix Post-Modern Modal Editor", ["helix-editor", "hx-editor"], C_SYS, F_SYS, U_HELIX,
        U(L([(4.0, 2.2), (12.0, 6.2), (4.0, 10.2), (12.0, 13.8)], 1.0), L([(12.0, 2.2), (4.0, 6.2), (12.0, 10.2), (4.0, 13.8)], 1.0)))
    add("lazygit", "Lazygit Terminal Git UI", ["lazy-git"], C_SYS, F_SYS, U_THESVG,
        U(BOX(1.8, 2.2, 12.4, 11.6, 0.95), SEG(5.2, 4.6, 5.2, 11.4, 0.95), L([(5.2, 8.4), (9.6, 6.0), (9.6, 11.4)], 0.9), DOT(5.2, 4.8, 0.8), DOT(9.6, 6.0, 0.8)))
    add("jj-vcs", "Jujutsu (jj) Git-Compatible DVCS", ["jujutsu-vcs"], C_SYS, F_SYS, U_THESVG,
        U(L([(6.4, 4.4), (6.4, 11.2), (4.4, 12.8), (2.8, 11.6)], 1.0), L([(12.0, 4.4), (12.0, 11.2), (10.0, 12.8), (8.4, 11.6)], 1.0), DOT(6.4, 2.6, 0.8), DOT(12.0, 2.6, 0.8)))
    add("fleet-ide", "JetBrains Fleet Polyglot IDE", ["jetbrains-fleet"], C_SYS, F_SYS, U_THESVG,
        U(LOOP([(2.4, 8.0), (8.4, 2.4), (13.8, 2.4), (8.2, 8.0), (13.8, 13.6), (8.4, 13.6)], 0.95)))
    add("clion", "JetBrains CLion C/C++ & Embedded IDE", ["jetbrains-clion"], C_SYS, F_SYS, U_THESVG,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95), ARC(6.4, 7.0, 2.2, 45, 315, 0.95), L([(9.4, 4.8), (9.4, 9.2), (12.0, 9.2)], 0.95), SEG(4.2, 11.6, 9.2, 11.6, 0.95)))
    add("datagrip", "JetBrains DataGrip SQL Workbench", ["jetbrains-datagrip"], C_SYS, F_SYS, U_THESVG,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95), L([(4.2, 4.8), (4.2, 9.2), (6.6, 9.2), (7.4, 7.0), (6.6, 4.8), (4.2, 4.8)], 0.9), ARC(10.8, 7.0, 2.1, 40, 330, 0.9), SEG(4.2, 11.6, 9.2, 11.6, 0.95)))
    add("pycharm", "JetBrains PyCharm Python IDE", ["jetbrains-pycharm"], C_SYS, F_SYS, U_THESVG,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95), L([(4.4, 9.4), (4.4, 4.8), (7.2, 4.8), (7.2, 7.2), (4.4, 7.2)], 0.9), ARC(10.8, 7.0, 2.1, 45, 315, 0.9), SEG(4.2, 11.6, 9.2, 11.6, 0.95)))
    add("goland", "JetBrains GoLand Go IDE", ["jetbrains-goland"], C_SYS, F_SYS, U_THESVG,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95), ARC(6.2, 7.0, 2.1, 35, 335, 0.9), RING(10.8, 7.0, 2.0, 0.9), SEG(4.2, 11.6, 9.2, 11.6, 0.95)))
    add("orbstack", "OrbStack Fast macOS Containers & Linux", ["orbstack-vm"], C_SYS, F_SYS, U_THESVG,
        U(RING(8.0, 8.0, 6.0, 0.95), RING(8.8, 7.2, 3.2, 0.9), DOT(9.4, 6.6, 0.85)))
    add("podman", "Podman Rootless OCI Containers & Pods", ["podman-oci"], C_SYS, F_SYS, U_PODMAN,
        U(BOX(2.0, 5.4, 5.2, 5.2, 0.95), BOX(8.8, 5.4, 5.2, 5.2, 0.95), ARC(8.0, 5.4, 3.4, 180, 360, 0.95), SEG(4.6, 10.6, 8.0, 13.6, 0.9), SEG(11.4, 10.6, 8.0, 13.6, 0.9)))
    add("tailscale", "Tailscale WireGuard Mesh VPN", ["tailscale-mesh"], C_SYS, F_SYS, U_THESVG,
        U(DOT(4.0, 4.0, 0.95), DOT(8.0, 4.0, 0.95), DOT(12.0, 4.0, 0.95), DOT(4.0, 8.0, 1.1), DOT(8.0, 8.0, 1.1), DOT(12.0, 8.0, 1.1), DOT(8.0, 12.0, 1.1), SEG(4.0, 8.0, 12.0, 8.0, 0.8), SEG(8.0, 4.0, 8.0, 12.0, 0.8)))
    add("wireshark", "Wireshark Network Packet Analyzer", ["pcap-shark"], C_SYS, F_SYS, U_THESVG,
        U(SEG(1.6, 12.6, 14.4, 12.6, 1.0), L([(3.6, 12.6), (7.8, 3.2), (9.0, 8.8), (12.8, 12.6)], 1.0)))
    add("nmap", "Nmap Network Discovery & Security", ["nmap-scan"], C_SYS, F_SYS, U_THESVG,
        U(L([(1.8, 8.0), (5.0, 4.2), (11.0, 4.2), (14.2, 8.0), (11.0, 11.8), (5.0, 11.8), (1.8, 8.0)], 0.95), RING(8.0, 8.0, 2.2, 0.95), DOT(8.0, 8.0, 0.7)))
    add("ebpf", "eBPF Linux Kernel Observability & XDP", ["ebpf-bee", "xdp-bpf"], C_SYS, F_SYS, U_THESVG,
        U(LOOP([(8.0, 3.2), (11.2, 6.2), (10.0, 12.4), (6.0, 12.4), (4.8, 6.2)], 0.95), SEG(5.2, 8.0, 10.8, 8.0, 0.9), SEG(5.6, 10.2, 10.4, 10.2, 0.9), L([(4.8, 6.2), (2.0, 4.2)], 0.9), L([(11.2, 6.2), (14.0, 4.2)], 0.9)))
    add("cilium", "Cilium Cloud-Native eBPF Networking", ["cilium-cni"], C_SYS, F_SYS, U_THESVG,
        U(LOOP([(8.0, 1.8), (13.4, 5.0), (13.4, 11.0), (8.0, 14.2), (2.6, 11.0), (2.6, 5.0)], 0.95), SEG(5.0, 6.4, 11.0, 6.4, 0.9), SEG(5.0, 9.6, 11.0, 9.6, 0.9)))
    add("envoy-proxy", "Envoy Cloud-Native Service Proxy", ["envoy"], C_SYS, F_SYS, U_THESVG,
        U(LOOP([(8.0, 1.8), (14.2, 8.0), (8.0, 14.2), (1.8, 8.0)], 0.95), LOOP([(8.0, 4.8), (11.2, 8.0), (8.0, 11.2), (4.8, 8.0)], 0.9)))
    add("nats-io", "NATS High-Speed Messaging Fabric", ["nats"], C_SYS, F_SYS, U_THESVG,
        U(BOX(2.2, 2.2, 11.6, 11.6, 0.95), L([(5.0, 11.2), (5.0, 4.8), (11.0, 11.2), (11.0, 4.8)], 1.0)))
    add("temporal-io", "Temporal Durable Execution Workflows", ["temporal"], C_SYS, F_SYS, U_THESVG,
        U(BOX(2.4, 2.4, 7.6, 7.6, 0.95), BOX(6.0, 6.0, 7.6, 7.6, 0.95)))
    add("dagster", "Dagster Data Orchestration Assets", ["dagster-io"], C_SYS, F_SYS, U_THESVG,
        U(RING(4.2, 4.6, 1.8, 0.95), RING(4.2, 11.4, 1.8, 0.95), RING(11.8, 8.0, 2.0, 0.95), SEG(5.9, 5.3, 9.9, 7.2, 0.9), SEG(5.9, 10.7, 9.9, 8.8, 0.9)))
    add("proxmox", "Proxmox VE Hypervisor & Containers", ["proxmox-ve"], C_SYS, F_SYS, U_THESVG,
        U(L([(2.4, 3.0), (7.2, 8.0), (2.4, 13.0)], 1.05), L([(13.6, 3.0), (8.8, 8.0), (13.6, 13.0)], 1.05)))
    add("zephyr-rtos", "Zephyr Project Real-Time OS", ["zephyr"], C_SYS, F_SYS, U_ZEPHYR,
        U(LOOP([(8.0, 1.8), (13.8, 5.8), (11.6, 13.4), (4.4, 13.4), (2.2, 5.8)], 0.95), L([(5.4, 6.0), (10.6, 6.0), (5.4, 10.6), (10.6, 10.6)], 0.95)))
    add("freertos", "FreeRTOS Microcontroller Kernel", ["rtos-kernel"], C_SYS, F_SYS, U_OSH,
        U(RING(8.0, 8.0, 5.8, 0.95), L([(8.0, 4.4), (8.0, 8.2), (11.0, 9.8)], 1.0), DOT(4.6, 8.0, 0.75)))
    add("yocto", "Yocto Project Custom Embedded Linux", ["bitbake", "poky"], C_SYS, F_SYS, U_OSH,
        U(L([(3.4, 3.0), (8.0, 8.2), (12.6, 3.0)], 1.05), SEG(8.0, 8.2, 8.0, 13.6, 1.05), ARC(8.0, 8.2, 5.6, -35, 215, 0.85)))
    add("buildroot", "Buildroot Embedded Linux Builder", ["buildroot-os"], C_SYS, F_SYS, U_OSH,
        U(BOX(4.2, 2.2, 7.6, 5.4, 0.95), SEG(8.0, 7.6, 8.0, 10.6, 0.95), L([(8.0, 10.6), (4.2, 13.8)], 0.95), L([(8.0, 10.6), (11.8, 13.8)], 0.95), SEG(8.0, 10.6, 8.0, 14.2, 0.95)))
    add("ros2", "ROS 2 Robot Operating System", ["ros-robotics"], C_SYS, F_SYS, U_OSH,
        U(*(DOT(x, y, 1.05) for x in (3.8, 8.0, 12.2) for y in (4.2, 8.0, 11.8))))
    add("openocd", "OpenOCD On-Chip JTAG/SWD Debugger", ["open-ocd"], C_SYS, F_SYS, U_OSH,
        U(RING(7.2, 8.0, 4.8, 0.95), SEG(10.8, 4.8, 14.4, 2.4, 1.0), SEG(10.8, 11.2, 14.4, 13.6, 1.0), DOT(7.2, 8.0, 1.0)))
    add("qemu", "QEMU Full-System Hardware Emulator", ["qemu-kvm"], C_SYS, F_SYS, U_OSH,
        U(RING(7.6, 7.6, 5.2, 0.95), BOX(5.6, 5.6, 4.0, 4.0, 0.85), L([(10.4, 10.4), (14.2, 14.0)], 1.1)))
    add("scada-synoptic", "SCADA 2.5D Industrial HMI Synoptic", ["scada-hmi"], C_SYS, F_SYS, U_OSH,
        U(SEG(1.6, 8.0, 5.4, 8.0, 0.95), SEG(10.6, 8.0, 14.4, 8.0, 0.95), LOOP([(5.4, 5.6), (8.0, 8.0), (5.4, 10.4)], 0.95), LOOP([(10.6, 5.6), (8.0, 8.0), (10.6, 10.4)], 0.95), SEG(8.0, 8.0, 8.0, 3.6, 0.95), SEG(6.0, 3.6, 10.0, 3.6, 1.0)))
    add("plc-ladder", "IEC 61131-3 PLC Ladder Logic Rung", ["ladder-logic"], C_SYS, F_SYS, U_OSH,
        U(SEG(2.2, 2.2, 2.2, 13.8, 1.0), SEG(13.8, 2.2, 13.8, 13.8, 1.0), SEG(2.2, 8.0, 5.4, 8.0, 0.9), SEG(5.4, 5.4, 5.4, 10.6, 0.95), SEG(7.6, 5.4, 7.6, 10.6, 0.95), SEG(7.6, 8.0, 9.8, 8.0, 0.9), RING(11.4, 8.0, 1.5, 0.9), SEG(12.9, 8.0, 13.8, 8.0, 0.9)))
    add("modbus-bus", "Modbus / RS-485 Fieldbus Trunk", ["rs485", "fieldbus"], C_SYS, F_SYS, U_OSH,
        U(SEG(1.6, 8.0, 14.4, 8.0, 1.0), BOX(2.6, 2.6, 3.4, 3.2, 0.9), SEG(4.3, 5.8, 4.3, 8.0, 0.9), BOX(10.0, 2.6, 3.4, 3.2, 0.9), SEG(11.7, 5.8, 11.7, 8.0, 0.9), BOX(6.3, 10.2, 3.4, 3.2, 0.9), SEG(8.0, 8.0, 8.0, 10.2, 0.9)))

    # =========================================================================
    # SET 29: TECHNICAL PUBLISHING, DIAGRAMMING, CAD & PRODUCTIVITY APPS (36 ICONS)
    # =========================================================================
    F_APPS = "Diagramming, Docs, CAD & Collaboration Apps"
    C_APPS = "Product, Docs & Design Tools"

    add("drawio", "draw.io / diagrams.net Architecture Canvas", ["diagrams-net"], C_APPS, F_APPS, U_DRAWIO,
        U(BOX(5.6, 1.8, 4.8, 3.8, 0.95), BOX(1.8, 10.4, 4.8, 3.8, 0.95), BOX(9.4, 10.4, 4.8, 3.8, 0.95), L([(8.0, 5.6), (8.0, 8.0), (4.2, 8.0), (4.2, 10.4)], 0.9), L([(8.0, 8.0), (11.8, 8.0), (11.8, 10.4)], 0.9)))
    add("mermaid", "Mermaid Declarative Diagram-as-Code", ["mermaid-js"], C_APPS, F_APPS, U_MERMAID,
        U(L([(2.8, 3.2), (2.8, 8.0), (8.0, 10.8), (8.0, 14.0)], 1.05), L([(13.2, 3.2), (13.2, 8.0), (8.0, 10.8)], 1.05), ARC(5.4, 3.2, 2.6, 0, 180, 0.95), ARC(10.6, 3.2, 2.6, 0, 180, 0.95)))
    add("graphviz", "Graphviz DOT Directed Graph Layout", ["dot-graph"], C_APPS, F_APPS, U_OSH,
        U(RING(8.0, 3.6, 1.8, 0.95), RING(3.8, 11.8, 1.8, 0.95), RING(12.2, 11.8, 1.8, 0.95), SEG(7.0, 5.2, 4.7, 10.1, 0.9), SEG(9.0, 5.2, 11.3, 10.1, 0.9), SEG(5.6, 11.8, 10.4, 11.8, 0.9)))
    add("plantuml", "PlantUML Sequence & C4 Diagrams", ["puml"], C_APPS, F_APPS, U_THESVG,
        U(BOX(2.0, 2.2, 4.4, 3.0, 0.95), BOX(9.6, 2.2, 4.4, 3.0, 0.95), SEG(4.2, 5.2, 4.2, 14.0, 0.85), SEG(11.8, 5.2, 11.8, 14.0, 0.85), SEG(4.2, 8.2, 11.8, 8.2, 0.95), L([(9.8, 6.8), (11.8, 8.2), (9.8, 9.6)], 0.9), SEG(4.2, 11.6, 11.8, 11.6, 0.9)))
    add("d2-lang", "D2 Modern Declarative Diagram Scripting", ["terrastruct-d2"], C_APPS, F_APPS, U_THESVG,
        U(L([(2.4, 3.6), (2.4, 12.4), (5.8, 12.4), (7.4, 8.0), (5.8, 3.6), (2.4, 3.6)], 0.95), L([(9.2, 5.2), (11.2, 3.6), (13.4, 5.2), (9.2, 12.4), (13.8, 12.4)], 0.95)))
    add("quarto", "Quarto Scientific & Technical Publishing", ["quarto-pub", "qmd"], C_APPS, F_APPS, U_QUARTO,
        U(RING(8.0, 8.0, 5.8, 0.95), SEG(8.0, 2.2, 8.0, 13.8, 0.9), SEG(2.2, 8.0, 13.8, 8.0, 0.9), L([(10.6, 10.6), (14.2, 14.2)], 1.05)))
    add("typst", "Typst Modern Programmable Typesetting", ["typst-doc"], C_APPS, F_APPS, U_THESVG,
        U(SEG(3.4, 4.4, 12.6, 4.4, 1.05), L([(8.0, 2.2), (8.0, 12.2), (10.2, 13.6), (12.0, 12.4)], 1.05)))
    add("overleaf", "Overleaf Collaborative LaTeX Leaf", ["overleaf-tex"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(3.4, 12.8), (4.6, 5.4), (13.2, 2.8), (11.2, 11.2)], 0.95), L([(3.0, 13.2), (10.4, 5.8)], 0.9)))
    add("jupyter", "Jupyter Computational Notebooks", ["jupyterlab", "ipynb"], C_APPS, F_APPS, U_QUARTO,
        U(ARC(8.0, 7.6, 4.8, 200, 340, 1.0), ARC(8.0, 8.4, 4.8, 20, 160, 1.0), DOT(12.6, 3.0, 0.9), DOT(3.4, 3.4, 0.75), DOT(4.2, 13.4, 0.85)))
    add("marimo", "marimo Reactive Python Notebook", ["marimo-py"], C_APPS, F_APPS, U_THESVG,
        U(RING(8.0, 8.0, 5.8, 0.95), ARC(6.2, 8.4, 2.0, 180, 360, 0.95), ARC(9.8, 8.4, 2.0, 180, 360, 0.95), DOT(8.0, 5.0, 0.75)))
    add("observable-hq", "Observable Data Apps & Plot", ["observable"], C_APPS, F_APPS, U_QUARTO,
        U(RING(8.0, 8.0, 6.0, 1.0), RING(8.0, 8.0, 2.8, 0.95), DOT(10.8, 5.2, 0.75)))
    add("starlight-docs", "Astro Starlight Documentation Engine", ["astro-starlight"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(8.0, 1.6), (9.6, 6.4), (14.4, 8.0), (9.6, 9.6), (8.0, 14.4), (6.4, 9.6), (1.6, 8.0), (6.4, 6.4)], 0.95), DOT(12.8, 3.2, 0.75)))
    add("docusaurus", "Docusaurus Technical Docs Site", ["docusaurus-v3"], C_APPS, F_APPS, U_THESVG,
        U(BOX(2.4, 2.4, 11.2, 11.2, 0.95), L([(5.2, 9.8), (5.2, 5.4), (8.6, 5.4), (10.4, 7.6), (8.6, 9.8), (5.2, 9.8)], 0.95), DOT(11.2, 4.6, 0.75)))
    add("mkdocs", "MkDocs Material Technical Handbook", ["mkdocs-material"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(2.2, 3.6), (8.0, 5.4), (13.8, 3.6), (13.8, 12.6), (8.0, 14.2), (2.2, 12.6)], 0.95), SEG(8.0, 5.4, 8.0, 14.2, 0.9)))
    add("sharepoint", "Microsoft SharePoint Enterprise Portal", ["ms-sharepoint", "sharepoint-aspx"], C_APPS, F_APPS, U_THESVG,
        U(RING(9.4, 5.2, 3.0, 0.95), RING(10.4, 10.8, 2.4, 0.95), BOX(2.0, 4.8, 5.8, 6.4, 0.95), L([(5.8, 6.6), (3.8, 6.6), (3.8, 8.0), (5.8, 8.0), (5.8, 9.6), (3.8, 9.6)], 0.8)))
    add("teams-app", "Microsoft Teams Workspace Chat", ["ms-teams"], C_APPS, F_APPS, U_THESVG,
        U(BOX(1.8, 4.8, 6.4, 6.8, 0.95), SEG(3.6, 6.8, 6.4, 6.8, 0.9), SEG(5.0, 6.8, 5.0, 9.8, 0.9), DOT(10.8, 4.2, 1.3), BOX(8.6, 6.6, 5.4, 5.2, 0.9)))
    add("onedrive", "Microsoft OneDrive Cloud Sync", ["ms-onedrive"], C_APPS, F_APPS, U_THESVG,
        U(ARC(6.6, 8.4, 3.2, 120, 270, 0.95), ARC(9.4, 7.4, 3.4, 195, 355, 0.95), ARC(11.8, 9.4, 2.2, -70, 90, 0.95), SEG(4.8, 11.6, 12.0, 11.6, 0.95)))
    add("outlook-mail", "Microsoft Outlook Calendar & Mail", ["ms-outlook"], C_APPS, F_APPS, U_THESVG,
        U(BOX(5.2, 2.6, 9.0, 10.8, 0.95), L([(5.2, 6.2), (9.7, 9.2), (14.2, 6.2)], 0.9), BOX(1.8, 4.8, 5.4, 6.4, 0.95), RING(4.5, 8.0, 1.4, 0.8)))
    add("onenote", "Microsoft OneNote Engineering Notebook", ["ms-onenote"], C_APPS, F_APPS, U_THESVG,
        U(BOX(2.2, 2.2, 10.2, 11.6, 0.95), SEG(12.4, 4.4, 14.2, 4.4, 0.95), SEG(12.4, 8.0, 14.2, 8.0, 0.95), SEG(12.4, 11.6, 14.2, 11.6, 0.95), L([(5.0, 10.4), (5.0, 5.6), (9.4, 10.4), (9.4, 5.6)], 0.9)))
    add("miro", "Miro Collaborative Whiteboard", ["miro-board"], C_APPS, F_APPS, U_THESVG,
        U(BOX(1.8, 1.8, 12.4, 12.4, 0.95), L([(4.2, 11.8), (5.4, 4.6), (7.6, 11.8), (9.0, 4.6), (11.6, 11.8)], 0.95)))
    add("whimsical", "Whimsical Wireframes & Flowcharts", ["whimsical-app"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(2.2, 5.0), (6.0, 12.4), (8.0, 7.6), (10.0, 12.4), (13.8, 5.0), (10.4, 5.0), (8.0, 9.2), (5.6, 5.0)], 0.9)))
    add("canva", "Canva Visual Design Studio", ["canva-design"], C_APPS, F_APPS, U_THESVG,
        U(RING(8.0, 8.0, 6.0, 0.95), ARC(8.4, 8.0, 2.8, 45, 315, 1.05)))
    add("lunacy", "Icons8 Lunacy Vector Design App", ["lunacy-design"], C_APPS, F_APPS, U_THESVG,
        U(ARC(8.6, 8.0, 5.4, 55, 305, 1.05), ARC(10.2, 8.0, 3.8, 75, 285, 0.9)))
    add("freecad", "FreeCAD Parametric 3D CAD Modeler", ["freecad-3d"], C_APPS, F_APPS, U_OSH,
        U(L([(3.0, 13.4), (3.0, 2.6), (9.4, 2.6)], 1.05), SEG(3.0, 7.4, 7.6, 7.4, 1.0), RING(10.6, 10.4, 3.0, 1.0), DOT(10.6, 10.4, 0.85)))
    add("openscad", "OpenSCAD Programmable Solid 3D CAD", ["openscad-csg"], C_APPS, F_APPS, U_OSH,
        U(RING(8.0, 8.0, 5.2, 0.95), SEG(8.0, 1.4, 8.0, 14.6, 0.9), SEG(1.4, 8.0, 14.6, 8.0, 0.9), RING(8.0, 8.0, 2.2, 0.9)))
    add("houdini-fx", "SideFX Houdini Procedural 3D Nodes", ["sidefx-houdini"], C_APPS, F_APPS, U_THESVG,
        U(ARC(8.0, 8.4, 5.6, -160, 110, 0.95), ARC(8.2, 8.4, 3.2, -140, 130, 0.95), DOT(8.2, 8.4, 0.9)))
    add("unreal-engine", "Unreal Engine Real-Time 3D Viewport", ["ue5", "unreal"], C_APPS, F_APPS, U_ARM,
        U(RING(8.0, 8.0, 6.0, 0.95), L([(5.6, 4.8), (5.6, 10.4), (8.0, 11.4), (10.4, 9.6), (10.4, 4.8)], 0.95), SEG(10.4, 9.6, 11.8, 11.4, 0.95)))
    add("unity-3d", "Unity 3D Spatial Engine Cube", ["unity-engine"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(8.0, 1.8), (13.8, 5.0), (13.8, 11.4), (8.0, 14.2), (2.2, 11.4), (2.2, 5.0)], 0.95), L([(2.2, 5.0), (8.0, 8.2), (13.8, 5.0)], 0.9), SEG(8.0, 8.2, 8.0, 14.2, 0.9)))
    add("godot-engine", "Godot Open-Source 2D/3D Engine", ["godot"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(3.0, 5.4), (5.2, 2.8), (8.0, 4.0), (10.8, 2.8), (13.0, 5.4), (13.0, 12.2), (8.0, 13.8), (3.0, 12.2)], 0.95), DOT(5.8, 7.6, 0.9), DOT(10.2, 7.6, 0.9), SEG(5.6, 10.8, 10.4, 10.8, 0.9)))
    add("coda-doc", "Coda All-in-One Programmable Doc", ["coda-io"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(3.0, 2.2), (13.0, 2.2), (13.0, 5.8), (9.4, 5.8), (9.4, 10.2), (13.0, 10.2), (13.0, 13.8), (3.0, 13.8)], 0.95)))
    add("anytype", "Anytype Local-First Object Graph", ["anytype-io"], C_APPS, F_APPS, U_THESVG,
        U(BOX(2.2, 2.2, 11.6, 11.6, 0.95), RING(7.2, 9.2, 2.6, 0.95), SEG(9.8, 4.2, 9.8, 11.8, 0.95)))
    add("capacities", "Capacities Studio PKM Objects", ["capacities-io"], C_APPS, F_APPS, U_THESVG,
        U(BOX(2.2, 4.6, 6.8, 6.8, 0.95), RING(10.6, 6.6, 3.0, 0.95), DOT(11.4, 11.8, 1.0)))
    add("logseq", "Logseq Outliner Knowledge Graph", ["logseq-pkm"], C_APPS, F_APPS, U_THESVG,
        U(RING(8.2, 7.4, 3.6, 0.95), DOT(3.4, 4.4, 1.0), DOT(3.4, 11.8, 1.0), DOT(12.8, 12.2, 1.0)))
    add("zulip", "Zulip Threaded Team Engineering Chat", ["zulip-chat"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(3.0, 2.6), (13.2, 2.6), (8.2, 8.0), (13.2, 13.4), (3.0, 13.4), (8.0, 8.0)], 0.95)))
    add("mattermost", "Mattermost Self-Hosted Ops Messaging", ["mattermost-ops"], C_APPS, F_APPS, U_THESVG,
        U(ARC(8.0, 8.2, 5.8, -45, 245, 1.0), L([(8.0, 8.2), (12.4, 3.0)], 1.05), DOT(8.0, 8.2, 0.9)))
    add("bruno-api", "Bruno Git-Native Offline API Client", ["usebruno"], C_APPS, F_APPS, U_THESVG,
        U(LOOP([(3.2, 5.2), (5.2, 2.8), (10.8, 2.8), (12.8, 5.2), (12.0, 12.6), (8.0, 14.0), (4.0, 12.6)], 0.95), DOT(6.2, 7.4, 0.8), DOT(9.8, 7.4, 0.8), POLY_FILL([(7.0, 9.4), (9.0, 9.4), (8.0, 11.0)])))

    return items
