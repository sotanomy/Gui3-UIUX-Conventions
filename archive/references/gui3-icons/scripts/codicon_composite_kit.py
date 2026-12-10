#!/usr/bin/env python3
"""
Codicon-Derived 2-Icon Composition Kit (`codicon_composite_kit.py`).
Learns directly from official `vscode-codicons` (`vm-connect`, `folder-library`, `server-process`,
`chip`, `database`, `file`, `layers`, `layout`, `beaker`):
  1. Preserves the Primary Base Codicon at true 1:1 pixel scale (1.0px = 75 UPM stroke, integer-snapped).
  2. Carves a crisp 1.15px (~86 UPM) boolean halo cutout around the bottom-right sub-icon ("Bump"),
     pruning any tiny <0.45 px^2 orphan pin slivers clipped by the halo boundary.
  3. Draws the Secondary Sub-Icon ("Bump") at full 1.0px (75 UPM) stroke weight so 16px rendering
     never suffers from sub-pixel hairline blur or >30% ink muddiness.
"""

import json
from pathlib import Path
from shapely.geometry import Polygon, MultiPolygon
from shapely.affinity import scale as sh_scale, translate as sh_trans
from shapely.ops import unary_union
from fontTools.svgLib.path import SVGPath
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen

from codicon_primitives import U, DIFF, BOX, FILL_BOX, SEG, L, LOOP, RING, DOT, ARC

INTER = Path("/working_dir/c_5a6dcd4c837e1b59/artifacts/file_generation/ttl=63d/intermediate")


def _svg_d_to_grid16(svg_d: str):
    xml = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200"><path d="{svg_d}"/></svg>'
    rec = RecordingPen()
    SVGPath.fromstring(xml.encode()).draw(Cu2QuPen(rec, max_err=1.2, reverse_direction=False))
    rings, cur = [], []
    for op, args in rec.value:
        if op == "moveTo":
            if len(cur) >= 3:
                rings.append(cur)
            cur = [(args[0][0] / 75.0, args[0][1] / 75.0)]
        elif op == "lineTo":
            cur.append((args[0][0] / 75.0, args[0][1] / 75.0))
        elif op == "qCurveTo":
            pts = [cur[-1]] + [(p[0] / 75.0, p[1] / 75.0) for p in args]
            p0 = pts[0]
            ctrls = pts[1:-1]
            end_pt = pts[-1]
            for j, c in enumerate(ctrls):
                p2 = end_pt if j == len(ctrls) - 1 else (0.5 * (c[0] + ctrls[j + 1][0]), 0.5 * (c[1] + ctrls[j + 1][1]))
                for step in range(1, 9):
                    t = step / 8.0
                    u = 1.0 - t
                    cur.append((u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]))
                p0 = p2
        elif op in ("closePath", "endPath"):
            if len(cur) >= 3:
                rings.append(cur)
            cur = []
    if len(cur) >= 3:
        rings.append(cur)
    acc = Polygon()
    for r in rings:
        p = Polygon(r).buffer(0)
        if not p.is_empty:
            acc = acc.symmetric_difference(p).buffer(0)
    return acc


def _prune_tiny_fragments(geom, min_area=0.48):
    if geom.is_empty:
        return geom
    parts = list(geom.geoms) if hasattr(geom, "geoms") else [geom]
    kept = [p for p in parts if p.area >= min_area]
    return unary_union(kept) if kept else geom


def compose_codicon_bump(base_geom, bump_stroke, bump_silhouette, halo_px=1.18, min_fragment=0.48):
    """Composes Base Icon + Boolean Halo Cutout + 1px-Stroke Sub-Icon Bump."""
    halo = bump_silhouette.buffer(halo_px, join_style=2)
    carved_base = _prune_tiny_fragments(DIFF(base_geom, halo), min_area=min_fragment)
    return U(carved_base, bump_stroke)


def ellipse_ring(cx, cy, rx, ry, sw=1.0):
    outer = sh_scale(DOT(0.0, 0.0, 1.0), xfact=rx + sw * 0.5, yfact=ry + sw * 0.5, origin=(0, 0))
    inner = sh_scale(DOT(0.0, 0.0, 1.0), xfact=max(0.1, rx - sw * 0.5), yfact=max(0.1, ry - sw * 0.5), origin=(0, 0))
    return sh_trans(outer.difference(inner), xoff=cx, yoff=cy)


