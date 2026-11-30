#!/usr/bin/env python3
"""
16x16 VS Code Codicon Geometric Primitives & Shapely Harmonizer (UPM=1200, 1px = 75 UPM).
All coordinates on the authoring grid live in [0..16] x [0..16] (Y-down, just like SVG 16x16),
with active icon bounds in [1.0..15.0] x [1.0..15.0] and canonical stroke width = 1.0px (75 UPM).
"""
import math
import re
from pathlib import Path
from shapely.geometry import Point, LineString, Polygon, MultiPolygon
from shapely.affinity import scale as sh_scale, translate as sh_trans, rotate as sh_rot
from shapely.ops import unary_union
from fontTools.ttLib.tables._g_l_y_f import Glyph
from fontTools.svgLib.path import SVGPath
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen

UPM = 1200
PX = 75.0  # 16 * 75 = 1200 UPM


def L(pts, w=1.0, cap="flat", join="mitre"):
    """1px crisp Codicon stroke along polyline points on [0..16] grid."""
    if len(pts) < 2:
        return Polygon()
    ls = LineString(pts)
    if ls.length < 1e-6:
        return Point(pts[0]).buffer(w * 0.5, quad_segs=10)
    return ls.buffer(w * 0.5, cap_style=cap, join_style=join, mitre_limit=2.6, quad_segs=10)


def SEG(x1, y1, x2, y2, w=1.0, cap="flat"):
    return L([(x1, y1), (x2, y2)], w=w, cap=cap)


def LOOP(pts, w=1.0, join="mitre"):
    """Closed wireframe polygon border of width w=1.0px."""
    p = Polygon(pts).buffer(0)
    if p.is_empty:
        return Polygon()
    outer = p.buffer(w * 0.5, join_style=join, mitre_limit=2.6)
    inner = p.buffer(-w * 0.5, join_style=join, mitre_limit=2.6)
    return outer.difference(inner)


def BOX(x, y, w, h, sw=1.0, r=0.0):
    """Crisp Codicon wireframe rectangle with outer bounds [x, y, x+w, y+h]."""
    if r <= 0.01:
        outer = Polygon([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])
        if w <= 2 * sw or h <= 2 * sw:
            return outer
        inner = Polygon([(x + sw, y + sw), (x + w - sw, y + sw), (x + w - sw, y + h - sw), (x + sw, y + h - sw)])
        return outer.difference(inner)
    rr = min(r, w * 0.48, h * 0.48)
    core = Polygon([(x + rr, y + rr), (x + w - rr, y + rr), (x + w - rr, y + h - rr), (x + rr, y + h - rr)])
    outer = core.buffer(rr, quad_segs=10)
    inner = outer.buffer(-sw, quad_segs=10)
    return outer.difference(inner)


def FILL_BOX(x, y, w, h, r=0.0):
    if r <= 0.01:
        return Polygon([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])
    rr = min(r, w * 0.48, h * 0.48)
    core = Polygon([(x + rr, y + rr), (x + w - rr, y + rr), (x + w - rr, y + h - rr), (x + rr, y + h - rr)])
    return core.buffer(rr, quad_segs=10)


def RING(cx, cy, r, sw=1.0):
    """Circle wireframe centered at (cx, cy) with centerline radius r and stroke sw."""
    outer = Point(cx, cy).buffer(r + sw * 0.5, quad_segs=10)
    rin = r - sw * 0.5
    if rin <= 0.05:
        return outer
    inner = Point(cx, cy).buffer(rin, quad_segs=10)
    return outer.difference(inner)


def DOT(cx, cy, r=0.85):
    return Point(cx, cy).buffer(r, quad_segs=12)


def ARC(cx, cy, r, a0_deg, a1_deg, sw=1.0, steps=14, cap="flat"):
    a0, a1 = math.radians(a0_deg), math.radians(a1_deg)
    pts = [(cx + r * math.cos(a0 + (a1 - a0) * i / steps), cy + r * math.sin(a0 + (a1 - a0) * i / steps)) for i in range(steps + 1)]
    return L(pts, w=sw, cap=cap, join="round")


def POLY_FILL(pts):
    return Polygon(pts).buffer(0)


def U(*geoms):
    valid = [g for g in geoms if g is not None and not g.is_empty]
    if not valid:
        return Polygon()
    return unary_union(valid).buffer(0)


