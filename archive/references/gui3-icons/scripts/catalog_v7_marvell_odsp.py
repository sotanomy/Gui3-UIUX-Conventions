#!/usr/bin/env python3
"""
v3.1 Marvell Connectivity, Optical DSP (oDSP), PAM4 / NRZ / PAM6 & AI Interconnect Icon Catalog:
  72 Brand-New 100%-Geometrically-Distinct Wireframe Icons authored strictly on the 16x16
  (1200 UPM, 1px = 75 UPM) vscode-codicons monoline grid with canonical kebab-case slugs.

Primary Verified Sources:
  - Marvell Optical DSPs (Ara, Nova, Spica, Orion, Aquila, COLORZ): https://www.marvell.com/solutions/data-center/optical-dsp.html
  - Marvell Ara 3nm 1.6T (8x200G) PAM4 oDSP Brief: https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf
  - Marvell OIF 448Gbps Signaling (PAM4 vs PAM6 vs PAM8): https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf
  - Marvell High-Speed PHYs (Alaska C / Vega NRZ & PAM4): https://www.marvell.com/products/high-speed-phys.html
  - Marvell 3D Silicon Photonics & Light Engines (LPO / CPO): https://www.marvell.com/blogs/silicon-photonics-comes-of-age.html
  - Marvell Scale-Up AI Networks (Custom XPU, CPC, 224G/448G): https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html
  - Marvell Media Kit & Product Families (Alaska A/P, Teralynx, Structera, OCTEON): https://www.marvell.com/company/media-kit.html
"""
import math
from codicon_primitives import L, SEG, LOOP, BOX, FILL_BOX, RING, DOT, ARC, POLY_FILL, U

U_MRVL_ODSP = "https://www.marvell.com/solutions/data-center/optical-dsp.html"
U_MRVL_ARA = "https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf"
U_MRVL_OIF448 = "https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf"
U_MRVL_PHY = "https://www.marvell.com/products/high-speed-phys.html"
U_MRVL_SIPHO = "https://www.marvell.com/blogs/silicon-photonics-comes-of-age.html"
U_MRVL_SCALEUP = "https://www.marvell.com/blogs/scale-up-network-solutions-for-ai-infrastructure.html"
U_MRVL_MEDIA = "https://www.marvell.com/company/media-kit.html"
U_MRVL_OBAND = "https://www.marvell.com/blogs/o-band-optics-a-new-market-for-optimizing-the-cloud.html"
U_MRVL_LPO = "https://investor.marvell.com/news-events/press-releases/detail/104/marvell-demonstrates-silicon-photonics-light-engine-for-low-power-rack-scale-interconnect-in-ai-networks"
U_MRVL_OFC24 = "https://investor.marvell.com/news-events/press-releases/detail/143/marvell-launches-products-technology-and-partnerships-at-ofc-2024-to-scale-optical-technology-for-accelerated-infrastructure"



U_MRVL_SVG = "https://commons.wikimedia.org/wiki/File:Marvell_Logo.svg"


def build_official_marvell_squared_m():
    """
    Exact calibrated 7-polygon Official Marvell Technology 'Squared M Logo (Stylized)'
    (verified against Wikimedia Commons File:Marvell_Logo.svg & marvell.com brand mark)
    on [0..16] x [0..16] Y-down authoring grid ([1.00..15.00], 1px = 75 UPM):
      1-2. Left & right outer vertical pillars with 45-deg inward bevels
      3-4. Top & bottom horizontal trapezoids with 45-deg inward bevels
      5-6. Inner left & right vertical M-legs aligned beneath trapezoid inner corners
      7.   Center horizontal-topped 45-deg inverted M-apex triangle
    """
    p_left_outer  = POLY_FILL([(1.00, 1.00), (2.32, 2.32), (2.32, 13.68), (1.00, 15.00)])
    p_right_outer = POLY_FILL([(13.68, 2.32), (15.00, 1.00), (15.00, 15.00), (13.68, 13.68)])
    p_top_bar     = POLY_FILL([(3.02, 2.56), (12.98, 2.56), (11.66, 3.88), (4.34, 3.88)])
    p_bot_bar     = POLY_FILL([(4.34, 12.12), (11.66, 12.12), (12.98, 13.44), (3.02, 13.44)])
    p_in_left     = POLY_FILL([(4.38, 4.70), (5.70, 6.02), (5.70, 9.98), (4.38, 11.30)])
    p_in_right    = POLY_FILL([(10.30, 6.02), (11.62, 4.70), (11.62, 11.30), (10.30, 9.98)])
    p_center_v    = POLY_FILL([(6.38, 6.02), (9.62, 6.02), (8.00, 7.64)])
    return U(p_left_outer, p_right_outer, p_top_bar, p_bot_bar, p_in_left, p_in_right, p_center_v)


def _chip(x=3.6, y=3.6, w=8.8, h=8.8, sw=0.95):
    return BOX(x, y, w, h, sw, r=0.8)


def _diamond(cx, cy, rx, ry, sw=0.95):
    return LOOP([(cx, cy - ry), (cx + rx, cy), (cx, cy + ry), (cx - rx, cy)], w=sw)