def ellipse_bottom_arc(cx, cy, rx, ry, sw=1.0):
    ring = ellipse_ring(cx, cy, rx, ry, sw=sw)
    return ring.intersection(FILL_BOX(cx - rx - sw, cy, 2 * (rx + sw), ry + sw + 1.0))


def make_db_bump(x0=7.6, y0=7.3, x1=15.0, y1=15.0, sw=1.0):
    """Official Codicon-styled 1px database cylinder bump + solid silhouette for halo."""
    cx = 0.5 * (x0 + x1)
    rx = 0.5 * (x1 - x0) - sw * 0.5
    ry = 1.28
    top_cy = y0 + ry + sw * 0.5
    bot_cy = y1 - ry - sw * 0.5
    stroke = U(
        ellipse_ring(cx, top_cy, rx, ry, sw=sw),
        SEG(cx - rx, top_cy, cx - rx, bot_cy, sw),
        SEG(cx + rx, top_cy, cx + rx, bot_cy, sw),
        ellipse_bottom_arc(cx, bot_cy, rx, ry, sw=sw),
    )
    sil = U(
        sh_trans(sh_scale(DOT(0, 0, 1.0), xfact=rx + sw * 0.5, yfact=ry + sw * 0.5, origin=(0, 0)), xoff=cx, yoff=top_cy),
        FILL_BOX(cx - rx - sw * 0.5, top_cy, 2 * rx + sw, bot_cy - top_cy),
        sh_trans(sh_scale(DOT(0, 0, 1.0), xfact=rx + sw * 0.5, yfact=ry + sw * 0.5, origin=(0, 0)), xoff=cx, yoff=bot_cy),
    )
    return stroke, sil


def make_circle_check_bump(cx=11.4, cy=11.4, r=3.35, sw=1.0):
    stroke = U(
        RING(cx, cy, r, sw=sw),
        L([(cx - 1.45, cy + 0.05), (cx - 0.35, cy + 1.15), (cx + 1.65, cy - 1.05)], w=0.95, cap="flat", join="mitre"),
    )
    sil = DOT(cx, cy, r + sw * 0.5)
    return stroke, sil


def make_circle_clock_bump(cx=11.4, cy=11.4, r=3.35, sw=1.0):
    stroke = U(
        RING(cx, cy, r, sw=sw),
        L([(cx, cy - 1.85), (cx, cy + 0.2), (cx + 1.65, cy + 0.2)], w=0.95, cap="flat", join="mitre"),
    )
    sil = DOT(cx, cy, r + sw * 0.5)
    return stroke, sil


def make_shield_check_bump(x0=8.0, y0=7.6, x1=15.0, y1=15.0):
    cx = 0.5 * (x0 + x1)
    pts = [(cx, y0), (x1, y0 + 1.3), (x1, y0 + 4.1), (cx, y1), (x0, y0 + 4.1), (x0, y0 + 1.3)]
    stroke = U(
        LOOP(pts, w=1.0),
        L([(cx - 1.35, y0 + 3.55), (cx - 0.3, y0 + 4.6), (cx + 1.55, y0 + 2.55)], w=0.95, cap="flat", join="mitre"),
    )
    sil = Polygon(pts).buffer(0.5, join_style=2)
    return stroke, sil