def DIFF(a, *cuts):
    res = a
    for c in cuts:
        if c is not None and not c.is_empty:
            res = res.difference(c)
    return res.buffer(0)


# Mini crisp 1px vector strokes for letters/digits inside 16x16 Codicon badges
MINI_FONT = {
    "A": lambda x, y, w, h, sw=0.9: U(L([(x, y + h), (x + w * 0.5, y), (x + w, y + h)], sw, "flat", "mitre"), SEG(x + w * 0.18, y + h * 0.65, x + w * 0.82, y + h * 0.65, sw)),
    "B": lambda x, y, w, h, sw=0.9: U(SEG(x, y, x, y + h, sw, "square"), L([(x, y), (x + w * 0.72, y), (x + w, y + h * 0.24), (x + w * 0.72, y + h * 0.48), (x, y + h * 0.48)], sw), L([(x, y + h * 0.48), (x + w * 0.78, y + h * 0.48), (x + w, y + h * 0.75), (x + w * 0.78, y + h), (x, y + h)], sw)),
    "C": lambda x, y, w, h, sw=0.9: L([(x + w, y + h * 0.22), (x + w * 0.72, y), (x + w * 0.28, y), (x, y + h * 0.28), (x, y + h * 0.72), (x + w * 0.28, y + h), (x + w * 0.72, y + h), (x + w, y + h * 0.78)], sw),
    "H": lambda x, y, w, h, sw=0.95: U(SEG(x, y, x, y + h, sw), SEG(x + w, y, x + w, y + h, sw), SEG(x, y + h * 0.5, x + w, y + h * 0.5, sw)),
    "P": lambda x, y, w, h, sw=0.9: U(SEG(x, y, x, y + h, sw, "square"), L([(x, y), (x + w * 0.72, y), (x + w, y + h * 0.26), (x + w * 0.72, y + h * 0.52), (x, y + h * 0.52)], sw)),
    "i": lambda x, y, w, h, sw=0.9: U(DOT(x + w * 0.5, y + h * 0.1, sw * 0.62), SEG(x + w * 0.5, y + h * 0.36, x + w * 0.5, y + h, sw)),
    "s": lambda x, y, w, h, sw=0.88: L([(x + w, y + h * 0.42), (x + w * 0.25, y + h * 0.42), (x, y + h * 0.56), (x + w * 0.25, y + h * 0.68), (x + w * 0.78, y + h * 0.68), (x + w, y + h * 0.84), (x + w * 0.75, y + h), (x, y + h)], sw),
    "r": lambda x, y, w, h, sw=0.9: U(SEG(x + w * 0.15, y + h * 0.36, x + w * 0.15, y + h, sw), L([(x + w * 0.15, y + h * 0.58), (x + w * 0.52, y + h * 0.38), (x + w, y + h * 0.42)], sw)),
    "e": lambda x, y, w, h, sw=0.86: U(L([(x, y + h * 0.68), (x + w, y + h * 0.68), (x + w, y + h * 0.48), (x + w * 0.7, y + h * 0.36), (x + w * 0.25, y + h * 0.36), (x, y + h * 0.52), (x, y + h * 0.85), (x + w * 0.28, y + h), (x + w * 0.92, y + h)], sw)),
    "1": lambda x, y, w, h, sw=0.92: U(L([(x + w * 0.15, y + h * 0.25), (x + w * 0.55, y), (x + w * 0.55, y + h)], sw), SEG(x + w * 0.15, y + h, x + w * 0.92, y + h, sw)),
    "2": lambda x, y, w, h, sw=0.92: L([(x, y + h * 0.24), (x + w * 0.3, y), (x + w * 0.75, y), (x + w, y + h * 0.24), (x + w, y + h * 0.46), (x, y + h), (x + w, y + h)], sw),
    "3": lambda x, y, w, h, sw=0.92: U(L([(x, y + h * 0.18), (x + w * 0.3, y), (x + w * 0.75, y), (x + w, y + h * 0.24), (x + w * 0.65, y + h * 0.48), (x + w * 0.35, y + h * 0.48)], sw), L([(x + w * 0.65, y + h * 0.48), (x + w, y + h * 0.74), (x + w * 0.75, y + h), (x + w * 0.28, y + h), (x, y + h * 0.82)], sw)),
}