def build_v7_marvell_odsp():
    """Returns 72 tuples: (slug, cp, displayName, aliases, category, source_family, source_url, geom_16)."""
    items = []
    cp = 0xF600

    def add(slug, disp, aliases, cat, fam, url, geom):
        nonlocal cp
        items.append((slug, cp, disp, [slug] + list(aliases), cat, fam, url, geom))
        cp += 1

    # =========================================================================
    # GROUP A: MARVELL CORPORATE & SILICON PORTFOLIO (18 icons)
    # =========================================================================
    F_PORTFOLIO = "Marvell Silicon & Connectivity"
    CAT_MRVL = "Marvell Connectivity & oDSP"

    # 1. marvell — Exact Official 7-Polygon Marvell Squared-M Logo (File:Marvell_Logo.svg)
    add("marvell", "Marvell Technology (Official Squared-M Logo)", ["marvell-logo", "marvell-tech", "mrvl"], CAT_MRVL, F_PORTFOLIO, U_MRVL_SVG,
        build_official_marvell_squared_m())

    # 2. marvell-odsp — Optical DSP die + 4 electrical pins left + 4 optical λ beams right
    add("marvell-odsp", "Marvell Optical DSP (oDSP Core)", ["odsp", "optical-dsp"], CAT_MRVL, F_PORTFOLIO, U_MRVL_ODSP,
        U(_chip(4.0, 3.2, 8.0, 9.6, 1.0), _diamond(8.0, 8.0, 2.1, 2.1, 0.9),
          SEG(1.4, 4.8, 4.0, 4.8, 0.9), SEG(1.4, 7.0, 4.0, 7.0, 0.9), SEG(1.4, 9.0, 4.0, 9.0, 0.9), SEG(1.4, 11.2, 4.0, 11.2, 0.9),
          SEG(12.0, 5.2, 14.6, 4.2, 0.9), SEG(12.0, 7.2, 14.6, 6.8, 0.9), SEG(12.0, 8.8, 14.6, 9.2, 0.9), SEG(12.0, 10.8, 14.6, 11.8, 0.9)))

    # 3. marvell-ara — Ara 3nm 1.6T (8x200G PAM4 oDSP with crossbar X + laser arrow)
    add("marvell-ara", "Marvell Ara 3nm 1.6T PAM4 oDSP", ["ara-dsp", "ara-1600g"], CAT_MRVL, F_PORTFOLIO, U_MRVL_ARA,
        U(_chip(2.8, 2.8, 10.4, 10.4, 1.0), SEG(5.0, 5.2, 11.0, 10.8, 0.9), SEG(5.0, 10.8, 11.0, 5.2, 0.9),
          SEG(1.2, 5.6, 2.8, 5.6, 0.9), SEG(1.2, 10.4, 2.8, 10.4, 0.9),
          SEG(13.2, 8.0, 15.0, 8.0, 1.0), DOT(8.0, 4.4, 0.75)))

    # 4. marvell-nova — Nova / Nova 2 1.6T 200G/lane PAM4 oDSP (4-point optical star inside die)
    add("marvell-nova", "Marvell Nova 2 1.6T 200G/lane oDSP", ["nova-dsp", "nova-2"], CAT_MRVL, F_PORTFOLIO, U_MRVL_OBAND,
        U(_chip(3.0, 3.0, 10.0, 10.0, 1.0),
          LOOP([(8.0, 4.3), (9.0, 7.0), (11.7, 8.0), (9.0, 9.0), (8.0, 11.7), (7.0, 9.0), (4.3, 8.0), (7.0, 7.0)], 0.85),
          SEG(1.4, 8.0, 3.0, 8.0, 0.95), SEG(13.0, 8.0, 14.6, 8.0, 0.95)))

    # 5. marvell-spica — Spica Gen2-T Transmit-Retimed-Only (TRO/LRO) DSP
    add("marvell-spica", "Marvell Spica Gen2-T TRO/LRO oDSP", ["spica-dsp", "spica-gen2"], CAT_MRVL, F_PORTFOLIO, U_MRVL_OFC24,
        U(_chip(2.8, 2.6, 10.4, 10.8, 1.0),
          L([(4.6, 6.2), (7.6, 6.2), (7.6, 4.6), (11.2, 6.2)], 0.95),
          SEG(11.4, 10.2, 4.6, 10.2, 0.95), DOT(6.2, 6.2, 0.8)))

    # 6. marvell-orion — Orion 800G Coherent DSP (die + dual-ring phase constellation)
    add("marvell-orion", "Marvell Orion 800G Coherent DSP", ["orion-dsp", "canopus-coherent"], CAT_MRVL, F_PORTFOLIO, U_MRVL_ODSP,
        U(RING(8.0, 8.0, 5.8, 1.0), SEG(2.2, 8.0, 13.8, 8.0, 0.85), SEG(8.0, 2.2, 8.0, 13.8, 0.85),
          DOT(5.6, 5.6, 0.85), DOT(10.4, 5.6, 0.85), DOT(5.6, 10.4, 0.85), DOT(10.4, 10.4, 0.85)))

    # 7. marvell-aquila — Aquila 1.6T O-Band Coherent-Lite DSP
    add("marvell-aquila", "Marvell Aquila 1.6T O-Band Coherent-Lite DSP", ["aquila-dsp", "coherent-lite"], CAT_MRVL, F_PORTFOLIO, U_MRVL_ODSP,
        U(RING(8.0, 8.0, 5.6, 1.0), _diamond(8.0, 8.0, 3.0, 3.0, 0.9),
          SEG(1.2, 8.0, 2.4, 8.0, 1.0), SEG(13.6, 8.0, 14.8, 8.0, 1.0), DOT(8.0, 8.0, 0.85)))

    # 8. marvell-colorz — COLORZ 800 Pluggable Coherent ZR/ZR+ DCI Module
    add("marvell-colorz", "Marvell COLORZ 800 DCI Coherent Module", ["colorz-800", "colorz"], CAT_MRVL, F_PORTFOLIO, U_MRVL_ODSP,
        U(BOX(1.6, 4.2, 12.8, 7.6, 1.0, r=0.9), SEG(4.8, 4.2, 4.8, 11.8, 0.85),
          SEG(7.0, 6.2, 12.4, 6.2, 0.85), SEG(7.0, 8.0, 12.4, 8.0, 0.85), SEG(7.0, 9.8, 12.4, 9.8, 0.85),
          DOT(3.2, 8.0, 0.9)))

    # 9. marvell-alaska-phy — Alaska C High-Speed Ethernet PHY (NRZ/PAM4 Gearbox + MACsec)
    add("marvell-alaska-phy", "Marvell Alaska C High-Speed Ethernet PHY", ["alaska-c", "alaska-phy"], CAT_MRVL, F_PORTFOLIO, U_MRVL_PHY,
        U(_chip(3.6, 3.2, 8.8, 9.6, 1.0), L([(5.4, 9.8), (8.0, 5.2), (10.6, 9.8)], 0.95), SEG(6.2, 8.4, 9.8, 8.4, 0.85),
          SEG(1.4, 5.4, 3.6, 5.4, 0.9), SEG(1.4, 8.0, 3.6, 8.0, 0.9), SEG(1.4, 10.6, 3.6, 10.6, 0.9),
          SEG(12.4, 6.6, 14.6, 6.6, 1.0), SEG(12.4, 9.4, 14.6, 9.4, 1.0)))

    # 10. marvell-alaska-aec — Alaska A 1.6T Active Electrical Cable (AEC) PAM4 DSP
    add("marvell-alaska-aec", "Marvell Alaska A 1.6T AEC PAM4 DSP", ["alaska-a", "marvell-aec"], CAT_MRVL, F_PORTFOLIO, U_MRVL_MEDIA,
        U(BOX(1.4, 5.2, 3.8, 5.6, 1.0, r=0.6), BOX(10.8, 5.2, 3.8, 5.6, 1.0, r=0.6),
          ARC(8.0, 8.0, 3.0, 180, 360, 1.0), ARC(8.0, 8.0, 3.0, 0, 180, 0.85),
          DOT(3.3, 8.0, 0.75), DOT(12.7, 8.0, 0.75)))

    # 11. marvell-alaska-pcie — Alaska P PCIe Gen6/Gen7 PAM4 Retimer
    add("marvell-alaska-pcie", "Marvell Alaska P PCIe Gen6/7 Retimer", ["alaska-p", "pcie-retimer"], CAT_MRVL, F_PORTFOLIO, U_MRVL_MEDIA,
        U(_chip(3.4, 2.8, 9.2, 8.4, 1.0),
          L([(6.2, 8.8), (6.2, 5.0), (8.8, 5.0), (9.8, 6.0), (8.8, 7.0), (6.2, 7.0)], 0.9),
          SEG(4.4, 13.4, 11.6, 13.4, 1.15), SEG(6.0, 11.2, 6.0, 13.4, 0.9), SEG(10.0, 11.2, 10.0, 13.4, 0.9)))

    # 12. marvell-teralynx — Teralynx 10 / T100 51.2T & 102.4T AI Ethernet Switch
    add("marvell-teralynx", "Marvell Teralynx 10 / T100 102.4T Switch", ["teralynx", "teralynx-t100"], CAT_MRVL, F_PORTFOLIO, U_MRVL_MEDIA,
        U(BOX(2.2, 2.2, 11.6, 11.6, 1.0, r=1.0),
          L([(4.6, 5.4), (11.4, 5.4)], 0.95), L([(9.6, 4.0), (11.4, 5.4), (9.6, 6.8)], 0.9),
          L([(11.4, 10.6), (4.6, 10.6)], 0.95), L([(6.4, 9.2), (4.6, 10.6), (6.4, 12.0)], 0.9),
          SEG(5.4, 5.4, 10.6, 10.6, 0.85)))

    # 13. marvell-structera — Structera A / X CXL Memory Expander & Accelerator
    add("marvell-structera", "Marvell Structera CXL Memory Controller", ["structera", "leo-cxl"], CAT_MRVL, F_PORTFOLIO, U_MRVL_MEDIA,
        U(_chip(2.2, 4.2, 6.2, 7.6, 1.0), BOX(10.2, 2.6, 4.2, 10.8, 1.0, r=0.5),
          SEG(8.4, 6.4, 10.2, 6.4, 0.95), SEG(8.4, 9.6, 10.2, 9.6, 0.95),
          SEG(11.4, 5.0, 13.2, 5.0, 0.85), SEG(11.4, 8.0, 13.2, 8.0, 0.85), SEG(11.4, 11.0, 13.2, 11.0, 0.85)))

    # 14. marvell-octeon — OCTEON 10 / Fusion DPU Infrastructure Processor
    add("marvell-octeon", "Marvell OCTEON 10 DPU Processor", ["octeon", "octeon-10"], CAT_MRVL, F_PORTFOLIO, U_MRVL_MEDIA,
        U(LOOP([(5.4, 2.0), (10.6, 2.0), (14.0, 5.4), (14.0, 10.6), (10.6, 14.0), (5.4, 14.0), (2.0, 10.6), (2.0, 5.4)], 1.0),
          RING(8.0, 8.0, 2.4, 0.95), SEG(8.0, 2.0, 8.0, 5.6, 0.85), SEG(8.0, 10.4, 8.0, 14.0, 0.85)))

    # 15. marvell-sipho-3d — 6.4T / 1.6T 3D Silicon Photonics Light Engine
    add("marvell-sipho-3d", "Marvell 6.4T 3D Silicon Photonics Engine", ["sipho-3d", "light-engine"], CAT_MRVL, F_PORTFOLIO, U_MRVL_SIPHO,
        U(LOOP([(8.0, 2.0), (14.0, 5.2), (8.0, 8.4), (2.0, 5.2)], 0.95),
          L([(2.0, 8.2), (8.0, 11.4), (14.0, 8.2)], 0.95),
          L([(2.0, 11.0), (8.0, 14.2), (14.0, 11.0)], 0.95),
          DOT(8.0, 5.2, 0.9)))

    # 16. marvell-custom-xpu — Custom AI XPU + Co-Packaged HBM & Optical I/O Chiplets
    add("marvell-custom-xpu", "Marvell Custom AI XPU & Chiplet Package", ["custom-xpu", "xpu-asic"], CAT_MRVL, F_PORTFOLIO, U_MRVL_SCALEUP,
        U(BOX(1.8, 1.8, 12.4, 12.4, 1.0, r=1.0), BOX(5.2, 5.2, 5.6, 5.6, 0.95),
          FILL_BOX(3.0, 3.2, 1.4, 2.8), FILL_BOX(3.0, 10.0, 1.4, 2.8),
          FILL_BOX(11.6, 3.2, 1.4, 2.8), FILL_BOX(11.6, 10.0, 1.4, 2.8)))

    # 17. marvell-cpc — Co-Packaged Copper (CPC) Direct Package-to-Cable Flyover
    add("marvell-cpc", "Marvell Co-Packaged Copper (CPC 224G/448G)", ["co-packaged-copper", "marvell-flyover"], CAT_MRVL, F_PORTFOLIO, U_MRVL_SCALEUP,
        U(SEG(1.6, 12.8, 14.4, 12.8, 1.1), BOX(2.8, 9.2, 4.4, 3.6, 0.95),
          ARC(9.2, 9.2, 4.6, 195, 345, 1.05), BOX(11.6, 7.6, 2.8, 3.2, 0.95)))

    # 18. inphi-heritage — Inphi High-Speed Electro-Optics (Polaris / Porrima / Canopus)
    add("inphi-heritage", "Marvell Inphi Electro-Optics Heritage", ["inphi", "polaris-dsp"], CAT_MRVL, F_PORTFOLIO, U_MRVL_ODSP,
        U(RING(8.0, 8.0, 5.4, 0.95), SEG(8.0, 1.4, 8.0, 14.6, 1.05), ARC(8.0, 8.0, 2.6, 270, 90, 0.95)))

    # =========================================================================
    # GROUP B: NRZ, PAM4, PAM6, PAM8 & COHERENT SIGNALING / EYE DIAGRAMS (18 icons)
    # =========================================================================
    F_SIG = "Marvell PAM4 · NRZ · PAM6 Signaling"
    CAT_SIG = "PAM4, NRZ & PAM6 Signaling"

    # 19. eye-nrz — 2-Level NRZ (1-Eye) Eye Diagram
    add("eye-nrz", "NRZ 2-Level (1-Eye) Eye Diagram", ["nrz-eye", "nrz"], CAT_SIG, F_SIG, U_MRVL_PHY,
        U(SEG(1.6, 3.2, 14.4, 3.2, 1.0), SEG(1.6, 12.8, 14.4, 12.8, 1.0),
          L([(2.0, 3.2), (5.4, 12.8), (10.6, 12.8), (14.0, 3.2)], 0.95),
          L([(2.0, 12.8), (5.4, 3.2), (10.6, 3.2), (14.0, 12.8)], 0.95)))

    # 20. eye-pam4 — 4-Level PAM4 (3-Eye) Eye Diagram (50G / 100G / 200G per lane)
    add("eye-pam4", "PAM4 4-Level (3-Eye) Eye Diagram", ["pam4-eye", "pam4"], CAT_SIG, F_SIG, U_MRVL_ARA,
        U(SEG(1.4, 2.2, 14.6, 2.2, 0.9), SEG(1.4, 6.1, 14.6, 6.1, 0.85),
          SEG(1.4, 9.9, 14.6, 9.9, 0.85), SEG(1.4, 13.8, 14.6, 13.8, 0.9),
          _diamond(8.0, 4.15, 3.6, 1.85, 0.85), _diamond(8.0, 8.0, 3.6, 1.85, 0.85), _diamond(8.0, 11.85, 3.6, 1.85, 0.85)))

    # 21. eye-pam6 — 6-Level PAM6 (5-Eye) Eye Diagram (170 GBd 448G Scale-Up)
    add("eye-pam6", "PAM6 6-Level (5-Eye) 448G Eye Diagram", ["pam6-eye", "pam6"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(SEG(1.4, 1.8, 14.6, 1.8, 0.8), SEG(1.4, 4.3, 14.6, 4.3, 0.65), SEG(1.4, 6.8, 14.6, 6.8, 0.65),
          SEG(1.4, 9.2, 14.6, 9.2, 0.65), SEG(1.4, 11.7, 14.6, 11.7, 0.65), SEG(1.4, 14.2, 14.6, 14.2, 0.8),
          SEG(2.6, 1.8, 4.8, 14.2, 0.78), SEG(2.6, 14.2, 4.8, 1.8, 0.78),
          SEG(11.2, 1.8, 13.4, 14.2, 0.78), SEG(11.2, 14.2, 13.4, 1.8, 0.78)))

    # 22. eye-pam8 — 8-Level PAM8 (7-Eye) 448G Reference Grid
    add("eye-pam8", "PAM8 8-Level (7-Eye) 448G Reference", ["pam8-eye", "pam8"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(SEG(2.0, 1.6, 2.0, 14.4, 0.9), SEG(14.0, 1.6, 14.0, 14.4, 0.9),
          *[SEG(2.0, y, 5.4, y, 0.68) for y in (1.8, 3.6, 5.4, 7.1, 8.9, 10.6, 12.4, 14.2)],
          *[SEG(10.6, y, 14.0, y, 0.68) for y in (1.8, 3.6, 5.4, 7.1, 8.9, 10.6, 12.4, 14.2)],
          _diamond(8.0, 8.0, 2.4, 5.2, 0.85)))

    # 23. waveform-nrz — 2-Level NRZ Pulse Train
    add("waveform-nrz", "NRZ 2-Level Digital Step Waveform", ["nrz-wave", "pulse-nrz"], CAT_SIG, F_SIG, U_MRVL_PHY,
        U(L([(1.4, 12.6), (4.2, 12.6), (4.2, 3.4), (7.6, 3.4), (7.6, 12.6), (10.4, 12.6), (10.4, 3.4), (14.6, 3.4)], 1.05)))

    # 24. waveform-pam4 — 4-Level Stepped PAM4 Staircase Waveform
    add("waveform-pam4", "PAM4 4-Level Stepped Amplitude Waveform", ["pam4-wave", "pulse-pam4"], CAT_SIG, F_SIG, U_MRVL_ODSP,
        U(L([(1.6, 13.4), (4.4, 13.4), (4.4, 9.8), (7.4, 9.8), (7.4, 2.6), (10.8, 2.6), (10.8, 6.2), (14.4, 6.2)], 1.0),
          DOT(2.0, 2.6, 0.65), DOT(2.0, 6.2, 0.65), DOT(2.0, 9.8, 0.65), DOT(2.0, 13.4, 0.65)))

    # 25. waveform-pam6 — 6-Level Stepped PAM6 Waveform
    add("waveform-pam6", "PAM6 6-Level Stepped 448G Waveform", ["pam6-wave", "pulse-pam6"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(L([(1.8, 13.8), (3.8, 13.8), (3.8, 11.4), (6.0, 11.4), (6.0, 6.6), (8.4, 6.6), (8.4, 2.2), (10.8, 2.2), (10.8, 9.0), (12.8, 9.0), (12.8, 4.4), (14.6, 4.4)], 0.95),
          SEG(1.2, 2.2, 1.2, 13.8, 0.75)))

    # 26. constellation-16qam — 4x4 Coherent 16-QAM IQ Grid
    add("constellation-16qam", "16-QAM Coherent IQ Constellation", ["16qam", "iq-constellation"], CAT_SIG, F_SIG, U_MRVL_ODSP,
        U(SEG(1.4, 8.0, 14.6, 8.0, 0.8), SEG(8.0, 1.4, 8.0, 14.6, 0.8),
          *[DOT(x, y, 0.72) for x in (3.2, 6.2, 9.8, 12.8) for y in (3.2, 6.2, 9.8, 12.8)]))

    # 27. gearbox-nrz-pam4 — 25G NRZ <-> 100G/200G PAM4 SerDes Gearbox
    add("gearbox-nrz-pam4", "Multi-Rate NRZ/PAM4 SerDes Gearbox", ["serdes-gearbox", "mux-gearbox"], CAT_SIG, F_SIG, U_MRVL_ARA,
        U(LOOP([(4.8, 2.2), (11.2, 4.4), (11.2, 11.6), (4.8, 13.8)], 1.0),
          SEG(1.4, 3.8, 4.8, 3.8, 0.85), SEG(1.4, 6.6, 4.8, 6.6, 0.85), SEG(1.4, 9.4, 4.8, 9.4, 0.85), SEG(1.4, 12.2, 4.8, 12.2, 0.85),
          SEG(11.2, 6.2, 14.6, 6.2, 1.05), SEG(11.2, 9.8, 14.6, 9.8, 1.05)))

    # 28. gray-code-mapper — PAM4/PAM6 Gray-Code Symbol Mapper & 1/(1+D) Precoder
    add("gray-code-mapper", "Gray-Code Mapper & 1/(1+D) Precoder", ["precoder", "gray-mapper"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(BOX(2.0, 2.4, 12.0, 11.2, 1.0, r=0.8), SEG(8.0, 2.4, 8.0, 13.6, 0.85),
          DOT(5.0, 5.2, 0.75), SEG(4.0, 8.0, 6.2, 8.0, 0.9), DOT(5.0, 10.8, 0.75),
          SEG(9.8, 5.2, 12.2, 5.2, 0.9), SEG(9.8, 8.0, 12.2, 10.8, 0.9), SEG(9.8, 10.8, 12.2, 8.0, 0.9)))

    # 29. rlm-linearity — Ratio of Level Mismatch (RLM) & Slicer Threshold Gauge
    add("rlm-linearity", "PAM4/PAM6 Ratio of Level Mismatch (RLM)", ["rlm-slicer", "oma-levels"], CAT_SIG, F_SIG, U_MRVL_ARA,
        U(SEG(3.0, 2.0, 3.0, 14.0, 1.0),
          SEG(3.0, 2.8, 13.8, 2.8, 0.95), SEG(3.0, 6.3, 11.8, 6.3, 0.9), SEG(3.0, 9.7, 11.8, 9.7, 0.9), SEG(3.0, 13.2, 13.8, 13.2, 0.95),
          L([(12.4, 4.0), (13.6, 2.8)], 0.85), L([(12.4, 12.0), (13.6, 13.2)], 0.85)))

    # 30. tdecq-eye-mask — IEEE 802.3dj TDECQ Optical Eye Compliance Mask
    add("tdecq-eye-mask", "IEEE 802.3dj TDECQ Eye Mask", ["tdecq", "eye-mask"], CAT_SIG, F_SIG, U_MRVL_ARA,
        U(SEG(1.4, 2.6, 14.6, 2.6, 0.9), SEG(1.4, 13.4, 14.6, 13.4, 0.9),
          LOOP([(5.2, 8.0), (8.0, 4.8), (10.8, 8.0), (8.0, 11.2)], 1.05),
          SEG(6.4, 8.0, 9.6, 8.0, 0.85), SEG(8.0, 6.4, 8.0, 9.6, 0.85)))

    # 31. bathtub-ber — Horizontal BER Bathtub Opening Curve
    add("bathtub-ber", "BER Bathtub Timing/Voltage Margin Curve", ["bathtub-curve", "eye-margin"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(L([(2.0, 2.0), (2.0, 13.8), (14.4, 13.8)], 0.95),
          L([(3.2, 3.0), (5.4, 11.6), (10.8, 11.6), (13.2, 3.0)], 1.05),
          SEG(5.6, 7.4, 10.6, 7.4, 0.85)))

    # 32. ber-waterfall — Pre-FEC to Post-FEC SNR Waterfall Curve
    add("ber-waterfall", "SNR vs. BER FEC Waterfall Curve", ["fec-waterfall", "coding-gain"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(L([(2.2, 2.0), (2.2, 13.8), (14.4, 13.8)], 0.95),
          L([(3.4, 3.6), (7.4, 5.2), (10.8, 8.6), (13.4, 12.6)], 0.9),
          L([(3.4, 3.6), (6.4, 5.4), (7.8, 12.6)], 1.05)))

    # 33. nyquist-insertion-loss — Sdd21 Insertion Loss & Crosstalk @ Nyquist (52 dB)
    add("nyquist-insertion-loss", "Channel Insertion Loss & ICR @ Nyquist", ["sdd21-loss", "nyquist-il"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(L([(2.0, 2.0), (2.0, 13.8), (14.4, 13.8)], 0.95),
          L([(2.4, 3.4), (6.8, 6.4), (11.2, 10.8), (14.0, 12.8)], 1.05),
          SEG(9.6, 2.6, 9.6, 13.8, 0.8), DOT(9.6, 9.2, 0.9)))

    # 34. jitter-histogram — Dual-Dirac RJ / DJ Timing Jitter Histogram
    add("jitter-histogram", "Dual-Dirac RJ/DJ Timing Jitter Histogram", ["rj-dj-jitter", "phase-jitter"], CAT_SIG, F_SIG, U_MRVL_PHY,
        U(SEG(1.4, 13.6, 14.6, 13.6, 1.0),
          L([(2.2, 13.6), (4.8, 4.2), (7.4, 12.2), (8.6, 12.2), (11.2, 4.2), (13.8, 13.6)], 1.0)))

    # 35. serdes-diff-pair — 224G / 448G Skew-Matched Differential TX/RX Pair
    add("serdes-diff-pair", "224G/448G Differential SerDes Lane Pair", ["diff-pair", "cei-224g"], CAT_SIG, F_SIG, U_MRVL_SCALEUP,
        U(L([(1.6, 5.4), (5.2, 5.4), (6.8, 3.8), (10.6, 3.8), (12.2, 5.4), (14.4, 5.4)], 1.0),
          L([(1.6, 10.6), (5.2, 10.6), (6.8, 12.2), (10.6, 12.2), (12.2, 10.6), (14.4, 10.6)], 1.0),
          SEG(8.7, 5.8, 8.7, 10.2, 0.8)))

    # 36. snr-margin-gauge — Slice SNR & FECo Margin Meter (dB)
    add("snr-margin-gauge", "Slice SNR & FECo Margin Meter (dB)", ["snr-meter", "feco-margin"], CAT_SIG, F_SIG, U_MRVL_OIF448,
        U(ARC(8.0, 11.4, 5.8, 180, 360, 1.05), SEG(8.0, 11.4, 11.8, 7.0, 1.05),
          DOT(8.0, 11.4, 1.0), SEG(2.2, 13.6, 13.8, 13.6, 0.85)))

    # =========================================================================
    # GROUP C: oDSP EQUALIZATION, FEC & DIAGNOSTIC PIPELINE BLOCKS (18 icons)
    # =========================================================================
    F_DSP = "Marvell oDSP Pipeline & FEC"
    CAT_DSP = "oDSP Equalization, FEC & Link Debug"

    # 37. dsp-adc-sar — Time-Interleaved High-Speed ADC (Analog -> Digital)
    add("dsp-adc-sar", "Time-Interleaved DSP Receiver ADC", ["rx-adc", "adc-dsp"], CAT_DSP, F_DSP, U_MRVL_ODSP,
        U(LOOP([(2.4, 3.0), (10.4, 3.0), (13.6, 8.0), (10.4, 13.0), (2.4, 13.0)], 1.0),
          ARC(5.2, 8.0, 1.6, 180, 360, 0.85), ARC(8.0, 8.0, 1.4, 0, 180, 0.85),
          SEG(13.6, 8.0, 15.0, 8.0, 1.0)))

    # 38. dsp-dac-tx — High-Speed TX DAC & Pre-Emphasis Block
    add("dsp-dac-tx", "High-Speed Transmitter DAC", ["tx-dac", "dac-dsp"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(LOOP([(5.6, 3.0), (13.6, 3.0), (13.6, 13.0), (5.6, 13.0), (2.4, 8.0)], 1.0),
          SEG(1.2, 5.6, 3.8, 5.6, 0.85), SEG(1.2, 10.4, 3.8, 10.4, 0.85),
          L([(7.2, 9.8), (9.2, 9.8), (9.2, 6.2), (11.6, 6.2)], 0.9)))

    # 39. dsp-ctle — Continuous-Time Linear Equalizer (CTLE Peaking Filter)
    add("dsp-ctle", "CTLE High-Frequency Peaking Equalizer", ["ctle", "rx-ctle"], CAT_DSP, F_DSP, U_MRVL_OIF448,
        U(BOX(1.8, 2.2, 12.4, 11.6, 0.95, r=0.8),
          L([(3.4, 10.6), (7.0, 10.2), (10.4, 4.4), (12.6, 11.6)], 1.05)))

    # 40. dsp-ffe-taps — Feed-Forward Equalizer (FFE) FIR Tap Weights
    add("dsp-ffe-taps", "Feed-Forward Equalizer (FFE FIR Taps)", ["ffe-taps", "fir-equalizer"], CAT_DSP, F_DSP, U_MRVL_OIF448,
        U(SEG(1.6, 9.4, 14.4, 9.4, 0.9),
          SEG(3.8, 9.4, 3.8, 12.6, 1.05), SEG(6.8, 9.4, 6.8, 2.8, 1.2),
          SEG(9.8, 9.4, 9.8, 12.2, 1.05), SEG(12.4, 9.4, 12.4, 7.2, 1.0),
          DOT(6.8, 2.8, 0.9)))

    # 41. dsp-dfe-loop — Decision-Feedback Equalizer (DFE Slicer + Feedback)
    add("dsp-dfe-loop", "Decision-Feedback Equalizer (DFE Loop)", ["dfe-loop", "rx-dfe"], CAT_DSP, F_DSP, U_MRVL_OIF448,
        U(RING(4.6, 6.0, 2.0, 0.95), BOX(8.6, 4.0, 4.8, 4.0, 0.95),
          SEG(6.6, 6.0, 8.6, 6.0, 0.95),
          L([(13.4, 6.0), (14.4, 6.0), (14.4, 12.4), (4.6, 12.4), (4.6, 8.0)], 0.95),
          SEG(1.4, 6.0, 2.6, 6.0, 0.95)))

    # 42. dsp-mlsd-trellis — Maximum-Likelihood Sequence Detector (MLSD Viterbi Trellis)
    add("dsp-mlsd-trellis", "MLSD / Viterbi Sequence Detector Trellis", ["mlsd", "viterbi-trellis"], CAT_DSP, F_DSP, U_MRVL_OIF448,
        U(DOT(3.0, 4.2, 1.0), DOT(3.0, 11.8, 1.0), DOT(8.0, 4.2, 1.0), DOT(8.0, 11.8, 1.0), DOT(13.0, 4.2, 1.0), DOT(13.0, 11.8, 1.0),
          SEG(3.0, 4.2, 13.0, 4.2, 0.85), SEG(3.0, 11.8, 13.0, 11.8, 0.85),
          SEG(3.0, 4.2, 8.0, 11.8, 0.85), SEG(3.0, 11.8, 8.0, 4.2, 0.85),
          SEG(8.0, 4.2, 13.0, 11.8, 0.85), SEG(8.0, 11.8, 13.0, 4.2, 0.85)))

    # 43. dsp-cdr-pll — Clock & Data Recovery (CDR) Phase-Locked Loop
    add("dsp-cdr-pll", "Clock & Data Recovery (CDR / PLL)", ["cdr-pll", "clock-recovery"], CAT_DSP, F_DSP, U_MRVL_PHY,
        U(ARC(8.0, 8.0, 5.6, 30, 330, 1.0), L([(11.8, 3.0), (13.2, 5.2), (10.8, 5.4)], 0.95),
          L([(4.8, 9.6), (6.4, 9.6), (6.4, 6.4), (8.2, 6.4), (8.2, 9.6), (9.8, 9.6), (9.8, 6.4), (11.2, 6.4)], 0.9)))

    # 44. fec-concatenated — Concatenated Outer KP4 RS-FEC (FECo) + Inner Soft FEC (FECi)
    add("fec-concatenated", "Concatenated Outer KP4 + Inner Soft FEC (FECo/FECi)", ["feco-feci", "kp4-fec"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(BOX(1.6, 3.0, 9.2, 10.0, 0.95, r=0.8), BOX(5.2, 4.8, 9.2, 8.8, 1.0, r=0.8),
          L([(7.4, 9.4), (9.0, 11.0), (12.2, 7.4)], 1.0)))

    # 45. fec-syndrome-bin — FEC Codeword Symbol-Error Histogram (Bins 0..15)
    add("fec-syndrome-bin", "FEC Symbol-Error Bin Histogram Monitor", ["fec-monitor", "fec-bins"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(L([(2.0, 2.2), (2.0, 13.8), (14.4, 13.8)], 0.95),
          FILL_BOX(3.6, 4.0, 1.8, 9.8), FILL_BOX(6.4, 6.8, 1.8, 7.0),
          FILL_BOX(9.2, 9.6, 1.8, 4.2), BOX(12.0, 11.4, 1.8, 2.4, 0.85)))

    # 46. xbar-8x8 — Any-to-Any 8x8 High-Speed SerDes Crossbar (Ara & Alaska)
    add("xbar-8x8", "8x8 Any-to-Any SerDes Lane Crossbar (Xbar)", ["serdes-xbar", "lane-crossbar"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(BOX(2.4, 2.4, 11.2, 11.2, 1.0, r=0.8),
          L([(4.2, 5.0), (6.6, 5.0), (9.4, 11.0), (11.8, 11.0)], 0.95),
          L([(4.2, 11.0), (6.6, 11.0), (9.4, 5.0), (11.8, 5.0)], 0.95),
          SEG(4.2, 8.0, 11.8, 8.0, 0.85)))

    # 47. prbs-generator — PRBS 31Q / 58 LFSR Pattern Generator & BER Checker
    add("prbs-generator", "PRBS31Q/58 Pattern Generator & BER Checker", ["prbs-31q", "lfsr-prbs"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(BOX(2.0, 5.2, 3.6, 4.4, 0.95), BOX(6.2, 5.2, 3.6, 4.4, 0.95), BOX(10.4, 5.2, 3.6, 4.4, 0.95),
          L([(12.2, 5.2), (12.2, 2.6), (3.8, 2.6), (3.8, 5.2)], 0.9),
          RING(8.0, 2.6, 1.2, 0.85), SEG(2.0, 12.6, 14.0, 12.6, 0.9)))

    # 48. loopback-host-line — Host-Side & Line-Side Shallow/Deep Loopback
    add("loopback-host-line", "Host & Line-Side SerDes Loopback Diagnostic", ["serdes-loopback", "line-loopback"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(SEG(8.0, 2.0, 8.0, 14.0, 0.85),
          ARC(4.6, 8.0, 2.8, 270, 90, 1.0), SEG(1.6, 5.2, 4.6, 5.2, 0.95), SEG(1.6, 10.8, 4.6, 10.8, 0.95),
          ARC(11.4, 8.0, 2.8, 90, 270, 1.0), SEG(11.4, 5.2, 14.4, 5.2, 0.95), SEG(11.4, 10.8, 14.4, 10.8, 0.95)))

    # 49. an-lt-handshake — IEEE 802.3 Auto-Negotiation & Link Training (AN/LT)
    add("an-lt-handshake", "IEEE 802.3 Auto-Negotiation & Link Training (AN/LT)", ["an-lt", "link-training"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(BOX(1.6, 3.4, 3.2, 9.2, 0.95), BOX(11.2, 3.4, 3.2, 9.2, 0.95),
          SEG(5.0, 5.8, 10.8, 5.8, 0.95), L([(9.4, 4.6), (10.8, 5.8), (9.4, 7.0)], 0.85),
          SEG(11.0, 10.2, 5.2, 10.2, 0.95), L([(6.6, 9.0), (5.2, 10.2), (6.6, 11.4)], 0.85)))

    # 50. retimer-clock-clean — PAM4 / PCIe Signal Retimer & Jitter Cleaner
    add("retimer-clock-clean", "High-Speed PAM4 Retimer & Jitter Cleaner", ["retimer", "clock-retimer"], CAT_DSP, F_DSP, U_MRVL_PHY,
        U(LOOP([(5.2, 2.4), (11.6, 8.0), (5.2, 13.6)], 1.0),
          SEG(1.4, 8.0, 5.2, 8.0, 0.95), SEG(11.6, 8.0, 14.6, 8.0, 1.05),
          SEG(12.2, 3.0, 12.2, 13.0, 0.9)))

    # 51. ptp-1588-sync — IEEE 1588v2 PTP Precision Timestamping & SyncE
    add("ptp-1588-sync", "IEEE 1588v2 PTP Timestamping & SyncE", ["ieee-1588", "ptp-synce"], CAT_DSP, F_DSP, U_MRVL_PHY,
        U(RING(8.0, 8.0, 5.6, 1.0), L([(8.0, 4.4), (8.0, 8.0), (10.8, 9.6)], 1.0),
          SEG(1.2, 8.0, 2.4, 8.0, 1.0), SEG(13.6, 8.0, 14.8, 8.0, 1.0)))

    # 52. macsec-line-crypto — Line-Rate MACsec AES-256 PHY Security
    add("macsec-line-crypto", "Line-Rate MACsec AES-256 PHY Security", ["macsec", "aes-256-phy"], CAT_DSP, F_DSP, U_MRVL_PHY,
        U(LOOP([(8.0, 1.8), (13.4, 4.0), (12.6, 10.2), (8.0, 14.2), (3.4, 10.2), (2.6, 4.0)], 1.0),
          SEG(1.2, 8.0, 14.8, 8.0, 0.85), DOT(8.0, 8.0, 1.1)))

    # 53. reflection-canceller — DSP Echo / Package Reflection Canceller (RC)
    add("reflection-canceller", "DSP Reflection & Echo Canceller (RC)", ["echo-canceller", "dsp-rc"], CAT_DSP, F_DSP, U_MRVL_OIF448,
        U(SEG(1.6, 4.8, 14.4, 4.8, 1.0), L([(10.6, 4.8), (10.6, 11.2), (5.4, 11.2)], 0.95),
          L([(7.0, 9.8), (5.4, 11.2), (7.0, 12.6)], 0.9), SEG(3.6, 9.6, 5.2, 12.8, 0.9)))

    # 54. cmis-i2c-telemetry — CMIS 5.x Module Management & Lane Diagnostics Map
    add("cmis-i2c-telemetry", "CMIS 5.x Optical Module Register Telemetry", ["cmis-5", "mdio-regs"], CAT_DSP, F_DSP, U_MRVL_ARA,
        U(BOX(2.2, 2.0, 11.6, 12.0, 1.0, r=0.8),
          SEG(4.2, 5.0, 8.6, 5.0, 0.95), DOT(11.4, 5.0, 0.8),
          SEG(4.2, 8.0, 9.6, 8.0, 0.95), DOT(11.4, 8.0, 0.8),
          SEG(4.2, 11.0, 7.8, 11.0, 0.95), DOT(11.4, 11.0, 0.8)))

    # =========================================================================
    # GROUP D: ELECTRO-OPTICS, PLUGGABLES (OSFP/QSFP-DD), LPO/CPO & AI FABRICS (18 icons)
    # =========================================================================
    F_OPTICS = "Marvell Electro-Optics & AI Interconnect"
    CAT_OPTICS = "Electro-Optics, OSFP/CPO & AI Fabrics"

    # 55. tia-amplifier — 200G/ch Transimpedance Amplifier (TIA IN11269)
    add("tia-amplifier", "200G/ch Transimpedance Amplifier (TIA)", ["marvell-tia", "in11269-tia"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(LOOP([(4.2, 4.4), (12.4, 8.6), (4.2, 12.8)], 1.0),
          L([(4.2, 6.2), (4.2, 2.4), (11.2, 2.4), (11.2, 7.8)], 0.9),
          SEG(1.4, 8.6, 4.2, 8.6, 0.95), SEG(12.4, 8.6, 14.8, 8.6, 0.95)))

    # 56. laser-modulator-driver — Integrated High-Swing Laser / EML Driver
    add("laser-modulator-driver", "High-Swing Laser & Modulator Driver", ["eml-driver", "laser-driver"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(LOOP([(2.4, 3.6), (10.2, 8.0), (2.4, 12.4)], 1.0),
          SEG(11.4, 4.4, 11.4, 11.6, 1.0),
          SEG(11.4, 8.0, 14.8, 8.0, 0.95), SEG(12.2, 5.8, 14.6, 4.0, 0.85), SEG(12.2, 10.2, 14.6, 12.0, 0.85)))

    # 57. cw-laser-source — Shared Continuous-Wave (CW) Silicon Photonics Laser
    add("cw-laser-source", "Continuous-Wave (CW) Optical Laser Source", ["cw-laser", "dfb-laser"], CAT_OPTICS, F_OPTICS, U_MRVL_SIPHO,
        U(BOX(1.8, 4.8, 6.8, 6.4, 1.0, r=0.8),
          SEG(8.6, 8.0, 14.6, 8.0, 1.05), SEG(10.0, 6.0, 14.2, 3.6, 0.85), SEG(10.0, 10.0, 14.2, 12.4, 0.85),
          DOT(5.2, 8.0, 0.9)))

    # 58. mzm-ring-modulator — Mach-Zehnder (MZM) / SiPho Ring Waveguide Modulator
    add("mzm-ring-modulator", "Mach-Zehnder (MZM) & SiPho Waveguide Modulator", ["mzm-modulator", "ring-modulator"], CAT_OPTICS, F_OPTICS, U_MRVL_SIPHO,
        U(SEG(1.2, 8.0, 3.6, 8.0, 1.0),
          L([(3.6, 8.0), (5.8, 4.2), (10.2, 4.2), (12.4, 8.0)], 0.95),
          L([(3.6, 8.0), (5.8, 11.8), (10.2, 11.8), (12.4, 8.0)], 0.95),
          SEG(12.4, 8.0, 14.8, 8.0, 1.0), SEG(6.6, 2.2, 9.4, 2.2, 0.95)))

    # 59. pd-photodiode-array — 8-Channel PIN Photodiode (PD) Receiver Array
    add("pd-photodiode-array", "8-Channel High-Speed Photodiode (PD) Array", ["pd-array", "photodiode"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(LOOP([(5.6, 4.2), (11.4, 8.0), (5.6, 11.8)], 1.0), SEG(11.4, 4.2, 11.4, 11.8, 1.0),
          SEG(2.0, 3.0, 4.8, 5.8, 0.85), SEG(2.0, 6.6, 4.8, 9.4, 0.85),
          SEG(11.4, 8.0, 14.6, 8.0, 1.0)))

    # 60. wdm-8lambda-mux — 8-Lambda CWDM / LAN-WDM Optical Multiplexer (FR8/DR8)
    add("wdm-8lambda-mux", "8-Lambda Optical WDM Multiplexer (2xFR4 / FR8)", ["wdm-mux", "8-lambda"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(LOOP([(5.4, 2.2), (10.8, 5.0), (10.8, 11.0), (5.4, 13.8)], 1.0),
          SEG(1.4, 3.6, 5.4, 3.6, 0.85), SEG(1.4, 6.5, 5.4, 6.5, 0.85), SEG(1.4, 9.5, 5.4, 9.5, 0.85), SEG(1.4, 12.4, 5.4, 12.4, 0.85),
          SEG(10.8, 8.0, 14.8, 8.0, 1.1)))

    # 61. osfp-1600g-module — 1.6T OSFP Finned-Top Pluggable Transceiver
    add("osfp-1600g-module", "1.6T OSFP Finned-Top Optical Transceiver", ["osfp-1600g", "osfp"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(BOX(1.8, 4.8, 12.4, 7.6, 1.0, r=0.6),
          SEG(3.6, 2.4, 3.6, 4.8, 0.9), SEG(6.4, 2.4, 6.4, 4.8, 0.9), SEG(9.2, 2.4, 9.2, 4.8, 0.9), SEG(12.0, 2.4, 12.0, 4.8, 0.9),
          BOX(4.2, 7.4, 3.0, 2.6, 0.85), BOX(8.8, 7.4, 3.0, 2.6, 0.85)))

    # 62. qsfp-dd-module — 800G / 1.6T QSFP-DD Dual-Density Pluggable Transceiver
    add("qsfp-dd-module", "800G/1.6T QSFP-DD Dual-Density Transceiver", ["qsfp-dd", "qsfpdd800"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(BOX(2.4, 3.2, 11.8, 9.6, 1.0, r=0.6), L([(2.4, 5.8), (1.0, 5.8), (1.0, 10.2), (2.4, 10.2)], 0.85),
          SEG(9.8, 4.8, 9.8, 11.2, 0.85), SEG(12.0, 4.8, 12.0, 11.2, 0.85)))

    # 63. lpo-linear-optics — Linear-Drive Pluggable Optics (LPO DSP-less 1.6T Module)
    add("lpo-linear-optics", "Linear-Drive Pluggable Optics (LPO 1.6T)", ["lpo-optics", "linear-pluggable"], CAT_OPTICS, F_OPTICS, U_MRVL_LPO,
        U(BOX(1.8, 3.6, 12.4, 8.8, 1.0, r=0.8),
          LOOP([(4.8, 5.6), (9.0, 8.0), (4.8, 10.4)], 0.95),
          SEG(9.0, 8.0, 13.0, 8.0, 0.95), DOT(11.6, 8.0, 0.85)))

    # 64. tro-lro-optics — Transmit-Retimed-Only / Linear Receive Optics (TRO / LRO)
    add("tro-lro-optics", "Transmit-Retimed / Linear-Receive Optics (TRO/LRO)", ["tro-optics", "lro-optics"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(BOX(1.8, 2.6, 12.4, 10.8, 1.0, r=0.8),
          BOX(4.8, 4.4, 3.4, 2.8, 0.9), SEG(8.2, 5.8, 12.8, 5.8, 0.95),
          SEG(3.4, 10.4, 12.8, 10.4, 0.95), L([(5.2, 9.2), (3.4, 10.4), (5.2, 11.6)], 0.85)))

    # 65. cpo-copackaged-optics — Co-Packaged Optics (CPO Switch + Surrounding Optical Engines)
    add("cpo-copackaged-optics", "Co-Packaged Optics (CPO Switch + Light Engines)", ["cpo", "copackaged-optics"], CAT_OPTICS, F_OPTICS, U_MRVL_LPO,
        U(BOX(5.0, 5.0, 6.0, 6.0, 1.0),
          BOX(6.2, 1.6, 3.6, 2.2, 0.9), BOX(6.2, 12.2, 3.6, 2.2, 0.9),
          BOX(1.6, 6.2, 2.2, 3.6, 0.9), BOX(12.2, 6.2, 2.2, 3.6, 0.9)))

    # 66. npo-near-packaged — Near-Packaged Optics (NPO High-Density Socketed Engine)
    add("npo-near-packaged", "Near-Packaged Optics (NPO Socketed Interconnect)", ["npo", "near-packaged-optics"], CAT_OPTICS, F_OPTICS, U_MRVL_SCALEUP,
        U(SEG(1.4, 12.8, 14.6, 12.8, 1.1), BOX(2.4, 7.0, 5.0, 5.8, 1.0),
          BOX(9.2, 8.4, 4.2, 4.4, 0.95), SEG(7.4, 10.4, 9.2, 10.4, 0.95), SEG(13.4, 9.8, 15.0, 8.6, 0.95)))

    # 67. aec-active-cable — Active Electrical Cable (AEC Retimed Twinax)
    add("aec-active-cable", "Active Electrical Cable (AEC Retimed Assembly)", ["aec-cable", "active-copper"], CAT_OPTICS, F_OPTICS, U_MRVL_MEDIA,
        U(BOX(1.4, 2.6, 4.0, 3.2, 0.95), BOX(10.6, 10.2, 4.0, 3.2, 0.95),
          L([(5.4, 4.2), (9.2, 4.2), (9.2, 11.8), (10.6, 11.8)], 1.0),
          DOT(3.4, 4.2, 0.75), DOT(12.6, 11.8, 0.75)))

    # 68. dac-backplane-trace — Passive Copper DAC & >1m 448G Cabled Backplane
    add("dac-backplane-trace", "448G Cabled Copper Backplane & Passive DAC", ["cabled-backplane", "dac-copper"], CAT_OPTICS, F_OPTICS, U_MRVL_OIF448,
        U(SEG(2.4, 2.0, 2.4, 14.0, 1.1), SEG(13.6, 2.0, 13.6, 14.0, 1.1),
          SEG(2.4, 5.0, 13.6, 5.0, 0.95), SEG(2.4, 8.0, 13.6, 8.0, 0.95), SEG(2.4, 11.0, 13.6, 11.0, 0.95)))

    # 69. ualink-scaleup-mesh — AI Accelerator Scale-Up Switch & UALink XPU Mesh
    add("ualink-scaleup-mesh", "AI Scale-Up XPU Mesh & UALink Fabric", ["ualink", "scaleup-fabric"], CAT_OPTICS, F_OPTICS, U_MRVL_SCALEUP,
        U(BOX(2.0, 2.0, 3.4, 3.4, 0.95), BOX(10.6, 2.0, 3.4, 3.4, 0.95),
          BOX(2.0, 10.6, 3.4, 3.4, 0.95), BOX(10.6, 10.6, 3.4, 3.4, 0.95),
          SEG(5.4, 3.7, 10.6, 3.7, 0.85), SEG(5.4, 12.3, 10.6, 12.3, 0.85),
          SEG(3.7, 5.4, 3.7, 10.6, 0.85), SEG(12.3, 5.4, 12.3, 10.6, 0.85),
          SEG(5.4, 5.4, 10.6, 10.6, 0.85), SEG(10.6, 5.4, 5.4, 10.6, 0.85)))

    # 70. pcie-retimer-lane — PCIe Gen6 (64 GT/s) / Gen7 (128 GT/s) Root-to-GPU Retimer
    add("pcie-retimer-lane", "PCIe Gen6/7/8 PAM4 Root-to-XPU Retimer Lane", ["pcie-gen6", "pcie-gen7"], CAT_OPTICS, F_OPTICS, U_MRVL_MEDIA,
        U(BOX(1.4, 4.6, 3.2, 6.8, 0.95), _diamond(8.0, 8.0, 2.2, 2.6, 0.95), BOX(11.4, 4.6, 3.2, 6.8, 0.95),
          SEG(4.6, 8.0, 5.8, 8.0, 0.95), SEG(10.2, 8.0, 11.4, 8.0, 0.95)))

    # 71. cxl-memory-pool — CXL 3.x Disaggregated DDR5 Memory Pool
    add("cxl-memory-pool", "CXL 3.x Pooled Memory Disaggregation", ["cxl-pool", "cxl-3"], CAT_OPTICS, F_OPTICS, U_MRVL_MEDIA,
        U(BOX(2.0, 2.2, 12.0, 3.4, 0.95, r=0.5), BOX(2.0, 6.6, 12.0, 3.4, 0.95, r=0.5),
          SEG(5.0, 10.0, 5.0, 13.8, 0.95), SEG(8.0, 10.0, 8.0, 13.8, 0.95), SEG(11.0, 10.0, 11.0, 13.8, 0.95),
          SEG(3.0, 13.8, 13.0, 13.8, 1.0)))

    # 72. roce-ib-xdr-fabric — RoCEv2 / InfiniBand XDR 1.6T Spine-Leaf AI Cluster
    add("roce-ib-xdr-fabric", "1.6T RoCEv2 & InfiniBand XDR Spine-Leaf Fabric", ["ib-xdr", "roce-fabric"], CAT_OPTICS, F_OPTICS, U_MRVL_ARA,
        U(BOX(2.8, 2.0, 4.0, 2.8, 0.95), BOX(9.2, 2.0, 4.0, 2.8, 0.95),
          BOX(1.6, 11.2, 3.2, 2.8, 0.95), BOX(6.4, 11.2, 3.2, 2.8, 0.95), BOX(11.2, 11.2, 3.2, 2.8, 0.95),
          SEG(4.8, 4.8, 3.2, 11.2, 0.8), SEG(4.8, 4.8, 8.0, 11.2, 0.8), SEG(4.8, 4.8, 12.8, 11.2, 0.8),
          SEG(11.2, 4.8, 3.2, 11.2, 0.8), SEG(11.2, 4.8, 8.0, 11.2, 0.8), SEG(11.2, 4.8, 12.8, 11.2, 0.8)))

    return items