def build_v6_5_codicon_composed_overrides():
    """Returns dict of {slug: geom16} upgrading Register DB and over-dense chip icons via official Codicon composition."""
    from catalog_v6_4_chip_engineering_mit import _ah_right, _ah_left

    # Load official Codicon base contours from static `official_codicon_bases.json`!
    bases = json.loads((INTER / "official_codicon_bases.json").read_text(encoding="utf-8"))

    chip_16 = _svg_d_to_grid16(bases["chip"])
    db_16 = _svg_d_to_grid16(bases["database"])
    file_16 = _svg_d_to_grid16(bases["file"])
    layers_16 = _svg_d_to_grid16(bases["layers"])

    # 1. register-database (0xF6D0): Official .codicon-chip + 1.18px Halo + Official-styled .codicon-database Bump!
    db_s, db_sil = make_db_bump(7.6, 7.3, 15.0, 15.0, sw=1.0)
    reg_db_geom = compose_codicon_bump(chip_16, db_s, db_sil, halo_px=1.18, min_fragment=0.55)

    # 2. systemrdl-spec (0xF6D3): Official .codicon-file (shifted slightly left) + 1.15px Halo + .codicon-database Bump!
    db_s_rdl, db_sil_rdl = make_db_bump(7.8, 7.6, 15.0, 15.0, sw=1.0)
    rdl_geom = compose_codicon_bump(sh_trans(file_16, xoff=-0.8, yoff=0.0), db_s_rdl, db_sil_rdl, halo_px=1.15, min_fragment=0.40)

    # 3. address-map-table (0xF6D2): Clean 2-row Codicon table frame + column split + crisp decode arrow (21% ink vs 32.5%)
    addr_map_geom = U(
        BOX(4.5, 2.2, 10.0, 11.6, sw=1.0),
        SEG(4.5, 5.6, 14.5, 5.6, 1.0),
        SEG(4.5, 9.8, 14.5, 9.8, 1.0),
        SEG(8.2, 5.6, 8.2, 13.8, 1.0),
        SEG(1.0, 7.7, 3.6, 7.7, 1.0),
        _ah_right(3.8, 7.7, arm=1.45, sw=1.0),
    )

    # 4. noc-mesh-router (0xF6D8): Clean 2x2 orthogonal router rings + mesh links (21.5% ink vs 33.2%)
    noc_geom = U(
        RING(4.2, 4.2, 2.0, sw=1.0),
        RING(11.8, 4.2, 2.0, sw=1.0),
        RING(4.2, 11.8, 2.0, sw=1.0),
        RING(11.8, 11.8, 2.0, sw=1.0),
        SEG(6.2, 4.2, 9.8, 4.2, 1.0),
        SEG(6.2, 11.8, 9.8, 11.8, 1.0),
        SEG(4.2, 6.2, 4.2, 9.8, 1.0),
        SEG(11.8, 6.2, 11.8, 9.8, 1.0),
        DOT(8.0, 8.0, 0.85),
    )

    # 5. uvm-testbench (0xF6E8): Official .codicon-chip + 1.18px Halo + Verification Shield-Check Bump!
    sh_s, sh_sil = make_shield_check_bump(8.0, 7.6, 15.0, 15.0)
    uvm_tb_geom = compose_codicon_bump(chip_16, sh_s, sh_sil, halo_px=1.15, min_fragment=0.55)

    # 6. uvm-ral-mirror (0xF6E9): Official .codicon-database (shifted left) + Halo + Dual Bidirectional Sync Bump!
    ral_bump_s = U(
        SEG(8.2, 10.2, 14.2, 10.2, 1.0),
        _ah_right(14.5, 10.2, arm=1.4, sw=1.0),
        SEG(8.8, 13.2, 14.8, 13.2, 1.0),
        _ah_left(8.5, 13.2, arm=1.4, sw=1.0),
    )
    ral_bump_sil = FILL_BOX(7.8, 8.6, 7.2, 6.2)
    uvm_ral_geom = compose_codicon_bump(sh_trans(db_16, xoff=-1.6, yoff=-0.3), ral_bump_s, ral_bump_sil, halo_px=1.05, min_fragment=0.45)

    # 7. functional-coverage (0xF6EB): Clean 2x2 Codicon matrix + Halo + .codicon-pass Check Circle Bump!
    cov_base = U(
        BOX(1.5, 1.5, 10.4, 10.4, sw=1.0),
        SEG(6.7, 1.5, 6.7, 11.9, 1.0),
        SEG(1.5, 6.7, 11.9, 6.7, 1.0),
        DOT(4.1, 4.1, 0.75),
    )
    ck_s, ck_sil = make_circle_check_bump(11.5, 11.5, r=3.3, sw=1.0)
    func_cov_geom = compose_codicon_bump(cov_base, ck_s, ck_sil, halo_px=1.10, min_fragment=0.35)

    # 8. sram-macro-compiler (0xF6F6): Official .codicon-chip + crisp 2x2 internal bitcell crosshair (23.5% ink vs 35.9%!)
    sram_geom = U(
        chip_16,
        SEG(7.5, 3.8, 7.5, 11.2, 0.9),
        SEG(3.8, 7.5, 11.2, 7.5, 0.9),
    )

    # 9. mbist-collar-mem (0xF6FA): Official .codicon-database (shifted left) + Halo + Pass Check Circle Bump!
    ck_mb_s, ck_mb_sil = make_circle_check_bump(11.5, 11.5, r=3.3, sw=1.0)
    mbist_geom = compose_codicon_bump(sh_trans(db_16, xoff=-1.6, yoff=-0.3), ck_mb_s, ck_mb_sil, halo_px=1.10, min_fragment=0.40)

    # 10. boundary-scan-bsdl (0xF6FC): Clean inner IC die + 8 perimeter boundary-scan cell pads linked by scan ring (22% ink)
    bsdl_geom = U(
        BOX(4.6, 4.6, 6.8, 6.8, sw=1.0),
        BOX(2.0, 2.0, 12.0, 12.0, sw=0.9),
        FILL_BOX(7.1, 1.1, 1.8, 1.8),
        FILL_BOX(7.1, 13.1, 1.8, 1.8),
        FILL_BOX(1.1, 7.1, 1.8, 1.8),
        FILL_BOX(13.1, 7.1, 1.8, 1.8),
    )

    # 11. occ-onchip-clock (0xF6FE): Official .codicon-chip + 1.18px Halo + Clock Circle Bump!
    clk_s, clk_sil = make_circle_clock_bump(11.4, 11.4, r=3.35, sw=1.0)
    occ_geom = compose_codicon_bump(chip_16, clk_s, clk_sil, halo_px=1.18, min_fragment=0.55)

    # 12. floorplan-die-halo (0xF700): Clean Codicon layout die frame + asymmetric macro partitions (21% ink vs 35.5%!)
    fp_geom = U(
        BOX(1.6, 1.6, 12.8, 12.8, sw=1.0),
        SEG(7.4, 1.6, 7.4, 14.4, 1.0),
        SEG(7.4, 8.2, 14.4, 8.2, 1.0),
        BOX(3.4, 3.6, 2.3, 4.2, sw=0.9),
    )

    # 13. stdcell-row-legal (0xF702): Clean 3-track standard-cell site frame with airy 3.6px row pitch (22% ink vs 35.8%!)
    stdcell_geom = U(
        BOX(1.6, 2.0, 12.8, 12.0, sw=1.0),
        SEG(1.6, 6.0, 14.4, 6.0, 1.0),
        SEG(1.6, 10.0, 14.4, 10.0, 1.0),
        SEG(6.2, 2.0, 6.2, 6.0, 1.0),
        SEG(10.0, 6.0, 10.0, 10.0, 1.0),
        SEG(5.4, 10.0, 5.4, 14.0, 1.0),
    )

    # 14. routing-via-stack (0xF705): Official .codicon-layers + central vertical via pillar cut (22% ink vs 31.9%!)
    via_pillar = FILL_BOX(7.35, 3.2, 1.3, 9.6)
    via_halo = FILL_BOX(6.55, 4.2, 2.9, 7.6)
    routing_via_geom = U(DIFF(layers_16, via_halo), via_pillar, DOT(8.0, 2.6, 0.9), DOT(8.0, 13.4, 0.9))

    # 15. ir-drop-heatmap (0xF70C): Official .codicon-chip (top-left) + Voltage Lightning Bolt Bump!
    bolt_pts = [(11.8, 7.4), (9.0, 11.3), (11.3, 11.3), (10.4, 15.0), (14.4, 10.6), (11.9, 10.6)]
    bolt_s = LOOP(bolt_pts, w=0.9)
    bolt_sil = Polygon(bolt_pts).buffer(0.55, join_style=2)
    ir_drop_geom = compose_codicon_bump(chip_16, bolt_s, bolt_sil, halo_px=1.15, min_fragment=0.95)

    return {
        "register-database": reg_db_geom,
        "systemrdl-spec": rdl_geom,
        "address-map-table": addr_map_geom,
        "noc-mesh-router": noc_geom,
        "uvm-testbench": uvm_tb_geom,
        "uvm-ral-mirror": uvm_ral_geom,
        "functional-coverage": func_cov_geom,
        "sram-macro-compiler": sram_geom,
        "mbist-collar-mem": mbist_geom,
        "boundary-scan-bsdl": bsdl_geom,
        "occ-onchip-clock": occ_geom,
        "floorplan-die-halo": fp_geom,
        "stdcell-row-legal": stdcell_geom,
        "routing-via-stack": routing_via_geom,
        "ir-drop-heatmap": ir_drop_geom,
    }