def grid16_to_upm(geom_16):
    """Scale [0..16] Y-down geometry into [0..1200] TrueType Y-up coordinates."""
    if geom_16 is None or geom_16.is_empty:
        return Polygon()
    g = sh_scale(geom_16, xfact=PX, yfact=-PX, origin=(0, 0))
    g = sh_trans(g, xoff=0.0, yoff=float(UPM))
    return g.simplify(1.2, preserve_topology=True).buffer(0)


def shapely_upm_to_ttglyph(geom_upm) -> Glyph:
    """Convert a Y-up [0..1200] Shapely Polygon/MultiPolygon into a clean TrueType Glyph."""
    ttpen = TTGlyphPen(None)
    if geom_upm is None or geom_upm.is_empty:
        return ttpen.glyph()

    polys = (
        list(geom_upm.geoms)
        if isinstance(geom_upm, MultiPolygon)
        else ([geom_upm] if isinstance(geom_upm, Polygon) else [g for g in geom_upm.geoms if isinstance(g, Polygon)])
    )

    def signed_ring_area(coords):
        pts = list(coords)[:-1]
        n = len(pts)
        if n < 3:
            return 0.0
        return 0.5 * sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))

    def emit_ring(coords, clockwise: bool):
        pts = [(int(round(x)), int(round(y))) for x, y in list(coords)[:-1]]
        # Deduplicate consecutive identical integer coords
        clean = []
        for pt in pts:
            if not clean or clean[-1] != pt:
                clean.append(pt)
        if len(clean) > 1 and clean[0] == clean[-1]:
            clean.pop()
        if len(clean) < 3:
            return
        a = 0.5 * sum(clean[i][0] * clean[(i + 1) % len(clean)][1] - clean[(i + 1) % len(clean)][0] * clean[i][1] for i in range(len(clean)))
        if abs(a) < 4.0:
            return
        # In TrueType Y-up: clockwise has negative signed area!
        is_cw = a < 0
        if is_cw != clockwise:
            clean = list(reversed(clean))
        ttpen.moveTo(clean[0])
        for pt in clean[1:]:
            ttpen.lineTo(pt)
        ttpen.closePath()

    for p in polys:
        if p.is_empty or p.area < 8.0:
            continue
        emit_ring(p.exterior.coords, clockwise=True)
        for hole in p.interiors:
            emit_ring(hole.coords, clockwise=False)

    return ttpen.glyph()


# ---------------------------------------------------------------------------
# Shapely Codicon-Style Geometric Normalizer for Solid Brand SVGs
# ---------------------------------------------------------------------------
def _sample_qcurve(p0, ctrl_pts, end, steps=8):
    out = []
    cur_p0 = p0
    for idx_c, c_pt in enumerate(ctrl_pts):
        p1 = ((c_pt[0] + ctrl_pts[idx_c + 1][0]) * 0.5, (c_pt[1] + ctrl_pts[idx_c + 1][1]) * 0.5) if idx_c < len(ctrl_pts) - 1 else end
        for s in range(1, steps + 1):
            t = s / steps
            mt = 1.0 - t
            x = mt * mt * cur_p0[0] + 2 * mt * t * c_pt[0] + t * t * p1[0]
            y = mt * mt * cur_p0[1] + 2 * mt * t * c_pt[1] + t * t * p1[1]
            out.append((x, y))
        cur_p0 = p1
    return out


