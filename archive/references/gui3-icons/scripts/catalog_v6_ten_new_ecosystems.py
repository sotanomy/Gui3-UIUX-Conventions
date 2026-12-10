#!/usr/bin/env python3
"""
v2.0 Expansion Catalog (Part C):
  268 Brand-New 100%-Geometrically-Distinct Icons from 10 Additional World-Class Open-Source Icon Ecosystems,
  strictly authored on the 16x16 (1200 UPM, 1px = 75 UPM) vscode-codicons monoline wireframe grid with
  100% canonical upstream kebab-case icon names!

10 Newly Added Icon Ecosystems (bringing App Icon Atlas v2.0.0 to 25 total ecosystems):
  1. Radix UI Icons (15x15 -> 16x16, WorkOS, MIT) — https://github.com/radix-ui/icons
  2. Heroicons (24x24 1.5px -> 16x16 1px, Tailwind Labs, MIT) — https://github.com/tailwindlabs/heroicons
  3. IBM Carbon Design Icons (32x32 -> 16x16 1px, IBM, Apache-2.0) — https://github.com/carbon-design-system/carbon
  4. Iconoir (24x24 1.5px -> 16x16 1px, Luca Burgio, MIT) — https://github.com/iconoir-icons/iconoir
  5. Feather Icons (24x24 2px -> 16x16 1px, Cole Bemis, MIT) — https://github.com/feathericons/feather
  6. Lobe Icons (24x24 -> 16x16 1px, LobeHub AI/LLM Models, MIT) — https://github.com/lobehub
  7. Devicon (128x128 -> 16x16 1px, Languages & Toolchains, MIT) — https://github.com/devicons/devicon
  8. Seti-UI & Nerd Fonts (32x32 -> 16x16 1px, Code-OSS File Icons & Powerline, MIT) — https://github.com/jesseweed/seti-ui
  9. Mapbox Maki (15x15 -> 16x16 1px, Spatial Cartography & GIS POI, CC0) — https://github.com/mapbox/maki
 10. Teenyicons & MingCute (15x15 / 24x24 -> 16x16 1px, Micro & Modern Geometric UI, MIT) — https://github.com/teenyicons/teenyicons.com
"""
import math
from codicon_primitives import L, SEG, LOOP, BOX, FILL_BOX, RING, DOT, ARC, POLY_FILL, U, DIFF, MINI_FONT

U_RADIX = "https://github.com/radix-ui/icons"
U_HERO = "https://github.com/tailwindlabs/heroicons"
U_CARBON = "https://github.com/carbon-design-system/carbon"
U_ICONOIR = "https://github.com/iconoir-icons/iconoir"
U_FEATHER = "https://github.com/feathericons/feather"
U_LOBE = "https://github.com/lobehub"
U_DEVICON = "https://github.com/devicons/devicon"
U_SETI = "https://github.com/jesseweed/seti-ui"
U_NERD = "https://github.com/ryanoasis/nerd-fonts"
U_MAKI = "https://github.com/mapbox/maki"
U_TEENY = "https://github.com/teenyicons/teenyicons.com"
U_MINGCUTE = "https://github.com/Richard9394/MingCute?ref=nocodeopensource.io"


def _diamond(cx, cy, r, sw=0.95):
    return LOOP([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], w=sw)


def _hex(cx, cy, r, sw=0.95):
    return LOOP([(cx + r * math.cos(math.radians(60 * k - 30)), cy + r * math.sin(math.radians(60 * k - 30))) for k in range(6)], w=sw)


def _file_frame():
    return U(LOOP([(3.0, 1.6), (10.0, 1.6), (13.2, 4.8), (13.2, 14.4), (3.0, 14.4)], 0.95), L([(9.8, 1.6), (9.8, 5.0), (13.2, 5.0)], 0.9))