def svg_file_to_codicon_ttglyph(svg_path: Path, stroke_w: float = 75.0) -> Glyph:
    """
    Reads an arbitrary SVG icon/brand mark, normalizes active optical bounds to [75..1125]x[75..1125]
    (14x14 inside 16x16), converts heavy solid fills/badges into crisp 1px (75 UPM) vscode-codicons
    wireframes while preserving positive interior symbols/cutouts, and emits a clean TrueType Glyph.
    """
    txt = svg_path.read_text(encoding="utf-8")
    m_vb = re.search(r'viewBox=["\']\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)\s*["\']', txt)
    vx, vy, vw, vh = map(float, m_vb.groups()) if m_vb else (0.0, 0.0, 24.0, 24.0)

    pad = 75.0
    avail = UPM - 2 * pad
    scale = avail / max(vw, vh)
    tx = pad - vx * scale + (avail - vw * scale) / 2.0
    ty = UPM - pad + vy * scale - (avail - vh * scale) / 2.0  # Y-up directly!

    rec = RecordingPen()
    tpen = TransformPen(rec, (scale, 0, 0, -scale, tx, ty))
    qpen = Cu2QuPen(tpen, max_err=1.0, reverse_direction=False)
    SVGPath(str(svg_path)).draw(qpen)

    rings = []
    cur = []
    prev = None
    for op, args in rec.value:
        if op == "moveTo":
            if len(cur) >= 3:
                rings.append(cur)
            prev = args[0]
            cur = [prev]
        elif op == "lineTo":
            cur.append(args[0])
            prev = args[0]
        elif op == "qCurveTo":
            end = args[-1]
            if end is not None and prev is not None:
                cur.extend(_sample_qcurve(prev, list(args[:-1]), end, steps=8))
                prev = end
        elif op in ("closePath", "endPath"):
            if len(cur) >= 3:
                rings.append(cur)
            cur = []
            prev = None
    if len(cur) >= 3:
        rings.append(cur)

    polys = []
    for r in rings:
        p = Polygon(r).buffer(0)
        if not p.is_empty and p.area > 6.0:
            polys.append(p)
    if not polys:
        return TTGlyphPen(None).glyph()

    polys.sort(key=lambda g: g.area, reverse=True)
    geom = polys[0]
    for p in polys[1:]:
        inter_area = geom.intersection(p).area
        if inter_area > 0.85 * p.area:
            geom = geom.difference(p)
        else:
            geom = geom.union(p)
    geom = geom.buffer(0)

    # Normalize active bounds to [75..1125] x [75..1125]
    minx, miny, maxx, maxy = geom.bounds
    bw, bh = maxx - minx, maxy - miny
    if bw > 1.0 and bh > 1.0:
        target = 1050.0
        s = target / max(bw, bh)
        geom = sh_trans(geom, -minx, -miny)
        geom = sh_scale(geom, xfact=s, yfact=s, origin=(0, 0))
        nw, nh = bw * s, bh * s
        geom = sh_trans(geom, 75.0 + (target - nw) * 0.5, 75.0 + (target - nh) * 0.5)

    parts = list(geom.geoms) if isinstance(geom, MultiPolygon) else ([geom] if isinstance(geom, Polygon) else [g for g in geom.geoms if isinstance(g, Polygon)])
    out_parts = []

    def process_poly(poly: Polygon, depth=0):
        if poly.is_empty or poly.area < 30.0:
            return
        shell_poly = Polygon(poly.exterior).buffer(0)
        holes = [Polygon(r).buffer(0) for r in poly.interiors if Polygon(r).area > 35.0]

        eroded = poly.buffer(-stroke_w * 0.90, join_style="mitre", mitre_limit=2.6)
        has_big_container = (len(holes) > 0 and shell_poly.area > 210000.0 and eroded.area > 0.17 * poly.area)

        if has_big_container:
            frame = shell_poly.difference(shell_poly.buffer(-stroke_w, join_style="mitre", mitre_limit=2.6))
            out_parts.append(frame)
            for h in holes:
                h_clipped = h.intersection(shell_poly.buffer(-stroke_w * 1.42, join_style="mitre", mitre_limit=2.6))
                target_h = h_clipped if h_clipped.area > 0.42 * h.area else h.difference(frame.buffer(30.0))
                if not target_h.is_empty:
                    sub_ps = list(target_h.geoms) if isinstance(target_h, MultiPolygon) else ([target_h] if isinstance(target_h, Polygon) else [])
                    for sp in sub_ps:
                        process_poly(sp, depth + 1)
        elif eroded.area > max(4200.0, 0.15 * poly.area):
            wire = poly.difference(poly.buffer(-stroke_w, join_style="mitre", mitre_limit=2.6))
            out_parts.append(wire)
        else:
            slightly_eroded = poly.buffer(-stroke_w * 0.62)
            if slightly_eroded.area > 0.12 * poly.area and poly.area > 16000.0:
                slim = poly.buffer(-12.0, join_style="mitre", mitre_limit=2.6)
                out_parts.append(slim if not slim.is_empty else poly)
            else:
                out_parts.append(poly)

    for p in parts:
        process_poly(p)

    harmonized = unary_union([p for p in out_parts if not p.is_empty]).simplify(1.2, preserve_topology=True).buffer(0)
    return shapely_upm_to_ttglyph(harmonized)