def build_v6_ten_new_ecosystems():
    """Returns list of 268 tuples: (slug, cp, displayName, aliases, category, source_family, source_url, geom_16)."""
    items = []
    cp = 0xF400

    def add(slug, disp, aliases, cat, fam, url, geom):
        nonlocal cp
        items.append((slug, cp, disp, [slug] + list(aliases), cat, fam, url, geom))
        cp += 1

    # =========================================================================
    # 1. RADIX UI ICONS (28 icons: Design System, Figma Tokens, Spacing & Borders)
    # =========================================================================
    F_RADIX = "Radix UI Icons"
    add("component-1", "Main Component (4-Diamond)", ["radix-component-1"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(_diamond(8.0, 4.0, 2.1, 0.95), _diamond(12.0, 8.0, 2.1, 0.95), _diamond(8.0, 12.0, 2.1, 0.95), _diamond(4.0, 8.0, 2.1, 0.95)))
    add("component-2", "Component Variant", ["radix-component-2"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(_diamond(8.0, 8.0, 5.6, 1.0), DOT(8.0, 4.8, 0.8), DOT(11.2, 8.0, 0.8), DOT(8.0, 11.2, 0.8), DOT(4.8, 8.0, 0.8)))
    add("component-instance", "Component Instance Diamond", ["instance-diamond"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        _diamond(8.0, 8.0, 5.8, 1.05))
    add("component-boolean", "Component Boolean Prop", ["boolean-prop"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(_diamond(8.0, 8.0, 5.8, 1.0), POLY_FILL([(8.0, 2.4), (13.6, 8.0), (8.0, 13.6)])))
    add("component-placeholder", "Dashed Slot Placeholder", ["slot-placeholder"], "Workbenches & Containers", F_RADIX, U_RADIX,
        U(L([(2.2, 5.0), (2.2, 2.2), (5.0, 2.2)], 1.0), L([(11.0, 2.2), (13.8, 2.2), (13.8, 5.0)], 1.0),
          L([(13.8, 11.0), (13.8, 13.8), (11.0, 13.8)], 1.0), L([(5.0, 13.8), (2.2, 13.8), (2.2, 11.0)], 1.0), _diamond(8.0, 8.0, 2.6, 0.9)))
    add("tokens", "Design System Tokens", ["design-tokens"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(RING(5.0, 5.0, 2.3, 0.95), RING(11.0, 5.0, 2.3, 0.95), RING(5.0, 11.0, 2.3, 0.95), DOT(11.0, 11.0, 2.4)))
    add("dimensions", "Width & Height Dimensions", ["size-dimensions"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(BOX(4.8, 4.8, 8.6, 8.6, 0.95), SEG(2.0, 4.8, 2.0, 13.4, 0.95), SEG(4.8, 2.0, 13.4, 2.0, 0.95), SEG(1.2, 4.8, 2.8, 4.8, 0.9), SEG(1.2, 13.4, 2.8, 13.4, 0.9)))
    add("aspect-ratio", "Locked Aspect Ratio", ["ratio-box"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(BOX(1.6, 3.0, 12.8, 10.0, 1.0, r=1.2), L([(4.0, 7.2), (4.0, 5.2), (6.4, 5.2)], 0.95), L([(12.0, 8.8), (12.0, 10.8), (9.6, 10.8)], 0.95)))
    add("margin", "Outer Margin Box", ["box-margin"], "Alignment & Pathfinder", F_RADIX, U_RADIX,
        U(BOX(5.0, 5.0, 6.0, 6.0, 1.0), SEG(2.0, 2.0, 5.0, 2.0, 0.95), SEG(11.0, 2.0, 14.0, 2.0, 0.95), SEG(2.0, 14.0, 5.0, 14.0, 0.95), SEG(11.0, 14.0, 14.0, 14.0, 0.95), SEG(2.0, 5.5, 2.0, 10.5, 0.95), SEG(14.0, 5.5, 14.0, 10.5, 0.95)))
    add("padding", "Inner Padding Box", ["box-padding"], "Alignment & Pathfinder", F_RADIX, U_RADIX,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0), SEG(5.0, 5.0, 11.0, 5.0, 0.9), SEG(5.0, 11.0, 11.0, 11.0, 0.9), SEG(5.0, 6.5, 5.0, 9.5, 0.9), SEG(11.0, 6.5, 11.0, 9.5, 0.9)))
    add("border-all", "All Borders Table Grid", ["border-grid"], "Rich-Text & Tables", F_RADIX, U_RADIX,
        U(BOX(2.2, 2.2, 11.6, 11.6, 1.05), SEG(8.0, 2.2, 8.0, 13.8, 0.95), SEG(2.2, 8.0, 13.8, 8.0, 0.95)))
    add("border-split", "Split Inner Borders", ["border-inner"], "Rich-Text & Tables", F_RADIX, U_RADIX,
        U(SEG(8.0, 2.0, 8.0, 6.5, 1.0), SEG(8.0, 9.5, 8.0, 14.0, 1.0), SEG(2.0, 8.0, 6.5, 8.0, 1.0), SEG(9.5, 8.0, 14.0, 8.0, 1.0), DOT(2.2, 2.2, 0.75), DOT(13.8, 2.2, 0.75), DOT(2.2, 13.8, 0.75), DOT(13.8, 13.8, 0.75)))
    add("border-dashed", "Dashed Stroke Style", ["line-dashed"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(SEG(1.5, 8.0, 4.2, 8.0, 1.15), SEG(6.4, 8.0, 9.6, 8.0, 1.15), SEG(11.8, 8.0, 14.5, 8.0, 1.15)))
    add("border-dotted", "Dotted Stroke Style", ["line-dotted"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(DOT(2.4, 8.0, 0.95), DOT(5.2, 8.0, 0.95), DOT(8.0, 8.0, 0.95), DOT(10.8, 8.0, 0.95), DOT(13.6, 8.0, 0.95)))
    add("corners", "Four Frame Corners", ["frame-corners"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(L([(2.2, 5.6), (2.2, 2.2), (5.6, 2.2)], 1.05), L([(10.4, 2.2), (13.8, 2.2), (13.8, 5.6)], 1.05),
          L([(13.8, 10.4), (13.8, 13.8), (10.4, 13.8)], 1.05), L([(5.6, 13.8), (2.2, 13.8), (2.2, 10.4)], 1.05)))
    add("section", "Canvas Section Container", ["figma-section"], "Workbenches & Containers", F_RADIX, U_RADIX,
        U(BOX(1.8, 4.4, 12.4, 9.6, 1.0, r=1.0), FILL_BOX(1.8, 2.0, 6.2, 2.6, r=0.6)))
    add("view-grid", "2x2 Viewport Grid", ["radix-grid"], "Workbenches & Containers", F_RADIX, U_RADIX,
        U(BOX(2.0, 2.2, 5.2, 5.0, 0.95, r=0.7), BOX(8.8, 2.2, 5.2, 5.0, 0.95, r=0.7), BOX(2.0, 8.8, 5.2, 5.0, 0.95, r=0.7), BOX(8.8, 8.8, 5.2, 5.0, 0.95, r=0.7)))
    add("view-vertical", "Three Vertical Columns", ["three-columns"], "Workbenches & Containers", F_RADIX, U_RADIX,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=0.8), SEG(6.0, 2.2, 6.0, 13.8, 0.95), SEG(10.0, 2.2, 10.0, 13.8, 0.95)))
    add("view-horizontal", "Three Horizontal Rows", ["three-rows"], "Workbenches & Containers", F_RADIX, U_RADIX,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=0.8), SEG(1.8, 6.1, 14.2, 6.1, 0.95), SEG(1.8, 9.9, 14.2, 9.9, 0.95)))
    add("mixer-horizontal", "Horizontal Parameter Mixer", ["sliders-horizontal"], "General UI & Actions", F_RADIX, U_RADIX,
        U(SEG(2.0, 4.2, 14.0, 4.2, 0.95), SEG(2.0, 8.0, 14.0, 8.0, 0.95), SEG(2.0, 11.8, 14.0, 11.8, 0.95), RING(5.6, 4.2, 1.4, 0.95), RING(10.8, 8.0, 1.4, 0.95), RING(6.8, 11.8, 1.4, 0.95)))
    add("mask-on", "Layer Clipping Mask On", ["clipping-mask"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0), RING(8.0, 8.0, 3.4, 1.0), FILL_BOX(8.0, 4.6, 3.4, 6.8)))
    add("mask-off", "Layer Clipping Mask Off", ["unmask"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0), RING(8.0, 8.0, 3.4, 0.95), SEG(3.2, 12.8, 12.8, 3.2, 0.95)))
    add("shadow", "Drop Shadow Offset", ["drop-shadow"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(BOX(2.2, 2.2, 8.8, 8.8, 1.0, r=1.0), L([(11.0, 4.6), (13.6, 4.6), (13.6, 13.6), (4.6, 13.6), (4.6, 11.0)], 1.0)))
    add("shadow-inner", "Inner Shadow Inset", ["inner-shadow"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(RING(8.0, 8.0, 5.8, 1.0), ARC(9.2, 9.2, 5.2, 165, 285, 1.4)))
    add("opacity", "Checkerboard Alpha Opacity", ["alpha-opacity"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(LOOP([(8.0, 1.8), (13.0, 8.6), (11.2, 13.2), (8.0, 14.4), (4.8, 13.2), (3.0, 8.6)], 1.0), FILL_BOX(5.6, 8.4, 2.4, 2.4), FILL_BOX(8.0, 10.8, 2.4, 2.2)))
    add("blending-mode", "Layer Blending Mode", ["blend-circles"], "Vector & Design Canvas", F_RADIX, U_RADIX,
        U(RING(6.2, 6.6, 4.0, 1.0), RING(9.8, 9.4, 4.0, 1.0), SEG(7.2, 7.6, 8.8, 8.4, 0.9)))
    add("letter-case-capitalize", "Title Case Typography", ["letter-case"], "Rich-Text & Tables", F_RADIX, U_RADIX,
        U(MINI_FONT["A"](1.8, 3.6, 5.4, 8.8, 1.0), RING(11.4, 9.8, 2.4, 0.95), SEG(13.8, 7.2, 13.8, 12.4, 0.95)))
    add("line-height", "Vertical Line Height", ["leading-height"], "Rich-Text & Tables", F_RADIX, U_RADIX,
        U(SEG(3.4, 2.4, 3.4, 13.6, 1.0), L([(1.8, 4.2), (3.4, 2.2), (5.0, 4.2)], 0.9), L([(1.8, 11.8), (3.4, 13.8), (5.0, 11.8)], 0.9), SEG(7.2, 4.2, 14.2, 4.2, 1.0), SEG(7.2, 8.0, 14.2, 8.0, 1.0), SEG(7.2, 11.8, 14.2, 11.8, 1.0)))

    # =========================================================================
    # 2. HEROICONS — TAILWIND LABS (28 icons: Modern SaaS, Cloud & UI Actions)
    # =========================================================================
    F_HERO = "Heroicons"
    add("adjustments-horizontal", "Horizontal Adjustments", ["hero-adjustments"], "General UI & Actions", F_HERO, U_HERO,
        U(SEG(2.0, 4.5, 14.0, 4.5, 0.95), SEG(2.0, 11.5, 14.0, 11.5, 0.95), BOX(8.6, 2.8, 2.6, 3.4, 0.95), BOX(4.6, 9.8, 2.6, 3.4, 0.95)))
    add("academic-cap", "Academic Cap", ["graduation-cap"], "General UI & Actions", F_HERO, U_HERO,
        U(LOOP([(8.0, 2.6), (14.6, 6.0), (8.0, 9.4), (1.4, 6.0)], 1.0), L([(4.2, 7.6), (4.2, 11.8), (8.0, 13.4), (11.8, 11.8), (11.8, 7.6)], 0.95), SEG(14.4, 6.0, 14.4, 11.2, 0.95)))
    add("archive-box-arrow-down", "Archive Box Download", ["archive-down"], "Files, Code & Symbols", F_HERO, U_HERO,
        U(BOX(1.8, 2.2, 12.4, 2.8, 1.0), L([(2.8, 5.0), (2.8, 13.8), (13.2, 13.8), (13.2, 5.0)], 1.0), SEG(8.0, 6.6, 8.0, 11.6, 1.0), L([(6.0, 9.6), (8.0, 11.8), (10.0, 9.6)], 0.95)))
    add("arrows-pointing-out", "Expand Four Corners", ["expand-corners"], "Navigation & Inspection", F_HERO, U_HERO,
        U(L([(2.2, 6.0), (2.2, 2.2), (6.0, 2.2)], 1.0), SEG(2.2, 2.2, 6.2, 6.2, 0.95),
          L([(10.0, 2.2), (13.8, 2.2), (13.8, 6.0)], 1.0), SEG(13.8, 2.2, 9.8, 6.2, 0.95),
          L([(13.8, 10.0), (13.8, 13.8), (10.0, 13.8)], 1.0), SEG(13.8, 13.8, 9.8, 9.8, 0.95),
          L([(6.0, 13.8), (2.2, 13.8), (2.2, 10.0)], 1.0), SEG(2.2, 13.8, 6.2, 9.8, 0.95)))
    add("arrows-pointing-in", "Collapse Four Corners", ["collapse-corners"], "Navigation & Inspection", F_HERO, U_HERO,
        U(L([(2.6, 6.2), (6.2, 6.2), (6.2, 2.6)], 1.0), SEG(2.0, 2.0, 6.2, 6.2, 0.95),
          L([(9.8, 2.6), (9.8, 6.2), (13.4, 6.2)], 1.0), SEG(14.0, 2.0, 9.8, 6.2, 0.95),
          L([(13.4, 9.8), (9.8, 9.8), (9.8, 13.4)], 1.0), SEG(14.0, 14.0, 9.8, 9.8, 0.95),
          L([(6.2, 13.4), (6.2, 9.8), (2.6, 9.8)], 1.0), SEG(2.0, 14.0, 6.2, 9.8, 0.95)))
    add("arrows-right-left", "Dual Horizontal Swap", ["swap-horizontal"], "Navigation & Inspection", F_HERO, U_HERO,
        U(SEG(2.2, 5.2, 13.8, 5.2, 1.0), L([(11.0, 2.8), (13.8, 5.2), (11.0, 7.6)], 0.95), SEG(2.2, 10.8, 13.8, 10.8, 1.0), L([(5.0, 8.4), (2.2, 10.8), (5.0, 13.2)], 0.95)))
    add("arrows-up-down", "Dual Vertical Sort", ["sort-vertical"], "Navigation & Inspection", F_HERO, U_HERO,
        U(SEG(5.2, 2.2, 5.2, 13.8, 1.0), L([(2.8, 5.0), (5.2, 2.2), (7.6, 5.0)], 0.95), SEG(10.8, 2.2, 10.8, 13.8, 1.0), L([(8.4, 11.0), (10.8, 13.8), (13.2, 11.0)], 0.95)))
    add("backspace", "Backspace Key", ["key-backspace"], "General UI & Actions", F_HERO, U_HERO,
        U(LOOP([(5.6, 3.2), (14.2, 3.2), (14.2, 12.8), (5.6, 12.8), (1.8, 8.0)], 1.0), SEG(7.6, 6.0, 11.6, 10.0, 0.95), SEG(11.6, 6.0, 7.6, 10.0, 0.95)))
    add("banknotes", "Currency Banknotes", ["cash-bills"], "General UI & Actions", F_HERO, U_HERO,
        U(BOX(1.6, 4.2, 11.2, 7.6, 1.0, r=0.8), L([(3.6, 4.2), (3.6, 2.6), (14.4, 2.6), (14.4, 9.8), (12.8, 9.8)], 0.9), RING(7.2, 8.0, 1.8, 0.9)))
    add("bars-arrow-down", "Sort Descending Bars", ["sort-desc"], "Navigation & Inspection", F_HERO, U_HERO,
        U(SEG(2.0, 4.0, 9.2, 4.0, 1.0), SEG(2.0, 7.8, 7.6, 7.8, 1.0), SEG(2.0, 11.6, 6.0, 11.6, 1.0), SEG(11.8, 3.6, 11.8, 13.4, 1.0), L([(9.6, 11.0), (11.8, 13.6), (14.0, 11.0)], 0.95)))
    add("bars-arrow-up", "Sort Ascending Bars", ["sort-asc"], "Navigation & Inspection", F_HERO, U_HERO,
        U(SEG(2.0, 4.0, 6.0, 4.0, 1.0), SEG(2.0, 7.8, 7.6, 7.8, 1.0), SEG(2.0, 11.6, 9.2, 11.6, 1.0), SEG(11.8, 13.4, 11.8, 3.6, 1.0), L([(9.6, 6.0), (11.8, 3.4), (14.0, 6.0)], 0.95)))
    add("bolt-slash", "Offline / Power Disabled", ["zap-off"], "Status, Security & Alerts", F_HERO, U_HERO,
        U(LOOP([(9.0, 1.8), (3.8, 8.4), (7.6, 8.4), (6.6, 14.2), (12.2, 7.6), (8.4, 7.6)], 0.95), SEG(2.0, 2.0, 14.0, 14.0, 1.05)))
    add("building-library", "Classical Library Columns", ["bank-columns"], "General UI & Actions", F_HERO, U_HERO,
        U(LOOP([(8.0, 1.8), (14.2, 5.2), (1.8, 5.2)], 1.0), SEG(3.6, 5.2, 3.6, 12.2, 1.0), SEG(8.0, 5.2, 8.0, 12.2, 1.0), SEG(12.4, 5.2, 12.4, 12.2, 1.0), SEG(1.8, 13.4, 14.2, 13.4, 1.1)))
    add("building-office-2", "Enterprise Office Towers", ["office-building"], "General UI & Actions", F_HERO, U_HERO,
        U(BOX(2.0, 2.2, 7.2, 11.8, 1.0), L([(9.2, 6.2), (14.0, 6.2), (14.0, 14.0), (9.2, 14.0)], 1.0), DOT(4.4, 5.2, 0.7), DOT(6.8, 5.2, 0.7), DOT(4.4, 8.2, 0.7), DOT(6.8, 8.2, 0.7), DOT(11.6, 9.2, 0.7)))
    add("chart-bar-square", "Analytics Bar Square", ["analytics-square"], "Hardware, Cloud & Charts", F_HERO, U_HERO,
        U(BOX(1.8, 1.8, 12.4, 12.4, 1.0, r=1.8), SEG(5.0, 11.4, 5.0, 8.2, 1.1), SEG(8.0, 11.4, 8.0, 4.8, 1.1), SEG(11.0, 11.4, 11.0, 6.8, 1.1)))
    add("clipboard-document-check", "Clipboard Verified", ["clipboard-check"], "Status, Security & Alerts", F_HERO, U_HERO,
        U(L([(5.6, 2.8), (3.0, 2.8), (3.0, 14.0), (13.0, 14.0), (13.0, 2.8), (10.4, 2.8)], 1.0), BOX(5.6, 1.6, 4.8, 2.4, 0.95, r=0.6), L([(5.4, 8.8), (7.2, 10.8), (10.8, 6.8)], 1.05)))
    add("clipboard-document-list", "Clipboard Checklist", ["clipboard-list"], "Workbenches & Containers", F_HERO, U_HERO,
        U(L([(5.6, 2.8), (3.0, 2.8), (3.0, 14.0), (13.0, 14.0), (13.0, 2.8), (10.4, 2.8)], 1.0), BOX(5.6, 1.6, 4.8, 2.4, 0.95, r=0.6), SEG(6.4, 7.0, 10.8, 7.0, 0.95), SEG(6.4, 10.2, 10.8, 10.2, 0.95), DOT(4.8, 7.0, 0.6), DOT(4.8, 10.2, 0.6)))
    add("command-line", "CLI Terminal Window", ["cli-window"], "Debug, Hardware & Telemetry", F_HERO, U_HERO,
        U(BOX(1.6, 2.4, 12.8, 11.2, 1.0, r=1.4), L([(4.0, 6.0), (6.6, 8.0), (4.0, 10.0)], 1.0), SEG(7.8, 10.2, 11.6, 10.2, 1.0)))
    add("cpu-chip", "Multi-Pin Silicon Processor", ["processor-chip"], "Debug, Hardware & Telemetry", F_HERO, U_HERO,
        U(BOX(4.0, 4.0, 8.0, 8.0, 1.0, r=1.0), BOX(6.2, 6.2, 3.6, 3.6, 0.85),
          SEG(6.0, 1.6, 6.0, 4.0, 0.9), SEG(10.0, 1.6, 10.0, 4.0, 0.9), SEG(6.0, 12.0, 6.0, 14.4, 0.9), SEG(10.0, 12.0, 10.0, 14.4, 0.9),
          SEG(1.6, 6.0, 4.0, 6.0, 0.9), SEG(1.6, 10.0, 4.0, 10.0, 0.9), SEG(12.0, 6.0, 14.4, 6.0, 0.9), SEG(12.0, 10.0, 14.4, 10.0, 0.9)))
    add("cube-transparent", "Wireframe Isometric Cube", ["isometric-cube"], "3D, CAD & Spatial", F_HERO, U_HERO,
        U(_hex(8.0, 8.0, 6.2, 1.0), L([(2.6, 4.9), (8.0, 8.0), (13.4, 4.9)], 0.9), SEG(8.0, 8.0, 8.0, 14.2, 0.9), SEG(8.0, 1.8, 8.0, 5.2, 0.75)))
    add("currency-dollar", "Currency Dollar Circle", ["dollar-circle"], "General UI & Actions", F_HERO, U_HERO,
        U(RING(8.0, 8.0, 6.0, 1.0), SEG(8.0, 3.4, 8.0, 12.6, 0.9), ARC(8.0, 6.4, 1.7, 110, 340, 0.9), ARC(8.0, 9.6, 1.7, -70, 160, 0.9)))
    add("document-magnifying-glass", "Document Content Search", ["file-search"], "Navigation & Inspection", F_HERO, U_HERO,
        U(L([(9.6, 1.8), (3.0, 1.8), (3.0, 14.2), (8.0, 14.2)], 1.0), RING(10.6, 10.2, 2.4, 0.95), SEG(12.4, 12.0, 14.4, 14.0, 1.05), SEG(5.0, 5.4, 9.0, 5.4, 0.9)))
    add("funnel", "Data Pipeline Funnel", ["hero-funnel"], "Navigation & Inspection", F_HERO, U_HERO,
        LOOP([(1.8, 2.6), (14.2, 2.6), (9.6, 8.2), (9.6, 13.6), (6.4, 12.2), (6.4, 8.2)], 1.0))
    add("queue-list", "Queued Job Stack", ["job-queue"], "Workbenches & Containers", F_HERO, U_HERO,
        U(BOX(2.0, 2.4, 12.0, 3.2, 1.0, r=0.8), SEG(2.0, 8.4, 14.0, 8.4, 1.0), SEG(2.0, 11.2, 14.0, 11.2, 1.0), SEG(2.0, 13.8, 10.0, 13.8, 1.0)))
    add("rectangle-group", "Canvas Frame Group", ["widget-group"], "Workbenches & Containers", F_HERO, U_HERO,
        U(BOX(1.6, 2.2, 6.8, 5.4, 1.0, r=0.8), BOX(9.8, 2.2, 4.6, 5.4, 1.0, r=0.8), BOX(1.6, 9.0, 4.6, 4.8, 1.0, r=0.8), BOX(7.6, 9.0, 6.8, 4.8, 1.0, r=0.8)))
    add("swatch", "Color Swatch Fan", ["palette-swatch"], "Vector & Design Canvas", F_HERO, U_HERO,
        U(BOX(2.2, 2.0, 4.6, 11.8, 1.0, r=1.4), L([(6.8, 4.2), (10.8, 2.8), (12.8, 8.0), (6.8, 12.6)], 0.95), L([(9.2, 9.6), (14.2, 9.6), (14.2, 13.8), (4.5, 13.8)], 0.95), DOT(4.5, 11.4, 0.75)))
    add("viewfinder-circle", "Optical Viewfinder Reticle", ["reticle-focus"], "Vector & Design Canvas", F_HERO, U_HERO,
        U(L([(2.2, 5.2), (2.2, 2.2), (5.2, 2.2)], 0.95), L([(10.8, 2.2), (13.8, 2.2), (13.8, 5.2)], 0.95),
          L([(13.8, 10.8), (13.8, 13.8), (10.8, 13.8)], 0.95), L([(5.2, 13.8), (2.2, 13.8), (2.2, 10.8)], 0.95), RING(8.0, 8.0, 2.6, 0.95), DOT(8.0, 8.0, 0.7)))
    add("cloud-arrow-up", "Cloud Artifact Deploy", ["deploy-cloud"], "Hardware, Cloud & Charts", F_HERO, U_HERO,
        U(ARC(5.2, 9.4, 2.8, 90, 270, 0.95), ARC(8.0, 6.8, 3.4, 180, 360, 0.95), ARC(11.4, 9.6, 2.6, -80, 90, 0.95), SEG(8.0, 14.0, 8.0, 8.2, 1.0), L([(5.8, 10.4), (8.0, 8.0), (10.2, 10.4)], 0.95)))

    # =========================================================================
    # 3. IBM CARBON DESIGN ICONS (28 icons: Enterprise Cloud, ML, Topology & IoT)
    # =========================================================================
    F_CARBON = "IBM Carbon Icons"
    add("bare-metal-server", "Bare-Metal Rack Server", ["rack-server"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(BOX(2.0, 2.0, 12.0, 3.6, 1.0), BOX(2.0, 6.2, 12.0, 3.6, 1.0), BOX(2.0, 10.4, 12.0, 3.6, 1.0), DOT(4.2, 3.8, 0.65), DOT(4.2, 8.0, 0.65), DOT(4.2, 12.2, 0.65), SEG(7.5, 3.8, 11.8, 3.8, 0.85)))
    add("bastion-host", "Bastion Fortress Host", ["jump-host"], "Status, Security & Alerts", F_CARBON, U_CARBON,
        U(L([(2.4, 13.8), (2.4, 3.0), (4.8, 3.0), (4.8, 5.0), (7.0, 5.0), (7.0, 3.0), (9.0, 3.0), (9.0, 5.0), (11.2, 5.0), (11.2, 3.0), (13.6, 3.0), (13.6, 13.8), (2.4, 13.8)], 0.95), BOX(6.4, 9.2, 3.2, 4.6, 0.9)))
    add("block-storage", "Block Storage Volumes", ["san-blocks"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(BOX(2.0, 2.0, 5.2, 5.2, 1.0), BOX(8.8, 2.0, 5.2, 5.2, 1.0), BOX(2.0, 8.8, 5.2, 5.2, 1.0), FILL_BOX(9.4, 9.4, 4.0, 4.0)))
    add("object-storage", "Object Storage Bucket", ["s3-bucket"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(L([(3.0, 5.0), (4.4, 13.6), (11.6, 13.6), (13.0, 5.0)], 1.0), SEG(2.2, 5.0, 13.8, 5.0, 1.05), BOX(5.8, 2.0, 2.2, 2.2, 0.85), _diamond(10.0, 8.8, 1.6, 0.85)))
    add("cloud-satellite", "Distributed Cloud Satellite", ["edge-satellite"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(_hex(8.0, 8.0, 3.2, 1.0), RING(8.0, 1.8, 1.1, 0.85), RING(13.4, 11.2, 1.1, 0.85), RING(2.6, 11.2, 1.1, 0.85), SEG(8.0, 2.9, 8.0, 4.8, 0.9), SEG(12.4, 10.6, 10.8, 9.6, 0.9), SEG(3.6, 10.6, 5.2, 9.6, 0.9)))
    add("data-vis-1", "Hierarchical Chord Chart", ["chord-diagram"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(RING(8.0, 8.0, 6.0, 1.0), ARC(3.5, 8.0, 4.8, -55, 55, 0.9), ARC(12.5, 8.0, 4.8, 125, 235, 0.9), SEG(8.0, 2.0, 8.0, 14.0, 0.85)))
    add("data-lineage", "Column-Level Data Lineage", ["lineage-graph"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(BOX(1.6, 2.4, 3.6, 11.2, 0.95), BOX(10.8, 2.4, 3.6, 11.2, 0.95), SEG(5.2, 4.8, 10.8, 8.0, 0.95), SEG(5.2, 11.2, 10.8, 8.0, 0.95), DOT(8.0, 8.0, 1.0)))
    add("data-refinery", "Data Cleansing Refinery", ["etl-refinery"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(RING(5.0, 5.0, 2.8, 1.0), RING(11.0, 11.0, 2.8, 1.0), L([(7.8, 5.0), (11.0, 5.0), (11.0, 8.2)], 0.95), L([(8.2, 11.0), (5.0, 11.0), (5.0, 7.8)], 0.95)))
    add("decision-tree", "Binary Decision Tree", ["carbon-tree"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(BOX(6.0, 1.6, 4.0, 2.8, 0.95), SEG(8.0, 4.4, 8.0, 7.2, 0.95), SEG(3.6, 7.2, 12.4, 7.2, 0.95), SEG(3.6, 7.2, 3.6, 10.4, 0.95), SEG(12.4, 7.2, 12.4, 10.4, 0.95), RING(3.6, 12.2, 1.7, 0.95), BOX(10.6, 10.4, 3.6, 3.4, 0.95)))
    add("edge-node", "Edge Compute Node", ["iot-edge-node"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(BOX(4.4, 4.4, 7.2, 7.2, 1.0), DOT(8.0, 8.0, 1.3), SEG(8.0, 1.4, 8.0, 4.4, 0.95), SEG(8.0, 11.6, 8.0, 14.6, 0.95), SEG(1.4, 8.0, 4.4, 8.0, 0.95), SEG(11.6, 8.0, 14.6, 8.0, 0.95)))
    add("edge-cluster", "Edge Node Cluster", ["cluster-mesh"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(BOX(2.0, 2.0, 4.8, 4.8, 0.95), BOX(9.2, 2.0, 4.8, 4.8, 0.95), BOX(5.6, 9.2, 4.8, 4.8, 0.95), SEG(6.8, 4.4, 9.2, 4.4, 0.9), SEG(4.4, 6.8, 6.6, 9.2, 0.9), SEG(11.6, 6.8, 9.4, 9.2, 0.9)))
    add("event-schedule", "Scheduled Cron Event", ["calendar-clock"], "General UI & Actions", F_CARBON, U_CARBON,
        U(L([(13.2, 7.2), (13.2, 3.0), (2.0, 3.0), (2.0, 13.4), (7.2, 13.4)], 1.0), SEG(2.0, 5.8, 13.2, 5.8, 0.9), RING(11.4, 11.4, 2.8, 0.95), L([(11.4, 9.8), (11.4, 11.4), (12.6, 12.2)], 0.85)))
    add("flow-stream", "Event Stream Pipeline", ["kafka-stream"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(L([(1.6, 4.2), (6.0, 4.2), (9.6, 8.0), (14.4, 8.0)], 1.0), L([(1.6, 11.8), (6.0, 11.8), (9.6, 8.0)], 1.0), L([(12.0, 5.8), (14.4, 8.0), (12.0, 10.2)], 0.95)))
    add("hybrid-networking", "Hybrid Cloud Bridge", ["hybrid-link"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(ARC(5.6, 5.4, 2.8, 150, 390, 0.95), SEG(2.8, 6.8, 10.4, 6.8, 0.95), BOX(4.6, 10.4, 6.8, 3.6, 0.95), SEG(8.0, 6.8, 8.0, 10.4, 0.95)))
    add("iot-platform", "IoT Sensor Telemetry Hub", ["sensor-hub"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(RING(8.0, 8.0, 2.4, 1.0), ARC(8.0, 8.0, 5.2, -55, 55, 0.95), ARC(8.0, 8.0, 5.2, 125, 235, 0.95), DOT(8.0, 2.0, 0.85), DOT(8.0, 14.0, 0.85)))
    add("machine-learning-model", "ML Tensor Polyhedron", ["ml-model"], "AI & Coding Agents", F_CARBON, U_CARBON,
        U(_hex(8.0, 8.0, 6.0, 1.0), _diamond(8.0, 8.0, 3.2, 0.9), DOT(8.0, 8.0, 0.9)))
    add("mainframe", "Enterprise Mainframe Cabinet", ["ibm-z"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(BOX(2.6, 1.6, 10.8, 12.8, 1.0), SEG(8.0, 1.6, 8.0, 14.4, 0.95), SEG(4.4, 4.4, 6.4, 4.4, 0.9), SEG(4.4, 7.0, 6.4, 7.0, 0.9), DOT(10.6, 11.4, 0.85)))
    add("microservices-1", "Hexagonal Microservices", ["service-mesh"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(_hex(5.4, 5.2, 2.8, 0.95), _hex(10.8, 5.2, 2.8, 0.95), _hex(8.0, 10.4, 2.8, 0.95)))
    add("model-alt", "Data Entity Schema Model", ["entity-model"], "Files, Code & Symbols", F_CARBON, U_CARBON,
        U(BOX(2.0, 2.0, 5.0, 4.2, 0.95), BOX(9.0, 9.8, 5.0, 4.2, 0.95), L([(7.0, 4.1), (11.5, 4.1), (11.5, 9.8)], 0.95), L([(4.5, 6.2), (4.5, 11.9), (9.0, 11.9)], 0.95)))
    add("network-4", "Mesh Network Topology", ["mesh-topology"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(RING(8.0, 8.0, 2.0, 1.0), DOT(2.5, 3.0, 1.1), DOT(13.5, 3.0, 1.1), DOT(2.5, 13.0, 1.1), DOT(13.5, 13.0, 1.1),
          SEG(3.4, 3.8, 6.5, 6.6, 0.9), SEG(12.6, 3.8, 9.5, 6.6, 0.9), SEG(3.4, 12.2, 6.5, 9.4, 0.9), SEG(12.6, 12.2, 9.5, 9.4, 0.9)))
    add("neural-network", "Multi-Layer Neural Net", ["mlp-layers"], "AI & Coding Agents", F_CARBON, U_CARBON,
        U(DOT(2.8, 4.2, 1.1), DOT(2.8, 11.8, 1.1), DOT(8.0, 3.0, 1.1), DOT(8.0, 8.0, 1.1), DOT(8.0, 13.0, 1.1), DOT(13.2, 8.0, 1.2),
          SEG(3.8, 4.2, 7.0, 3.2, 0.8), SEG(3.8, 4.2, 7.0, 7.8, 0.8), SEG(3.8, 11.8, 7.0, 8.2, 0.8), SEG(3.8, 11.8, 7.0, 12.8, 0.8),
          SEG(9.0, 3.4, 12.2, 7.6, 0.85), SEG(9.0, 8.0, 12.2, 8.0, 0.85), SEG(9.0, 12.6, 12.2, 8.4, 0.85)))
    add("pipeline", "CI/CD Stage Pipeline", ["stage-pipeline"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(BOX(1.4, 5.6, 3.4, 4.8, 0.95), BOX(6.3, 5.6, 3.4, 4.8, 0.95), BOX(11.2, 5.6, 3.4, 4.8, 0.95), SEG(4.8, 8.0, 6.3, 8.0, 1.0), SEG(9.7, 8.0, 11.2, 8.0, 1.0)))
    add("policy", "Governance Policy Document", ["compliance-policy"], "Status, Security & Alerts", F_CARBON, U_CARBON,
        U(L([(11.5, 2.0), (2.6, 2.0), (2.6, 14.0), (8.2, 14.0)], 1.0), LOOP([(11.6, 7.4), (14.2, 8.8), (13.8, 12.2), (11.6, 14.4), (9.4, 12.2), (9.0, 8.8)], 0.95), SEG(4.8, 5.4, 9.2, 5.4, 0.9)))
    add("rule-draft", "Security Rule Draft", ["policy-draft"], "Status, Security & Alerts", F_CARBON, U_CARBON,
        U(LOOP([(8.0, 1.8), (13.6, 3.8), (13.0, 9.6), (8.0, 14.2), (3.0, 9.6), (2.4, 3.8)], 0.95), SEG(5.4, 6.4, 10.6, 6.4, 0.9), SEG(5.4, 9.0, 9.2, 9.0, 0.9)))
    add("security-services", "Shield Gear Services", ["secops"], "Status, Security & Alerts", F_CARBON, U_CARBON,
        U(L([(8.0, 1.8), (13.4, 3.8), (13.2, 7.6)], 1.0), L([(8.0, 1.8), (2.6, 3.8), (3.2, 9.6), (8.0, 14.2)], 1.0), RING(11.4, 11.2, 2.1, 0.95), DOT(11.4, 11.2, 0.65)))
    add("topology-bus", "Shared System Bus Topology", ["system-bus"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(SEG(1.6, 8.0, 14.4, 8.0, 1.15), BOX(2.6, 2.2, 3.0, 3.0, 0.95), BOX(9.8, 2.2, 3.0, 3.0, 0.95), BOX(6.2, 10.8, 3.0, 3.0, 0.95), SEG(4.1, 5.2, 4.1, 8.0, 0.95), SEG(11.3, 5.2, 11.3, 8.0, 0.95), SEG(7.7, 8.0, 7.7, 10.8, 0.95)))
    add("virtual-private-cloud", "VPC Isolated Cloud", ["vpc-cloud"], "Hardware, Cloud & Charts", F_CARBON, U_CARBON,
        U(BOX(1.6, 2.0, 12.8, 12.0, 0.95, r=1.6), ARC(6.0, 9.6, 2.0, 90, 270, 0.9), ARC(8.0, 8.0, 2.4, 180, 360, 0.9), ARC(10.2, 9.6, 1.8, -80, 90, 0.9), SEG(5.8, 11.6, 10.4, 11.6, 0.9)))
    add("cloud-foundry-1", "Cloud Foundry PaaS", ["paas-stack"], "DevOps, Cloud & Observability", F_CARBON, U_CARBON,
        U(LOOP([(8.0, 2.0), (13.8, 5.0), (8.0, 8.0), (2.2, 5.0)], 0.95), L([(2.2, 8.0), (8.0, 11.0), (13.8, 8.0)], 0.95), DOT(8.0, 13.4, 1.0)))

    # =========================================================================
    # 4. ICONOIR (28 icons: 3D Mesh Selection, AR/VR, Optics, Gimbal & PCB)
    # =========================================================================
    F_ICONOIR = "Iconoir"
    add("3d-select-face", "3D Select Mesh Face", ["select-face"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(_hex(8.0, 8.0, 6.0, 0.95), POLY_FILL([(8.0, 8.0), (13.2, 5.0), (13.2, 11.0), (8.0, 14.0)]), SEG(2.8, 5.0, 8.0, 8.0, 0.9)))
    add("3d-select-edge", "3D Select Mesh Edge", ["select-edge"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(_hex(8.0, 8.0, 6.0, 0.9), SEG(2.8, 5.0, 8.0, 8.0, 1.7), SEG(8.0, 8.0, 13.2, 5.0, 0.9), SEG(8.0, 8.0, 8.0, 14.0, 0.9)))
    add("3d-select-point", "3D Select Vertex Point", ["select-vertex"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(_hex(8.0, 8.0, 5.8, 0.9), SEG(2.8, 5.1, 8.0, 8.0, 0.85), SEG(13.2, 5.1, 8.0, 8.0, 0.85), SEG(8.0, 8.0, 8.0, 13.8, 0.85), DOT(8.0, 8.0, 2.0)))
    add("3d-select-solid", "3D Select Whole Solid", ["select-solid"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(LOOP([(8.0, 2.4), (12.8, 5.2), (12.8, 10.8), (8.0, 13.6), (3.2, 10.8), (3.2, 5.2)], 1.05), L([(1.4, 3.8), (1.4, 1.4), (3.8, 1.4)], 0.9), L([(12.2, 14.6), (14.6, 14.6), (14.6, 12.2)], 0.9)))
    add("3d-bridge", "3D Polygon Bridge", ["mesh-bridge"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(BOX(1.6, 4.2, 4.0, 7.6, 0.95), BOX(10.4, 4.2, 4.0, 7.6, 0.95), SEG(5.6, 5.6, 10.4, 5.6, 0.9), SEG(5.6, 10.4, 10.4, 10.4, 0.9)))
    add("3d-draft-arc", "3D CAD Draft Arc", ["cad-arc"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(ARC(3.4, 12.6, 9.2, -90, 0, 1.05), BOX(2.0, 2.0, 2.8, 2.8, 0.95), BOX(11.2, 11.2, 2.8, 2.8, 0.95), DOT(9.8, 6.2, 1.2)))
    add("ar-tag", "Augmented Reality Badge", ["ar-badge"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(BOX(1.4, 3.0, 13.2, 10.0, 1.0, r=1.8), MINI_FONT["A"](3.6, 5.4, 3.6, 5.2, 0.95), MINI_FONT["P"](8.8, 5.4, 3.4, 5.2, 0.95), SEG(10.4, 8.2, 12.4, 10.6, 0.95)))
    add("vr-tag", "Virtual Reality Badge", ["vr-badge"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(BOX(1.4, 3.0, 13.2, 10.0, 1.0, r=1.8), L([(3.6, 5.4), (5.4, 10.6), (7.2, 5.4)], 0.95), MINI_FONT["P"](8.8, 5.4, 3.4, 5.2, 0.95), SEG(10.4, 8.2, 12.4, 10.6, 0.95)))
    add("color-wheel", "Chromatic Color Wheel", ["hue-wheel"], "Vector & Design Canvas", F_ICONOIR, U_ICONOIR,
        U(RING(8.0, 8.0, 6.0, 1.0), RING(8.0, 8.0, 2.2, 0.9), SEG(8.0, 2.0, 8.0, 5.8, 0.85), SEG(8.0, 10.2, 8.0, 14.0, 0.85), SEG(2.0, 8.0, 5.8, 8.0, 0.85), SEG(10.2, 8.0, 14.0, 8.0, 0.85)))
    add("cylinder", "3D Primitive Cylinder", ["primitive-cylinder"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(BOX(3.2, 3.6, 9.6, 8.8, 1.0, r=1.6), SEG(3.2, 5.6, 12.8, 5.6, 0.9)))
    add("depth", "Z-Depth Layer Stack", ["z-depth"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(BOX(2.0, 2.0, 7.6, 7.6, 1.0), L([(9.6, 6.4), (14.0, 6.4), (14.0, 14.0), (6.4, 14.0), (6.4, 9.6)], 0.95), SEG(9.6, 9.6, 13.8, 13.8, 0.95)))
    add("drone", "Quadcopter Robotics Drone", ["uav-drone"], "Debug, Hardware & Telemetry", F_ICONOIR, U_ICONOIR,
        U(BOX(6.2, 6.2, 3.6, 3.6, 0.95, r=0.8), RING(3.4, 3.4, 1.8, 0.9), RING(12.6, 3.4, 1.8, 0.9), RING(3.4, 12.6, 1.8, 0.9), RING(12.6, 12.6, 1.8, 0.9),
          SEG(4.8, 4.8, 6.2, 6.2, 0.9), SEG(11.2, 4.8, 9.8, 6.2, 0.9), SEG(4.8, 11.2, 6.2, 9.8, 0.9), SEG(11.2, 11.2, 9.8, 9.8, 0.9)))
    add("gimbal", "3-Axis Camera Gimbal", ["stabilizer-gimbal"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        U(RING(8.0, 6.2, 4.2, 1.0), RING(8.0, 6.2, 1.6, 0.9), SEG(8.0, 10.4, 8.0, 14.4, 1.15), SEG(5.4, 14.2, 10.6, 14.2, 1.0)))
    add("keyframe-align-center", "Center Keyframe On Playhead", ["keyframe-center"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        U(_diamond(8.0, 8.0, 3.8, 1.0), SEG(8.0, 1.4, 8.0, 3.2, 1.0), SEG(8.0, 12.8, 8.0, 14.6, 1.0), SEG(1.4, 8.0, 3.4, 8.0, 1.0), SEG(12.6, 8.0, 14.6, 8.0, 1.0)))
    add("keyframe-position", "Motion Path Keyframe", ["motion-keyframe"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        U(_diamond(8.0, 6.6, 3.8, 1.0), SEG(2.4, 13.4, 13.6, 13.4, 1.0), DOT(8.0, 13.4, 1.2)))
    add("lens", "Optical Camera Lens Blades", ["camera-lens"], "Vector & Design Canvas", F_ICONOIR, U_ICONOIR,
        U(RING(8.0, 8.0, 6.0, 1.0), RING(8.0, 8.0, 2.4, 0.95), SEG(6.4, 2.4, 9.8, 6.0, 0.85), SEG(13.6, 6.4, 10.0, 9.8, 0.85), SEG(9.6, 13.6, 6.2, 10.0, 0.85), SEG(2.4, 9.6, 6.0, 6.2, 0.85)))
    add("ease-curve-control-points", "Cubic Bezier Easing Handles", ["cubic-bezier"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        U(L([(2.4, 13.6), (6.0, 13.2), (10.0, 2.8), (13.6, 2.4)], 1.0), SEG(2.4, 13.6, 7.6, 11.2, 0.85), SEG(13.6, 2.4, 8.4, 4.8, 0.85), RING(7.8, 11.0, 1.1, 0.85), RING(8.2, 5.0, 1.1, 0.85)))
    add("orthogonal-view", "3D Orthogonal Grid Box", ["ortho-grid"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0), SEG(6.0, 2.0, 6.0, 14.0, 0.85), SEG(10.0, 2.0, 10.0, 14.0, 0.85), SEG(2.0, 6.0, 14.0, 6.0, 0.85), SEG(2.0, 10.0, 14.0, 10.0, 0.85)))
    add("panorama-enlarge", "Curved Panorama Viewport", ["wide-viewport"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        LOOP([(1.6, 3.0), (8.0, 4.8), (14.4, 3.0), (14.4, 13.0), (8.0, 11.2), (1.6, 13.0)], 1.0))
    add("pcb", "Printed Circuit Board Traces", ["pcb-traces"], "Debug, Hardware & Telemetry", F_ICONOIR, U_ICONOIR,
        U(BOX(1.8, 1.8, 12.4, 12.4, 1.0, r=1.0), L([(4.4, 14.2), (4.4, 9.2), (7.6, 6.0)], 0.95), RING(8.2, 5.2, 1.2, 0.9), L([(10.6, 1.8), (10.6, 8.2), (12.2, 9.8)], 0.95), DOT(12.2, 10.8, 1.0)))
    add("perspective-view", "Vanishing Point Perspective", ["vanishing-grid"], "3D, CAD & Spatial", F_ICONOIR, U_ICONOIR,
        U(LOOP([(1.8, 13.4), (5.0, 3.0), (11.0, 3.0), (14.2, 13.4)], 1.0), SEG(8.0, 3.0, 8.0, 13.4, 0.85), SEG(3.4, 8.2, 12.6, 8.2, 0.85)))
    add("prism", "Light Dispersion Prism", ["optical-prism"], "Vector & Design Canvas", F_ICONOIR, U_ICONOIR,
        U(LOOP([(7.4, 2.2), (12.8, 13.4), (2.0, 13.4)], 1.0), SEG(1.2, 8.4, 5.0, 7.4, 0.95), SEG(10.2, 7.6, 14.8, 5.8, 0.9), SEG(10.6, 8.8, 14.8, 9.2, 0.9)))
    add("projector", "Presentation Beamer Projector", ["beamer"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        U(BOX(1.6, 5.2, 12.8, 6.2, 1.0, r=1.2), RING(10.4, 8.3, 1.8, 0.95), SEG(4.0, 8.3, 6.8, 8.3, 0.95), SEG(3.6, 11.4, 3.0, 13.4, 1.0), SEG(12.4, 11.4, 13.0, 13.4, 1.0)))
    add("rings", "Interlocked Concentric Rings", ["linked-rings"], "Vector & Design Canvas", F_ICONOIR, U_ICONOIR,
        U(RING(6.0, 8.0, 4.0, 1.0), RING(10.0, 8.0, 4.0, 1.0)))
    add("scanning", "Laser Barcode / OCR Scan", ["ocr-scan"], "Navigation & Inspection", F_ICONOIR, U_ICONOIR,
        U(L([(2.2, 5.2), (2.2, 2.2), (5.2, 2.2)], 1.0), L([(10.8, 2.2), (13.8, 2.2), (13.8, 5.2)], 1.0),
          L([(13.8, 10.8), (13.8, 13.8), (10.8, 13.8)], 1.0), L([(5.2, 13.8), (2.2, 13.8), (2.2, 10.8)], 1.0), SEG(1.6, 8.0, 14.4, 8.0, 1.15)))
    add("voice-square", "Audio Modulation Square", ["harmonic-wave"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        L([(1.4 + 13.2 * i / 28.0, 8.0 - 4.8 * math.sin(2 * math.pi * i / 28.0)) for i in range(29)], 1.05))
    add("sound-high", "Speaker Volume High Waves", ["volume-max"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        U(LOOP([(2.0, 6.2), (5.0, 6.2), (8.4, 3.2), (8.4, 12.8), (5.0, 9.8), (2.0, 9.8)], 1.0), ARC(9.6, 8.0, 2.4, -50, 50, 0.95), ARC(9.8, 8.0, 4.6, -50, 50, 0.95)))
    add("media-video-list", "Video Clip Bin Playlist", ["video-playlist"], "Audio, Video & Telemetry", F_ICONOIR, U_ICONOIR,
        U(BOX(1.8, 3.6, 10.4, 8.8, 1.0, r=0.8), L([(12.2, 5.2), (14.4, 5.2), (14.4, 14.0), (4.4, 14.0)], 0.95), POLY_FILL([(5.6, 6.0), (9.2, 8.0), (5.6, 10.0)])))

    # =========================================================================
    # 5. FEATHER ICONS (24 icons: Minimalist Media, Navigation & Environment)
    # =========================================================================
    F_FEATHER = "Feather Icons"
    add("airplay", "Wireless AirPlay Receiver", ["screen-cast"], "Audio, Video & Telemetry", F_FEATHER, U_FEATHER,
        U(L([(3.8, 11.4), (1.8, 11.4), (1.8, 2.6), (14.2, 2.6), (14.2, 11.4), (12.2, 11.4)], 1.0), LOOP([(8.0, 9.8), (11.4, 14.0), (4.6, 14.0)], 1.0)))
    add("aperture", "Shutter Iris Aperture", ["camera-iris"], "Vector & Design Canvas", F_FEATHER, U_FEATHER,
        U(RING(8.0, 8.0, 6.0, 1.0), SEG(9.4, 2.2, 12.6, 9.6, 0.85), SEG(13.8, 6.6, 6.4, 11.8, 0.85), SEG(6.6, 13.8, 3.4, 6.4, 0.85), SEG(2.2, 9.4, 9.6, 4.2, 0.85)))
    add("award", "Ribbon Achievement Rosette", ["medal-ribbon"], "Status, Security & Alerts", F_FEATHER, U_FEATHER,
        U(RING(8.0, 6.0, 4.0, 1.0), L([(5.6, 9.4), (4.6, 14.4), (8.0, 12.6), (11.4, 14.4), (10.4, 9.4)], 0.95)))
    add("cast", "Chromecast Wireless Stream", ["wireless-cast"], "Audio, Video & Telemetry", F_FEATHER, U_FEATHER,
        U(L([(1.8, 5.2), (1.8, 2.8), (14.2, 2.8), (14.2, 13.2), (9.6, 13.2)], 1.0), ARC(2.0, 13.2, 5.2, -90, 0, 0.95), ARC(2.0, 13.2, 2.8, -90, 0, 0.95), DOT(2.2, 13.0, 0.8)))
    add("chevrons-down", "Double Chevron Down", ["double-chevron-down"], "Navigation & Inspection", F_FEATHER, U_FEATHER,
        U(L([(3.6, 3.8), (8.0, 8.2), (12.4, 3.8)], 1.05), L([(3.6, 8.4), (8.0, 12.8), (12.4, 8.4)], 1.05)))
    add("chevrons-left", "Double Chevron Left", ["double-chevron-left"], "Navigation & Inspection", F_FEATHER, U_FEATHER,
        U(L([(8.2, 3.6), (3.8, 8.0), (8.2, 12.4)], 1.05), L([(12.8, 3.6), (8.4, 8.0), (12.8, 12.4)], 1.05)))
    add("chevrons-right", "Double Chevron Right", ["double-chevron-right"], "Navigation & Inspection", F_FEATHER, U_FEATHER,
        U(L([(3.2, 3.6), (7.6, 8.0), (3.2, 12.4)], 1.05), L([(7.8, 3.6), (12.2, 8.0), (7.8, 12.4)], 1.05)))
    add("chevrons-up", "Double Chevron Up", ["double-chevron-up"], "Navigation & Inspection", F_FEATHER, U_FEATHER,
        U(L([(3.6, 7.6), (8.0, 3.2), (12.4, 7.6)], 1.05), L([(3.6, 12.2), (8.0, 7.8), (12.4, 12.2)], 1.05)))
    add("cloud-lightning", "Cloud Storm Alert", ["storm-bolt"], "Status, Security & Alerts", F_FEATHER, U_FEATHER,
        U(ARC(5.2, 8.4, 2.6, 90, 270, 0.95), ARC(8.0, 6.0, 3.2, 180, 360, 0.95), ARC(11.2, 8.6, 2.4, -80, 80, 0.95), L([(8.6, 8.2), (6.4, 11.4), (9.2, 11.4), (7.2, 14.6)], 1.0)))
    add("cloud-rain", "Cloud Rain Telemetry", ["weather-rain"], "Hardware, Cloud & Charts", F_FEATHER, U_FEATHER,
        U(ARC(5.2, 8.0, 2.6, 90, 270, 0.95), ARC(8.0, 5.6, 3.2, 180, 360, 0.95), ARC(11.2, 8.2, 2.4, -80, 80, 0.95), SEG(5.6, 10.8, 4.8, 14.0, 0.95), SEG(8.4, 10.8, 7.6, 14.0, 0.95), SEG(11.2, 10.8, 10.4, 14.0, 0.95)))
    add("columns", "Two-Column Split Layout", ["two-columns"], "Workbenches & Containers", F_FEATHER, U_FEATHER,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=1.2), SEG(8.0, 2.2, 8.0, 13.8, 1.0)))
    add("corner-down-right", "Subtree Reply Arrow", ["indent-arrow"], "Navigation & Inspection", F_FEATHER, U_FEATHER,
        U(L([(3.2, 2.6), (3.2, 9.6), (13.2, 9.6)], 1.05), L([(9.8, 6.4), (13.4, 9.6), (9.8, 12.8)], 1.05)))
    add("corner-up-left", "Parent Return Arrow", ["return-up-left"], "Navigation & Inspection", F_FEATHER, U_FEATHER,
        U(L([(12.8, 13.4), (12.8, 6.4), (2.8, 6.4)], 1.05), L([(6.2, 3.2), (2.6, 6.4), (6.2, 9.6)], 1.05)))
    add("droplet", "Liquid Ink / Color Drop", ["water-droplet"], "Vector & Design Canvas", F_FEATHER, U_FEATHER,
        LOOP([(8.0, 1.8), (12.8, 9.0), (11.4, 13.0), (8.0, 14.2), (4.6, 13.0), (3.2, 9.0)], 1.0, "round"))
    add("fast-forward", "Media Fast-Forward", ["ff-media"], "Audio, Video & Telemetry", F_FEATHER, U_FEATHER,
        U(LOOP([(1.8, 3.6), (8.0, 8.0), (1.8, 12.4)], 1.0), LOOP([(8.2, 3.6), (14.4, 8.0), (8.2, 12.4)], 1.0)))
    add("rewind", "Media Rewind", ["rw-media"], "Audio, Video & Telemetry", F_FEATHER, U_FEATHER,
        U(LOOP([(7.8, 3.6), (1.6, 8.0), (7.8, 12.4)], 1.0), LOOP([(14.2, 3.6), (8.0, 8.0), (14.2, 12.4)], 1.0)))
    add("feather", "Lightweight Quill Feather", ["feather-quill"], "Vector & Design Canvas", F_FEATHER, U_FEATHER,
        U(LOOP([(4.2, 11.8), (6.4, 5.2), (12.8, 2.2), (13.6, 6.4), (9.2, 11.2)], 1.0), SEG(2.0, 14.0, 10.6, 5.4, 0.95)))
    add("film", "Cinema Filmstrip Frame", ["film-strip"], "Audio, Video & Telemetry", F_FEATHER, U_FEATHER,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=1.0), SEG(4.8, 2.2, 4.8, 13.8, 0.9), SEG(11.2, 2.2, 11.2, 13.8, 0.9), SEG(1.8, 8.0, 14.2, 8.0, 0.9)))
    add("life-buoy", "Support & Rescue Ring", ["help-buoy"], "General UI & Actions", F_FEATHER, U_FEATHER,
        U(RING(8.0, 8.0, 6.0, 1.0), RING(8.0, 8.0, 2.5, 0.95), SEG(3.8, 3.8, 6.2, 6.2, 0.95), SEG(12.2, 3.8, 9.8, 6.2, 0.95), SEG(3.8, 12.2, 6.2, 9.8, 0.95), SEG(12.2, 12.2, 9.8, 9.8, 0.95)))
    add("navigation-2", "Directional Heading Pointer", ["gps-heading"], "Navigation & Inspection", F_FEATHER, U_FEATHER,
        LOOP([(8.0, 1.8), (13.2, 14.0), (8.0, 11.2), (2.8, 14.0)], 1.05))
    add("sunrise", "Morning Horizon Sunrise", ["dawn-sun"], "Hardware, Cloud & Charts", F_FEATHER, U_FEATHER,
        U(ARC(8.0, 11.4, 3.6, 180, 360, 1.0), SEG(1.6, 13.6, 14.4, 13.6, 1.0), SEG(8.0, 2.0, 8.0, 5.8, 1.0), L([(6.0, 3.8), (8.0, 1.8), (10.0, 3.8)], 0.95)))
    add("thermometer", "Thermal Sensor Gauge", ["temp-sensor"], "Debug, Hardware & Telemetry", F_FEATHER, U_FEATHER,
        U(L([(6.6, 9.2), (6.6, 3.0), (9.4, 3.0), (9.4, 9.2)], 1.0), RING(8.0, 11.4, 2.6, 1.0), DOT(8.0, 11.4, 1.0)))
    add("trending-up", "Bullish Upward Trendline", ["trend-up"], "Hardware, Cloud & Charts", F_FEATHER, U_FEATHER,
        U(L([(1.6, 12.0), (6.2, 7.4), (9.2, 10.4), (14.2, 4.4)], 1.1), L([(10.4, 4.4), (14.4, 4.4), (14.4, 8.4)], 1.05)))
    add("wind", "Airflow & Streamlines", ["wind-flow"], "Hardware, Cloud & Charts", F_FEATHER, U_FEATHER,
        U(L([(1.8, 6.0), (11.2, 6.0)], 1.0), ARC(11.2, 4.4, 1.6, -90, 90, 0.95), L([(1.8, 9.2), (13.0, 9.2)], 1.0), ARC(13.0, 10.8, 1.6, -90, 90, 0.95), SEG(1.8, 12.2, 8.8, 12.2, 1.0)))

    # =========================================================================
    # 6. LOBE ICONS (26 icons: AI/LLM Models, Agent Orchestrators & Inference)
    # =========================================================================
    F_LOBE = "Lobe Icons (AI & LLM)"
    add("qwen", "Alibaba Qwen LLM", ["qwen-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(_hex(8.0, 8.0, 5.8, 1.0), RING(8.0, 8.0, 2.4, 0.95), SEG(9.4, 9.4, 12.4, 12.4, 1.05)))
    add("meta-ai", "Meta Llama Infinity", ["llama-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(RING(5.2, 8.0, 3.2, 1.05), RING(10.8, 8.0, 3.2, 1.05)))
    add("cohere", "Cohere Command Model", ["cohere-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(RING(5.0, 5.4, 2.6, 1.0), BOX(8.6, 3.2, 5.2, 4.4, 1.0, r=2.0), BOX(2.4, 9.4, 11.4, 3.8, 1.0, r=1.8)))
    add("groq", "Groq LPU Inference", ["groq-lpu"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(ARC(8.0, 7.6, 4.6, 30, 340, 1.1), L([(10.4, 7.6), (12.8, 7.6), (12.8, 13.6), (5.6, 13.6)], 1.05)))
    add("together-ai", "Together AI Cluster", ["together-cloud"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(DOT(4.4, 4.4, 1.7), RING(9.6, 4.4, 1.7, 0.95), RING(4.4, 9.6, 1.7, 0.95), DOT(9.6, 9.6, 1.7), RING(13.0, 13.0, 1.3, 0.9)))
    add("openrouter", "OpenRouter Model Gateway", ["model-router"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(SEG(1.8, 8.0, 6.4, 8.0, 1.05), L([(6.4, 8.0), (10.4, 3.8), (14.2, 3.8)], 1.0), L([(6.4, 8.0), (10.4, 12.2), (14.2, 12.2)], 1.0), L([(12.2, 2.2), (14.4, 3.8), (12.2, 5.4)], 0.9), L([(12.2, 10.6), (14.4, 12.2), (12.2, 13.8)], 0.9)))
    add("vllm", "vLLM PagedAttention Engine", ["paged-attention"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(L([(2.2, 3.2), (6.2, 13.2), (10.2, 3.2)], 1.1), BOX(10.6, 7.4, 3.6, 5.8, 0.95), SEG(10.6, 10.2, 14.2, 10.2, 0.85)))
    add("langchain", "LangChain Agent Links", ["langchain-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(2.0, 4.8, 6.6, 4.4, 1.0, r=2.0), BOX(7.4, 6.8, 6.6, 4.4, 1.0, r=2.0), DOT(4.2, 2.6, 0.85)))
    add("llamaindex", "LlamaIndex RAG Graph", ["llama-index"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(2.2, 3.4, 11.6, 9.6, 1.0, r=2.0), DOT(5.8, 7.6, 0.95), DOT(10.2, 7.6, 0.95), L([(5.0, 3.4), (4.0, 1.4), (6.8, 3.4)], 0.9), L([(11.0, 3.4), (12.0, 1.4), (9.2, 3.4)], 0.9)))
    add("dify", "Dify Workflow Studio", ["dify-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(L([(3.0, 2.2), (9.2, 2.2)], 1.05), ARC(9.2, 8.0, 5.8, -90, 90, 1.05), L([(9.2, 13.8), (3.0, 13.8), (3.0, 2.2)], 1.05), _diamond(7.6, 8.0, 2.1, 0.9)))
    add("lobehub", "LobeHub Agent Workspace", ["lobe-chat"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=3.4), ARC(8.0, 8.8, 2.8, 10, 170, 1.05), DOT(5.6, 6.2, 0.9), DOT(10.4, 6.2, 0.9)))
    add("comfyui", "ComfyUI Diffusion Node Graph", ["comfy-nodes"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(1.6, 3.0, 5.2, 4.6, 0.95, r=0.8), BOX(9.2, 8.4, 5.2, 4.6, 0.95, r=0.8), L([(6.8, 5.3), (8.6, 5.3), (8.6, 10.7), (9.2, 10.7)], 1.0), DOT(6.8, 5.3, 0.8), DOT(9.2, 10.7, 0.8)))
    add("midjourney", "Midjourney Sailboat Mark", ["mj-sail"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(LOOP([(8.4, 2.0), (13.4, 10.6), (4.4, 10.6)], 1.0), ARC(8.0, 11.4, 5.6, 15, 165, 1.0)))
    add("stability-ai", "Stability AI Dot Matrix", ["stable-diffusion"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(2.0, 2.0, 12.0, 12.0, 0.95, r=2.0), ARC(8.0, 6.2, 2.0, 120, 350, 1.0), ARC(8.0, 9.8, 2.0, -60, 170, 1.0), DOT(11.6, 11.6, 0.9)))
    add("elevenlabs", "ElevenLabs Voice Bars", ["eleven-voice"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(1.8, 1.8, 12.4, 12.4, 0.95, r=2.2), FILL_BOX(5.4, 4.2, 1.8, 7.6), FILL_BOX(8.8, 4.2, 1.8, 7.6)))
    add("runway", "Runway Gen Video Frame", ["runway-ml"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(1.8, 2.4, 12.4, 11.2, 1.0, r=1.8), L([(5.2, 11.4), (5.2, 5.2), (9.6, 5.2), (10.8, 6.8), (9.4, 8.4), (5.2, 8.4)], 0.95), SEG(8.6, 8.4, 11.0, 11.4, 0.95)))
    add("suno", "Suno Generative Audio Sun", ["suno-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(RING(8.0, 8.0, 5.6, 1.0), POLY_FILL([(8.0, 2.4), (13.6, 8.0), (8.0, 8.0)]), SEG(2.4, 8.0, 13.6, 8.0, 0.9)))
    add("replicate", "Replicate Nested Corner", ["replicate-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(L([(2.2, 2.2), (13.8, 2.2), (13.8, 13.8)], 1.15), L([(2.2, 6.2), (9.8, 6.2), (9.8, 13.8)], 1.15), L([(2.2, 10.2), (5.8, 10.2), (5.8, 13.8)], 1.15)))
    add("wandb", "Weights & Biases Experiment", ["weights-biases"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(DOT(3.0, 12.2, 1.1), DOT(6.2, 6.0, 1.1), DOT(9.8, 9.8, 1.1), DOT(13.0, 3.8, 1.1), L([(3.0, 12.2), (6.2, 6.0), (9.8, 9.8), (13.0, 3.8)], 0.95)))
    add("mlflow", "MLflow Model Registry", ["mlflow-ai"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(ARC(8.0, 8.0, 5.6, 130, 395, 1.1), L([(10.6, 3.2), (13.6, 4.6), (11.6, 7.4)], 1.0), SEG(5.2, 11.4, 9.8, 6.6, 1.05)))
    add("langsmith", "LangSmith Trace Eval", ["agent-eval"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(BOX(1.8, 2.6, 12.4, 10.8, 1.0, r=1.4), SEG(4.2, 6.0, 9.6, 6.0, 1.0), SEG(6.4, 9.6, 11.8, 9.6, 1.0), DOT(11.4, 6.0, 0.85), DOT(4.6, 9.6, 0.85)))
    add("crewai", "CrewAI Multi-Agent Triad", ["multi-agent-crew"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(RING(8.0, 3.6, 1.9, 1.0), RING(3.8, 11.6, 1.9, 1.0), RING(12.2, 11.6, 1.9, 1.0), LOOP([(8.0, 6.2), (10.2, 10.2), (5.8, 10.2)], 0.9)))
    add("autogen", "AutoGen Conversable Agents", ["ms-autogen"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(ARC(8.0, 8.0, 5.6, -30, 150, 1.05), ARC(8.0, 8.0, 5.6, 150, 330, 1.05), _diamond(8.0, 8.0, 2.2, 0.95)))
    add("pydantic-ai", "Pydantic Typed Schema Chevron", ["pydantic"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(LOOP([(8.0, 1.8), (14.0, 7.0), (8.0, 14.2), (2.0, 7.0)], 1.0), L([(4.8, 7.2), (8.0, 4.4), (11.2, 7.2)], 0.95)))
    add("fireworks-ai", "Fireworks Fast Inference", ["fireworks-llm"], "AI & Coding Agents", F_LOBE, U_LOBE,
        U(SEG(8.0, 8.4, 8.0, 1.8, 1.0), SEG(8.0, 8.4, 2.6, 4.0, 1.0), SEG(8.0, 8.4, 13.4, 4.0, 1.0), SEG(8.0, 8.4, 4.2, 13.6, 1.0), SEG(8.0, 8.4, 11.8, 13.6, 1.0), RING(8.0, 8.4, 1.5, 0.9)))
    add("modal-labs", "Modal Serverless GPU Cube", ["modal-cloud"], "DevOps, Cloud & Observability", F_LOBE, U_LOBE,
        U(_hex(8.0, 8.0, 5.8, 1.05), L([(5.0, 10.6), (5.0, 5.6), (8.0, 8.4), (11.0, 5.6), (11.0, 10.6)], 0.95)))

    # =========================================================================
    # 7. DEVICON (28 icons: Systems Languages, Compilers, OS & Graphics Engines)
    # =========================================================================
    F_DEVICON = "Devicon"
    add("zig", "Zig Systems Language", ["ziglang"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(L([(2.0, 3.4), (13.6, 3.4), (3.0, 12.6), (14.0, 12.6)], 1.25), SEG(2.0, 5.8, 4.8, 3.4, 1.0), SEG(11.2, 12.6, 14.0, 10.2, 1.0)))
    add("lua", "Lua Scripting Orbit", ["luajit"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(RING(7.4, 8.6, 5.0, 1.0), RING(9.2, 6.8, 1.4, 0.9), DOT(13.2, 2.8, 1.25)))
    add("elixir", "Elixir Alchemical Drop", ["elixir-lang"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(LOOP([(8.4, 1.8), (12.6, 9.2), (10.8, 13.6), (6.0, 14.0), (3.8, 10.4), (5.4, 5.6)], 1.0, "round"), ARC(8.2, 9.4, 2.6, 110, 280, 0.85)))
    add("haskell", "Haskell Lambda Bind (>>=)", ["ghc-haskell"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(L([(1.6, 3.2), (5.2, 8.0), (1.6, 12.8)], 1.05), L([(4.8, 3.2), (11.2, 12.8)], 1.05), SEG(8.0, 8.0, 4.8, 12.8, 1.05), SEG(10.6, 6.4, 14.6, 6.4, 1.0), SEG(11.8, 9.4, 14.6, 9.4, 1.0)))
    add("ocaml", "OCaml Functional Camel", ["opam-ocaml"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=1.8), L([(3.8, 11.2), (5.6, 5.8), (7.6, 8.6), (9.8, 4.8), (12.2, 11.2)], 1.0)))
    add("julia", "Julia Scientific Three-Dots", ["julialang"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(RING(8.0, 4.2, 2.5, 1.05), RING(4.4, 10.8, 2.5, 1.05), RING(11.6, 10.8, 2.5, 1.05)))
    add("solidity", "Solidity Smart-Contract Octahedron", ["evm-solidity"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(LOOP([(8.0, 1.6), (11.8, 7.4), (8.0, 9.8), (4.2, 7.4)], 0.95), LOOP([(8.0, 14.4), (11.8, 8.6), (8.0, 6.2), (4.2, 8.6)], 0.95)))
    add("scala", "Scala JVM Helical Ribbons", ["scala-lang"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(BOX(3.2, 2.2, 9.6, 2.6, 0.95, r=0.8), BOX(3.2, 6.7, 9.6, 2.6, 0.95, r=0.8), BOX(3.2, 11.2, 9.6, 2.6, 0.95, r=0.8)))
    add("clojure", "Clojure Yin-Yang Lambda", ["clojurescript"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(RING(8.0, 8.0, 6.0, 1.0), ARC(8.0, 5.0, 3.0, -90, 90, 0.95), ARC(8.0, 11.0, 3.0, 90, 270, 0.95)))
    add("gleam", "Gleam BEAM Star", ["gleam-lang"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(LOOP([(8.0, 1.6), (9.8, 6.2), (14.4, 8.0), (9.8, 9.8), (8.0, 14.4), (6.2, 9.8), (1.6, 8.0), (6.2, 6.2)], 1.0), DOT(12.4, 3.4, 0.85)))
    add("dart", "Dart SDK Wing", ["dartlang"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(LOOP([(3.0, 5.4), (9.4, 2.2), (13.8, 6.6), (13.8, 13.4), (7.0, 13.4), (3.0, 9.4)], 1.0), SEG(3.0, 5.4, 13.8, 13.4, 0.9)))
    add("flutter", "Flutter Cross-Platform Chevron", ["flutter-ui"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(LOOP([(9.8, 1.8), (13.2, 1.8), (5.4, 9.6), (3.6, 7.8)], 0.95), LOOP([(9.8, 7.6), (13.2, 7.6), (9.4, 11.4), (13.2, 14.2), (9.6, 14.2), (7.6, 11.4)], 0.95)))
    add("tauri", "Tauri Rust Desktop Orbit", ["tauri-apps"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(ARC(6.6, 6.6, 3.6, 135, 405, 1.05), ARC(9.4, 9.4, 3.6, -45, 225, 1.05), DOT(6.6, 6.6, 1.0), DOT(9.4, 9.4, 1.0)))
    add("electron", "Electron Chromium Atom", ["electronjs"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(RING(8.0, 8.0, 5.8, 0.85), LOOP([(3.0, 4.4), (13.0, 8.0), (3.0, 11.6)], 0.85, "round"), LOOP([(13.0, 4.4), (3.0, 8.0), (13.0, 11.6)], 0.85, "round"), DOT(8.0, 8.0, 1.2)))
    add("webassembly", "WebAssembly Wasm Block", ["wasm"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        U(L([(6.0, 2.0), (2.0, 2.0), (2.0, 14.0), (14.0, 14.0), (14.0, 2.0), (10.0, 2.0)], 1.0), ARC(8.0, 2.0, 2.0, 0, 180, 0.95), L([(4.0, 8.2), (5.2, 12.0), (6.6, 9.0), (8.0, 12.0)], 0.88), MINI_FONT["A"](9.2, 8.2, 3.0, 3.8, 0.85)))
    add("cmake", "CMake Tri-Facet Triangle", ["cmake-build"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        U(LOOP([(8.0, 1.8), (14.2, 13.8), (1.8, 13.8)], 1.0), SEG(8.0, 1.8, 9.2, 10.0, 0.9), SEG(1.8, 13.8, 9.2, 10.0, 0.9), SEG(14.2, 13.8, 9.2, 10.0, 0.9)))
    add("gradle", "Gradle Build Elephant Arc", ["gradle-jvm"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        U(ARC(7.8, 8.8, 4.8, 140, 390, 1.05), L([(12.2, 7.0), (14.2, 4.0), (11.0, 4.2)], 1.0), BOX(4.6, 9.6, 6.4, 3.8, 0.95), DOT(9.4, 7.4, 0.75)))
    add("bazel", "Bazel Hermetic Build Cube", ["bazel-build"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        U(_diamond(5.2, 5.4, 2.8, 0.95), _diamond(10.8, 5.4, 2.8, 0.95), _diamond(8.0, 10.6, 3.0, 1.0)))
    add("nixos", "NixOS Six-Lambda Snowflake", ["nix-flake"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        U(*[SEG(8.0 + 1.8 * math.cos(math.radians(60 * k)), 8.0 + 1.8 * math.sin(math.radians(60 * k)),
                8.0 + 6.2 * math.cos(math.radians(60 * k + 35)), 8.0 + 6.2 * math.sin(math.radians(60 * k + 35)), 0.95) for k in range(6)],
          RING(8.0, 8.0, 2.0, 0.85)))
    add("archlinux", "Arch Linux Spire", ["arch-linux"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        DIFF(LOOP([(8.0, 1.6), (14.2, 14.2), (10.0, 12.6), (8.0, 9.2), (6.0, 12.6), (1.8, 14.2)], 1.0), Polygon_empty := U()))
    add("fedora", "Fedora Infinity f", ["fedora-linux"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        U(RING(8.0, 8.0, 6.0, 1.0), RING(6.2, 9.8, 1.8, 0.95), RING(9.8, 6.2, 1.8, 0.95), SEG(8.0, 4.4, 8.0, 11.6, 0.95), SEG(5.6, 8.0, 10.4, 8.0, 0.95)))
    add("freebsd", "FreeBSD Daemon Orb", ["bsd-unix"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        U(RING(8.0, 8.6, 5.0, 1.0), L([(3.8, 5.2), (2.2, 2.0), (5.8, 4.0)], 0.95), L([(12.2, 5.2), (13.8, 2.0), (10.2, 4.0)], 0.95)))
    add("threejs", "Three.js Geodesic Triangle", ["webgl-three"], "3D, CAD & Spatial", F_DEVICON, U_DEVICON,
        U(LOOP([(2.4, 2.2), (14.0, 5.6), (5.8, 14.0)], 1.0), LOOP([(6.2, 5.2), (10.4, 6.4), (7.4, 9.6)], 0.85)))
    add("d3js", "D3.js Data-Driven Curves", ["d3-vis"], "Hardware, Cloud & Charts", F_DEVICON, U_DEVICON,
        U(L([(2.0, 3.4), (5.6, 3.4)], 1.05), ARC(5.6, 8.0, 4.6, -90, 90, 1.05), L([(5.6, 12.6), (2.0, 12.6), (2.0, 3.4)], 1.05), ARC(11.2, 5.6, 2.2, -110, 90, 1.0), ARC(11.2, 10.4, 2.4, -90, 120, 1.0)))
    add("pytorch", "PyTorch Tensor Flame", ["torch-ml"], "AI & Coding Agents", F_DEVICON, U_DEVICON,
        U(ARC(8.0, 9.0, 4.8, -50, 230, 1.1), SEG(8.0, 4.2, 10.6, 1.8, 1.05), DOT(11.6, 4.4, 1.0)))
    add("tensorflow", "TensorFlow Isometric T", ["tf-ml"], "AI & Coding Agents", F_DEVICON, U_DEVICON,
        U(L([(8.0, 1.8), (13.6, 5.0), (13.6, 7.6), (9.6, 5.4), (9.6, 14.2), (6.4, 12.6), (6.4, 5.4), (2.4, 7.6), (2.4, 5.0), (8.0, 1.8)], 0.95)))
    add("opentelemetry", "OpenTelemetry Telescope", ["otel"], "DevOps, Cloud & Observability", F_DEVICON, U_DEVICON,
        U(LOOP([(2.6, 10.8), (11.2, 2.6), (13.6, 5.0), (5.0, 13.2)], 1.0), RING(12.4, 3.8, 1.8, 0.95), DOT(3.2, 12.8, 1.1)))
    add("nim", "Nim Systems Crown", ["nim-lang"], "Languages, Frameworks & Data", F_DEVICON, U_DEVICON,
        LOOP([(1.8, 5.0), (5.0, 8.2), (8.0, 3.2), (11.0, 8.2), (14.2, 5.0), (12.6, 13.0), (3.4, 13.0)], 1.0))

    # =========================================================================
    # 8. SETI-UI & NERD FONTS (28 icons: Code-OSS File Theme & Powerline Glyphs)
    # =========================================================================
    F_SETI = "Seti-UI & Nerd Fonts"
    add("seti-tsconfig", "tsconfig.json File Icon", ["file-tsconfig"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(BOX(1.8, 2.0, 12.4, 12.0, 1.0, r=1.4), SEG(4.0, 6.2, 8.2, 6.2, 0.95), SEG(6.1, 6.2, 6.1, 11.8, 0.95), MINI_FONT["s"](9.2, 6.0, 3.2, 5.8, 0.9)))
    add("seti-package-json", "package.json NPM Manifest", ["file-npm"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(BOX(2.0, 2.6, 12.0, 10.8, 1.0), BOX(5.2, 5.8, 5.6, 7.6, 0.95), SEG(8.0, 8.2, 8.0, 13.4, 0.95)))
    add("seti-dockerfile", "Dockerfile Container Spec", ["file-docker"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), BOX(5.0, 8.4, 2.4, 2.2, 0.85), BOX(7.8, 8.4, 2.4, 2.2, 0.85), SEG(4.6, 11.8, 11.2, 11.8, 1.0)))
    add("seti-prisma", "schema.prisma ORM File", ["prisma"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(LOOP([(8.4, 1.8), (13.8, 11.6), (5.2, 14.2), (2.4, 9.6)], 1.0), SEG(8.4, 1.8, 5.6, 14.0, 0.95)))
    add("seti-toml", "Cargo.toml / pyproject.toml", ["file-toml"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(L([(4.8, 2.2), (2.2, 2.2), (2.2, 13.8), (4.8, 13.8)], 1.0), L([(11.2, 2.2), (13.8, 2.2), (13.8, 13.8), (11.2, 13.8)], 1.0), SEG(5.2, 5.4, 10.8, 5.4, 1.0), SEG(8.0, 5.4, 8.0, 11.8, 1.0)))
    add("seti-yaml", "YAML Configuration File", ["file-yaml", "yml"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), L([(5.4, 6.8), (7.6, 9.4), (9.8, 6.8)], 0.95), SEG(7.6, 9.4, 7.6, 12.4, 0.95)))
    add("seti-lock", "Lockfile (pnpm-lock / Cargo.lock)", ["file-lock"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), BOX(5.8, 9.2, 4.4, 3.4, 0.9), ARC(8.0, 9.2, 1.4, 180, 360, 0.85)))
    add("seti-makefile", "GNU Makefile Build Rules", ["file-makefile"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), L([(5.0, 12.2), (5.0, 7.2), (8.0, 10.0), (11.0, 7.2), (11.0, 12.2)], 0.92)))
    add("seti-env", ".env Environment Secrets", ["dotenv"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(BOX(2.2, 2.0, 11.6, 12.0, 1.0, r=1.2), SEG(4.8, 5.4, 11.2, 5.4, 0.95), SEG(4.8, 8.2, 9.2, 8.2, 0.95), DOT(5.4, 11.2, 0.8), DOT(8.0, 11.2, 0.8), DOT(10.6, 11.2, 0.8)))
    add("seti-svg", "Vector .svg Asset File", ["file-svg"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), ARC(8.0, 10.6, 2.6, 180, 360, 0.9), BOX(6.8, 6.8, 2.4, 2.2, 0.85)))
    add("seti-shader", "WGSL / GLSL Shader File", ["file-shader"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), _diamond(8.0, 9.6, 2.6, 0.9), SEG(8.0, 7.0, 8.0, 12.2, 0.85)))
    add("seti-proto", "Protobuf .proto IDL File", ["protobuf"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), MINI_FONT["P"](6.0, 6.8, 3.8, 5.6, 0.95)))
    add("seti-csv", "Tabular .csv Dataset File", ["file-csv"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), BOX(5.0, 7.2, 6.0, 5.0, 0.85), SEG(8.0, 7.2, 8.0, 12.2, 0.8), SEG(5.0, 9.7, 11.0, 9.7, 0.8)))
    add("seti-eslint", "ESLint Hexagon Rule File", ["eslint"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_hex(8.0, 8.0, 6.0, 1.0), _hex(8.0, 8.0, 2.8, 0.95)))
    add("seti-biome", "Biome Formatter & Linter", ["biomejs"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(LOOP([(8.0, 1.8), (14.2, 13.4), (1.8, 13.4)], 1.0), ARC(8.0, 13.4, 3.6, 180, 360, 0.95)))
    add("seti-babel", "Babel AST Compiler", ["babeljs"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(BOX(1.8, 3.2, 12.4, 9.6, 1.0, r=1.2), MINI_FONT["B"](5.8, 4.8, 4.4, 6.4, 0.95)))
    add("seti-webpack", "Webpack Module Bundler", ["webpack"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_hex(8.0, 8.0, 6.2, 1.0), _hex(8.0, 8.0, 3.0, 0.9), SEG(8.0, 1.8, 8.0, 5.0, 0.85), SEG(2.6, 11.1, 5.4, 9.5, 0.85), SEG(13.4, 11.1, 10.6, 9.5, 0.85)))
    add("seti-rollup", "Rollup ESM Bundler", ["rollupjs"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(LOOP([(4.2, 2.2), (11.8, 2.2), (13.2, 6.8), (7.6, 10.2), (12.2, 13.8), (4.2, 13.8)], 1.0), RING(8.2, 5.8, 1.6, 0.85)))
    add("seti-license", "Open-Source LICENSE Certificate", ["file-license"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), RING(8.0, 9.2, 2.0, 0.9), SEG(7.2, 11.0, 6.6, 13.4, 0.85), SEG(8.8, 11.0, 9.4, 13.4, 0.85)))
    add("seti-wasm", "Compiled .wasm Binary Module", ["file-wasm"], "Files, Code & Symbols", F_SETI, U_SETI,
        U(_file_frame(), L([(5.0, 7.6), (6.2, 11.8), (8.0, 8.8), (9.8, 11.8), (11.0, 7.6)], 0.9)))
    add("nf-pl-left-hard", "Powerline Left Chevron Divider", ["powerline-right-arrow"], "Debug, Hardware & Telemetry", F_SETI, U_NERD,
        LOOP([(3.0, 1.6), (13.0, 8.0), (3.0, 14.4)], 1.05))
    add("nf-pl-right-hard", "Powerline Right Chevron Divider", ["powerline-left-arrow"], "Debug, Hardware & Telemetry", F_SETI, U_NERD,
        LOOP([(13.0, 1.6), (3.0, 8.0), (13.0, 14.4)], 1.05))
    add("nf-pl-branch", "Powerline Prompt Branch", ["pl-git-branch"], "Git & Version Control", F_SETI, U_NERD,
        U(SEG(4.4, 2.0, 4.4, 14.0, 1.1), RING(4.4, 12.6, 1.5, 0.95), RING(11.6, 5.0, 1.6, 0.95), L([(11.6, 6.6), (11.6, 9.2), (4.4, 9.2)], 1.05)))
    add("nf-pl-linenr", "Powerline Line:Column Glyph", ["pl-line-number"], "Files, Code & Symbols", F_SETI, U_NERD,
        U(L([(2.8, 2.0), (2.8, 10.6), (7.6, 10.6)], 1.05), MINI_FONT["C"](7.8, 7.6, 5.2, 6.4, 0.95), SEG(9.4, 2.8, 13.4, 2.8, 0.95), SEG(9.4, 5.2, 12.2, 5.2, 0.95)))
    add("nf-pl-readonly", "Powerline Read-Only Padlock", ["pl-readonly"], "Status, Security & Alerts", F_SETI, U_NERD,
        U(BOX(3.2, 7.2, 9.6, 7.0, 1.0, r=1.0), ARC(8.0, 7.2, 3.0, 180, 360, 1.05), SEG(8.0, 9.6, 8.0, 12.0, 1.05)))
    add("nf-pl-hostname", "Powerline Remote Hostname", ["pl-ssh-host"], "Debug, Hardware & Telemetry", F_SETI, U_NERD,
        U(BOX(1.8, 2.6, 8.6, 6.6, 0.95), SEG(6.1, 9.2, 6.1, 11.6, 0.95), SEG(3.8, 11.6, 8.4, 11.6, 0.95), RING(12.2, 11.2, 2.2, 0.95), SEG(10.0, 11.2, 14.4, 11.2, 0.8)))
    add("nf-shell-lambda", "Functional Shell Prompt (λ)", ["lambda-prompt"], "Debug, Hardware & Telemetry", F_SETI, U_NERD,
        U(L([(3.8, 2.2), (6.4, 2.2), (12.2, 13.8)], 1.15), SEG(8.2, 6.8, 3.6, 13.8, 1.15)))
    add("nf-shell-exit-ok", "Shell Exit Code 0 Badge", ["exit-zero"], "Debug, Hardware & Telemetry", F_SETI, U_NERD,
        U(BOX(1.6, 3.2, 12.8, 9.6, 1.0, r=1.4), L([(3.6, 8.2), (5.4, 10.2), (8.2, 6.2)], 1.0), BOX(9.8, 5.8, 2.8, 4.4, 0.9, r=1.2)))

    # =========================================================================
    # 9. MAPBOX MAKI (24 icons: Spatial Cartography, Transit & GIS Canvas POI)
    # =========================================================================
    F_MAKI = "Mapbox Maki (GIS)"
    add("landmark", "Map Landmark Obelisk", ["poi-landmark"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(LOOP([(8.0, 1.6), (9.8, 4.2), (10.4, 12.6), (5.6, 12.6), (6.2, 4.2)], 1.0), SEG(3.0, 14.0, 13.0, 14.0, 1.1)))
    add("mountain", "Terrain Elevation Peak", ["terrain-peak"], "3D, CAD & Spatial", F_MAKI, U_MAKI,
        U(LOOP([(1.6, 13.4), (6.8, 3.0), (10.2, 9.8), (11.8, 7.2), (14.6, 13.4)], 1.0), L([(5.0, 6.8), (6.8, 8.0), (8.4, 6.4)], 0.85)))
    add("volcano", "Active Volcano Plume", ["terrain-volcano"], "3D, CAD & Spatial", F_MAKI, U_MAKI,
        U(L([(1.8, 13.8), (6.0, 6.8), (10.0, 6.8), (14.2, 13.8), (1.8, 13.8)], 1.0), ARC(6.4, 3.6, 1.8, 140, 360, 0.9), ARC(9.6, 3.6, 1.8, 180, 400, 0.9)))
    add("ferry", "Maritime Ferry Vessel", ["poi-ferry"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(BOX(4.4, 3.2, 7.2, 4.4, 0.95), LOOP([(2.4, 7.6), (13.6, 7.6), (11.8, 11.6), (4.2, 11.6)], 1.0), L([(1.6, 13.6), (4.8, 12.6), (8.0, 13.8), (11.2, 12.6), (14.4, 13.6)], 0.9)))
    add("rail-metro", "Metro Transit Car", ["subway-train"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(BOX(3.4, 1.8, 9.2, 10.0, 1.0, r=1.8), SEG(3.4, 7.2, 12.6, 7.2, 0.9), DOT(5.6, 9.6, 0.75), DOT(10.4, 9.6, 0.75), SEG(5.0, 11.8, 3.4, 14.4, 1.0), SEG(11.0, 11.8, 12.6, 14.4, 1.0)))
    add("airport", "Aviation Aircraft Silhouette", ["poi-airplane"], "Navigation & Inspection", F_MAKI, U_MAKI,
        LOOP([(8.0, 1.6), (9.2, 6.0), (14.2, 8.6), (14.2, 10.2), (9.2, 8.8), (9.2, 12.4), (11.4, 13.8), (4.6, 13.8), (6.8, 12.4), (6.8, 8.8), (1.8, 10.2), (1.8, 8.6), (6.8, 6.0)], 0.9))
    add("heliport", "Helipad H Circle", ["helipad"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(RING(8.0, 8.0, 6.0, 1.0), MINI_FONT["H"](5.4, 4.8, 5.2, 6.4, 1.0)))
    add("charging-station", "EV Charging Station", ["ev-charger"], "Hardware, Cloud & Charts", F_MAKI, U_MAKI,
        U(BOX(2.4, 2.2, 7.6, 11.8, 1.0, r=0.8), L([(10.0, 5.6), (12.8, 5.6), (12.8, 11.2), (14.0, 11.2), (14.0, 4.0)], 0.95), L([(6.8, 5.2), (5.0, 8.2), (7.2, 8.2), (5.6, 11.2)], 0.9)))
    add("harbor", "Nautical Anchor Harbor", ["marine-anchor"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(RING(8.0, 3.6, 1.5, 0.95), SEG(8.0, 5.1, 8.0, 13.6, 1.0), SEG(5.2, 7.2, 10.8, 7.2, 0.95), ARC(8.0, 8.8, 4.8, 15, 165, 1.05)))
    add("lighthouse", "Coastal Lighthouse Beacon", ["beacon-tower"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(LOOP([(5.6, 6.0), (10.4, 6.0), (11.6, 14.0), (4.4, 14.0)], 1.0), BOX(6.2, 3.0, 3.6, 3.0, 0.95), SEG(2.0, 3.6, 4.8, 4.4, 0.95), SEG(14.0, 3.6, 11.2, 4.4, 0.95)))
    add("campsite", "Field Tent Campsite", ["poi-tent"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(LOOP([(8.0, 2.4), (14.2, 13.6), (1.8, 13.6)], 1.0), LOOP([(8.0, 8.2), (10.4, 13.6), (5.6, 13.6)], 0.9)))
    add("park", "Conifer Tree Parkland", ["forest-tree"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(LOOP([(8.0, 1.8), (12.6, 7.6), (9.8, 7.6), (13.4, 11.8), (2.6, 11.8), (6.2, 7.6), (3.4, 7.6)], 0.95), SEG(8.0, 11.8, 8.0, 14.4, 1.1)))
    add("hospital", "Medical Cross Shield", ["poi-hospital"], "Status, Security & Alerts", F_MAKI, U_MAKI,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=2.0), SEG(8.0, 4.6, 8.0, 11.4, 1.3), SEG(4.6, 8.0, 11.4, 8.0, 1.3)))
    add("bridge", "Suspension Bridge Span", ["civil-bridge"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(SEG(1.4, 10.6, 14.6, 10.6, 1.1), SEG(4.4, 3.2, 4.4, 13.6, 1.05), SEG(11.6, 3.2, 11.6, 13.6, 1.05), ARC(8.0, 3.2, 3.6, 0, 180, 0.95)))
    add("windmill", "Wind Turbine Generator", ["wind-turbine"], "Hardware, Cloud & Charts", F_MAKI, U_MAKI,
        U(SEG(8.0, 6.8, 8.0, 14.4, 1.05), SEG(5.0, 14.4, 11.0, 14.4, 1.0), SEG(8.0, 6.8, 8.0, 1.6, 1.05), SEG(8.0, 6.8, 12.8, 9.6, 1.05), SEG(8.0, 6.8, 3.2, 9.6, 1.05), DOT(8.0, 6.8, 1.1)))
    add("observation-tower", "Lattice Observation Tower", ["cell-tower"], "Hardware, Cloud & Charts", F_MAKI, U_MAKI,
        U(L([(4.2, 14.2), (7.0, 4.2), (9.0, 4.2), (11.8, 14.2)], 1.0), BOX(5.8, 2.0, 4.4, 2.4, 0.95), SEG(5.4, 9.4, 10.6, 9.4, 0.9)))
    add("aerialway", "Cable Gondola Aerialway", ["gondola"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(SEG(1.6, 4.2, 14.4, 1.8, 1.0), SEG(8.0, 3.0, 8.0, 6.2, 0.95), BOX(4.2, 6.2, 7.6, 6.8, 1.0, r=1.2), SEG(4.2, 9.6, 11.8, 9.6, 0.85)))
    add("parking", "Parking Zone Badge", ["poi-parking"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=2.0), MINI_FONT["P"](5.6, 4.4, 4.8, 7.2, 1.05)))
    add("recycling", "Tri-Arrow Recycling Loop", ["circular-economy"], "General UI & Actions", F_MAKI, U_MAKI,
        U(L([(5.6, 4.8), (8.0, 2.0), (10.4, 4.8)], 1.0), L([(12.2, 7.6), (13.8, 11.4), (9.6, 12.6)], 1.0), L([(6.4, 12.6), (2.2, 11.4), (3.8, 7.6)], 1.0)))
    add("monument", "Historic Arch Monument", ["triumphal-arch"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(L([(2.4, 13.8), (2.4, 3.2), (13.6, 3.2), (13.6, 13.8), (10.2, 13.8), (10.2, 8.8)], 1.0), ARC(8.0, 8.8, 2.2, 180, 360, 1.0), L([(5.8, 8.8), (5.8, 13.8), (2.4, 13.8)], 1.0), SEG(1.8, 5.4, 14.2, 5.4, 0.9)))
    add("castle", "Crenellated Keep Castle", ["fortress"], "Navigation & Inspection", F_MAKI, U_MAKI,
        U(L([(2.0, 13.8), (2.0, 4.2), (4.4, 4.2), (4.4, 6.4), (6.8, 6.4), (6.8, 4.2), (9.2, 4.2), (9.2, 6.4), (11.6, 6.4), (11.6, 4.2), (14.0, 4.2), (14.0, 13.8), (2.0, 13.8)], 0.95), ARC(8.0, 13.8, 2.0, 180, 360, 0.95)))
    add("fuel", "Fuel Dispenser Pump", ["gas-pump"], "Hardware, Cloud & Charts", F_MAKI, U_MAKI,
        U(BOX(2.6, 2.4, 7.4, 11.6, 1.0, r=0.8), BOX(4.2, 4.0, 4.2, 3.0, 0.85), L([(10.0, 5.2), (12.8, 6.8), (12.8, 12.2), (11.2, 12.2)], 0.95)))
    add("dam", "Hydroelectric Spillway Dam", ["hydro-dam"], "Hardware, Cloud & Charts", F_MAKI, U_MAKI,
        U(LOOP([(2.0, 3.0), (7.6, 3.0), (10.4, 13.6), (2.0, 13.6)], 1.0), L([(8.8, 6.6), (13.8, 6.6)], 0.95), L([(9.8, 10.2), (14.2, 10.2)], 0.95)))
    add("water", "Dual Ripple Water Surface", ["hydrology"], "Hardware, Cloud & Charts", F_MAKI, U_MAKI,
        U(L([(1.6, 6.2), (4.8, 4.6), (8.0, 6.2), (11.2, 4.6), (14.4, 6.2)], 1.05), L([(1.6, 10.6), (4.8, 9.0), (8.0, 10.6), (11.2, 9.0), (14.4, 10.6)], 1.05)))

    # =========================================================================
    # 10. TEENYICONS & MINGCUTE (26 icons: Micro 1px Dense UI & Modern Controls)
    # =========================================================================
    F_TEENY = "Teenyicons & MingCute"
    add("ab-testing", "A/B Split Experiment", ["split-experiment"], "Workbenches & Containers", F_TEENY, U_TEENY,
        U(MINI_FONT["A"](1.8, 4.2, 4.2, 7.6, 0.95), SEG(6.8, 13.4, 9.4, 2.6, 0.95), MINI_FONT["B"](10.4, 4.2, 4.0, 7.6, 0.95)))
    add("adjust-vertical", "Vertical Slider Ticks", ["teeny-sliders"], "General UI & Actions", F_TEENY, U_TEENY,
        U(SEG(4.6, 2.0, 4.6, 14.0, 0.95), SEG(11.4, 2.0, 11.4, 14.0, 0.95), RING(4.6, 6.0, 1.7, 0.95), RING(11.4, 10.0, 1.7, 0.95)))
    add("airpods", "Wireless Earbuds Pair", ["earbuds"], "Audio, Video & Telemetry", F_TEENY, U_MINGCUTE,
        U(RING(4.6, 5.2, 2.2, 0.95), SEG(3.4, 7.2, 3.4, 13.4, 1.15), RING(11.4, 5.2, 2.2, 0.95), SEG(12.6, 7.2, 12.6, 13.4, 1.15)))
    add("board-column", "Kanban Single Column Add", ["column-plus"], "Workbenches & Containers", F_TEENY, U_TEENY,
        U(BOX(2.2, 2.0, 6.8, 12.0, 1.0, r=0.8), SEG(4.0, 5.2, 7.2, 5.2, 0.9), SEG(4.0, 8.0, 7.2, 8.0, 0.9), SEG(12.2, 5.6, 12.2, 10.4, 1.0), SEG(9.8, 8.0, 14.6, 8.0, 1.0)))
    add("certificate", "Signed TLS Certificate", ["ssl-cert"], "Status, Security & Alerts", F_TEENY, U_TEENY,
        U(L([(13.8, 7.6), (13.8, 2.4), (1.8, 2.4), (1.8, 12.4), (7.6, 12.4)], 1.0), SEG(4.2, 5.6, 10.4, 5.6, 0.9), RING(11.2, 10.2, 2.0, 0.95), SEG(10.4, 12.0, 9.8, 14.4, 0.9), SEG(12.0, 12.0, 12.6, 14.4, 0.9)))
    add("chart-funnel", "Conversion Funnel Stages", ["funnel-stages"], "Hardware, Cloud & Charts", F_TEENY, U_MINGCUTE,
        U(BOX(1.6, 2.4, 12.8, 2.4, 0.95), BOX(3.4, 6.6, 9.2, 2.4, 0.95), BOX(5.4, 10.8, 5.2, 2.4, 0.95)))
    add("chat-bubble-dots", "Typing Indicator Bubble", ["typing-dots"], "General UI & Actions", F_TEENY, U_MINGCUTE,
        U(ARC(8.0, 7.6, 5.8, -145, 130, 1.0), L([(4.2, 12.0), (2.2, 14.0), (3.0, 10.6)], 0.95), DOT(5.4, 7.6, 0.8), DOT(8.0, 7.6, 0.8), DOT(10.6, 7.6, 0.8)))
    add("command-palette", "QuickPick Command Palette", ["quick-open"], "Workbenches & Containers", F_TEENY, U_TEENY,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.0, r=1.4), BOX(3.2, 3.8, 9.6, 2.6, 0.9), SEG(3.6, 8.8, 11.6, 8.8, 0.9), SEG(3.6, 11.2, 9.4, 11.2, 0.9)))
    add("coupon", "Perforated Ticket / Voucher", ["ticket-stub"], "General UI & Actions", F_TEENY, U_MINGCUTE,
        U(L([(1.8, 6.2), (1.8, 3.6), (14.2, 3.6), (14.2, 6.2)], 1.0), L([(1.8, 9.8), (1.8, 12.4), (14.2, 12.4), (14.2, 9.8)], 1.0), ARC(1.8, 8.0, 1.8, -90, 90, 0.95), ARC(14.2, 8.0, 1.8, 90, 270, 0.95), SEG(6.2, 5.4, 6.2, 10.6, 0.85)))
    add("cursor-text", "I-Beam Text Caret", ["ibeam-cursor"], "Rich-Text & Tables", F_TEENY, U_TEENY,
        U(SEG(8.0, 2.2, 8.0, 13.8, 1.05), ARC(6.2, 2.2, 1.8, 270, 360, 0.95), ARC(9.8, 2.2, 1.8, 180, 270, 0.95), ARC(6.2, 13.8, 1.8, 0, 90, 0.95), ARC(9.8, 13.8, 1.8, 90, 180, 0.95), SEG(6.2, 8.0, 9.8, 8.0, 0.9)))
    add("desk-lamp", "Studio Architect Lamp", ["focus-lamp"], "General UI & Actions", F_TEENY, U_MINGCUTE,
        U(LOOP([(8.4, 2.2), (13.4, 5.4), (10.4, 8.0), (6.6, 4.8)], 0.95), L([(7.6, 5.8), (4.0, 9.4), (7.6, 13.8)], 1.0), SEG(4.2, 13.8, 11.8, 13.8, 1.1)))
    add("divider-line", "Section Break Divider", ["page-break"], "Rich-Text & Tables", F_TEENY, U_TEENY,
        U(SEG(1.6, 8.0, 14.4, 8.0, 1.05), L([(5.6, 4.8), (8.0, 2.4), (10.4, 4.8)], 0.9), L([(5.6, 11.2), (8.0, 13.6), (10.4, 11.2)], 0.9)))
    add("double-check", "Read Receipt Double-Tick", ["checks-double"], "Status, Security & Alerts", F_TEENY, U_MINGCUTE,
        U(L([(1.4, 8.4), (4.4, 11.6), (10.2, 4.6)], 1.0), L([(5.8, 8.4), (8.8, 11.6), (14.6, 4.6)], 1.0)))
    add("drawer", "Bottom Sheet / Inbox Drawer", ["tray-drawer"], "Workbenches & Containers", F_TEENY, U_TEENY,
        U(BOX(2.0, 2.2, 12.0, 11.6, 1.0, r=1.0), L([(2.0, 9.2), (5.6, 9.2), (6.6, 11.0), (9.4, 11.0), (10.4, 9.2), (14.0, 9.2)], 0.95)))
    add("dropdown-menu", "Select Combobox Menu", ["combobox"], "Workbenches & Containers", F_TEENY, U_TEENY,
        U(BOX(1.6, 2.0, 12.8, 4.2, 1.0, r=0.8), L([(10.6, 3.6), (11.8, 4.8), (13.0, 3.6)], 0.85), BOX(1.6, 7.6, 12.8, 6.4, 0.95, r=0.8), SEG(3.6, 10.0, 10.2, 10.0, 0.85), SEG(3.6, 12.0, 8.4, 12.0, 0.85)))
    add("grid-masonry", "Asymmetric Masonry Grid", ["bento-grid"], "Workbenches & Containers", F_TEENY, U_MINGCUTE,
        U(BOX(1.8, 2.0, 5.4, 7.2, 1.0, r=0.8), BOX(8.8, 2.0, 5.4, 4.2, 1.0, r=0.8), BOX(1.8, 10.6, 5.4, 3.4, 1.0, r=0.8), BOX(8.8, 7.6, 5.4, 6.4, 1.0, r=0.8)))
    add("kanban-card", "Task Card With Assignee", ["issue-card"], "Workbenches & Containers", F_TEENY, U_TEENY,
        U(BOX(1.8, 2.8, 12.4, 10.4, 1.0, r=1.2), SEG(4.0, 5.8, 11.8, 5.8, 1.0), SEG(4.0, 8.4, 8.6, 8.4, 0.9), RING(11.4, 10.4, 1.3, 0.85)))
    add("keyboard-shortcut", "Keycap Shortcut Chord", ["keybinding"], "General UI & Actions", F_TEENY, U_MINGCUTE,
        U(BOX(1.6, 4.4, 5.2, 7.2, 1.0, r=1.2), SEG(7.6, 8.0, 8.8, 8.0, 0.95), BOX(9.4, 4.4, 5.0, 7.2, 1.0, r=1.2), DOT(4.2, 8.0, 0.8), SEG(11.9, 6.4, 11.9, 9.6, 0.95)))
    add("miniplayer", "Docked Corner Miniplayer", ["pip-corner"], "Workbenches & Containers", F_TEENY, U_MINGCUTE,
        U(BOX(1.6, 2.4, 12.8, 11.2, 1.0, r=1.2), FILL_BOX(7.8, 7.6, 5.2, 4.6, r=0.6)))
    add("notification-badge", "App Icon Unread Counter", ["app-badge"], "Status, Security & Alerts", F_TEENY, U_MINGCUTE,
        U(L([(10.0, 3.2), (2.4, 3.2), (2.4, 13.6), (12.8, 13.6), (12.8, 6.2)], 1.0), RING(12.2, 3.8, 2.1, 1.0), DOT(12.2, 3.8, 0.7)))
    add("split-cells", "Unmerge / Split Table Cells", ["table-split"], "Rich-Text & Tables", F_TEENY, U_MINGCUTE,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0), SEG(8.0, 2.2, 8.0, 13.8, 0.9), L([(5.8, 6.2), (3.8, 8.0), (5.8, 9.8)], 0.95), L([(10.2, 6.2), (12.2, 8.0), (10.2, 9.8)], 0.95)))
    add("sticker", "Peeling Corner Note Sticker", ["sticky-note"], "Vector & Design Canvas", F_TEENY, U_MINGCUTE,
        U(LOOP([(2.2, 2.2), (13.8, 2.2), (13.8, 9.6), (9.6, 13.8), (2.2, 13.8)], 1.0, "round"), L([(9.4, 13.8), (9.4, 9.4), (13.8, 9.4)], 0.95)))
    add("timeline-vertical", "Vertical Commit / Event Feed", ["activity-stream"], "Diagramming & State Graphs", F_TEENY, U_TEENY,
        U(SEG(4.0, 1.8, 4.0, 14.2, 0.95), DOT(4.0, 4.0, 1.2), DOT(4.0, 8.2, 1.2), DOT(4.0, 12.4, 1.2), SEG(7.2, 4.0, 13.8, 4.0, 1.0), SEG(7.2, 8.2, 12.2, 8.2, 1.0), SEG(7.2, 12.4, 13.4, 12.4, 1.0)))
    add("gauge-high", "High-Throughput Redline Gauge", ["perf-meter"], "Debug, Hardware & Telemetry", F_TEENY, U_MINGCUTE,
        U(ARC(8.0, 10.8, 6.0, 165, 375, 1.05), SEG(8.0, 10.8, 12.6, 7.6, 1.15), DOT(8.0, 10.8, 1.2), DOT(4.4, 8.0, 0.65), DOT(8.0, 6.4, 0.65)))
    add("align-text-both", "Newspaper Column Hyphenation", ["text-columns"], "Rich-Text & Tables", F_TEENY, U_MINGCUTE,
        U(SEG(1.8, 3.6, 7.0, 3.6, 1.0), SEG(1.8, 6.8, 7.0, 6.8, 1.0), SEG(1.8, 10.0, 7.0, 10.0, 1.0), SEG(9.0, 3.6, 14.2, 3.6, 1.0), SEG(9.0, 6.8, 14.2, 6.8, 1.0), SEG(9.0, 10.0, 14.2, 10.0, 1.0), SEG(1.8, 13.0, 14.2, 13.0, 1.0)))
    add("bezier", "Cubic Spline Control Polygon", ["teeny-bezier"], "Vector & Design Canvas", F_TEENY, U_TEENY,
        U(ARC(8.0, 12.0, 5.4, 195, 345, 1.05), BOX(2.0, 9.2, 2.4, 2.4, 0.9), BOX(11.6, 9.2, 2.4, 2.4, 0.9), BOX(6.8, 2.4, 2.4, 2.4, 0.9), SEG(3.2, 9.2, 6.8, 3.6, 0.8), SEG(12.8, 9.2, 9.2, 3.6, 0.8)))

    return items
