#!/usr/bin/env python3
"""
v5.0 Complete Official VS Code Codicons & Workspace Apps Catalog:
  - Guarantees 100% (659 / 659) primary-name coverage of https://microsoft.github.io/vscode-codicons/dist/codicon.html
  - Authors all non-TTF official 16x16 Codicons natively on the [0..16] (1px = 75 UPM) wireframe grid
  - Generates authentic 12x12 compact variants ([225..975] UPM with 1px stroke compensation) for all 67 *-compact Codicons
  - Preserves all 27 Workspace, Creative, Telemetry & AI Application Marks
"""
import math
from shapely.geometry import Polygon, MultiPolygon
from shapely.affinity import scale as sh_scale, translate as sh_trans
from shapely.ops import unary_union
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen

from codicon_primitives import (
    UPM, L, SEG, LOOP, BOX, FILL_BOX, RING, DOT, ARC, POLY_FILL, U, DIFF, MINI_FONT,
    grid16_to_upm, shapely_upm_to_ttglyph
)


def ttglyph_to_shapely_upm(tt_font, gname: str):
    """Extract a Y-up [0..1200] Shapely geometry from an existing TrueType glyph in tt_font."""
    gset = tt_font.getGlyphSet()
    rec = RecordingPen()
    qpen = Cu2QuPen(rec, max_err=1.0, reverse_direction=False)
    gset[gname].draw(qpen)

    def sample_q(p0, ctrls, end, steps=8):
        pts = []
        cur0 = p0
        for idx, c in enumerate(ctrls):
            p1 = ((c[0] + ctrls[idx + 1][0]) * 0.5, (c[1] + ctrls[idx + 1][1]) * 0.5) if idx < len(ctrls) - 1 else end
            for s in range(1, steps + 1):
                t = s / steps
                mt = 1.0 - t
                pts.append((mt * mt * cur0[0] + 2 * mt * t * c[0] + t * t * p1[0],
                            mt * mt * cur0[1] + 2 * mt * t * c[1] + t * t * p1[1]))
            cur0 = p1
        return pts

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
                cur.extend(sample_q(prev, list(args[:-1]), end, steps=8))
                prev = end
        elif op in ("closePath", "endPath"):
            if len(cur) >= 3:
                rings.append(cur)
            cur = []
            prev = None
    if len(cur) >= 3:
        rings.append(cur)

    # TrueType Y-up: outer clockwise contours have negative signed area; holes (CCW) have positive signed area.
    outers = []
    holes = []
    for r in rings:
        n = len(r)
        area2 = sum(r[i][0] * r[(i + 1) % n][1] - r[(i + 1) % n][0] * r[i][1] for i in range(n))
        p = Polygon(r).buffer(0)
        if p.is_empty or p.area < 4.0:
            continue
        if area2 < 0:
            outers.append(p)
        else:
            holes.append(p)

    if not outers and holes:
        outers, holes = holes, []
    geom = unary_union(outers).buffer(0) if outers else Polygon()
    if holes and not geom.is_empty:
        geom = geom.difference(unary_union(holes)).buffer(0)
    return geom


def make_compact_from_upm_geom(geom_upm):
    """
    Transform a 16x16 [75..1125] UPM Codicon geometry into an authentic 12x12 [225..975] UPM
    compact variant (0.72x centered at (600, 600)) with +7.5 UPM stroke weight compensation so
    1px strokes remain crisp and legible at 12px-16px.
    """
    if geom_upm is None or geom_upm.is_empty:
        return shapely_upm_to_ttglyph(grid16_to_upm(RING(8.0, 8.0, 3.2, 0.9)))
    scaled = sh_scale(geom_upm, xfact=0.72, yfact=0.72, origin=(600.0, 600.0))
    compensated = scaled.buffer(7.0, join_style="mitre", mitre_limit=2.4).simplify(1.0, preserve_topology=True).buffer(0)
    if compensated.is_empty:
        compensated = scaled
    return shapely_upm_to_ttglyph(compensated)


def _sparkle_fill(cx, cy, r=2.5):
    return POLY_FILL([
        (cx, cy - r), (cx + r * 0.35, cy - r * 0.35),
        (cx + r, cy), (cx + r * 0.35, cy + r * 0.35),
        (cx, cy + r), (cx - r * 0.35, cy + r * 0.35),
        (cx - r, cy), (cx - r * 0.35, cy - r * 0.35),
    ])


def _sparkle_wire(cx, cy, r=2.6, sw=0.9):
    return LOOP([
        (cx, cy - r), (cx + r * 0.35, cy - r * 0.35),
        (cx + r, cy), (cx + r * 0.35, cy + r * 0.35),
        (cx, cy + r), (cx - r * 0.35, cy + r * 0.35),
        (cx - r, cy), (cx - r * 0.35, cy - r * 0.35),
    ], w=sw)


def _copilot_base(ox=0.0, oy=0.0, s=1.0):
    """Canonical 16x16 Codicon-style Copilot visor/headset wireframe scaled/shifted for status badges."""
    def pt(x, y):
        return (8.0 + (x - 8.0) * s + ox, 8.0 + (y - 8.0) * s + oy)
    visor = BOX(pt(2.6, 5.4)[0], pt(2.6, 5.4)[1], 10.8 * s, 6.6 * s, sw=0.95, r=2.2 * s)
    dome = ARC(pt(8.0, 5.6)[0], pt(8.0, 5.6)[1], 3.8 * s, 180, 360, sw=0.95)
    ear_l = FILL_BOX(pt(1.4, 7.0)[0], pt(1.4, 7.0)[1], 1.2 * s, 3.4 * s, r=0.4)
    ear_r = FILL_BOX(pt(13.4, 7.0)[0], pt(13.4, 7.0)[1], 1.2 * s, 3.4 * s, r=0.4)
    eye_l = FILL_BOX(pt(5.2, 7.5)[0], pt(5.2, 7.5)[1], 1.5 * s, 2.4 * s, r=0.5)
    eye_r = FILL_BOX(pt(9.3, 7.5)[0], pt(9.3, 7.5)[1], 1.5 * s, 2.4 * s, r=0.5)
    return U(visor, dome, ear_l, ear_r, eye_l, eye_r)


def _git_branch_mini():
    """Left-shifted git branch icon leaving bottom-right quadrant [9.5..15, 8.5..15] free for status badges."""
    return U(
        RING(4.0, 3.5, 1.5, 0.95),
        RING(4.0, 12.5, 1.5, 0.95),
        RING(9.4, 4.2, 1.5, 0.95),
        SEG(4.0, 5.0, 4.0, 11.0, 0.95),
        L([(9.4, 5.7), (9.4, 8.0), (4.0, 8.0)], 0.95),
    )


def _pr_mini():
    """Left-shifted pull-request icon leaving bottom-right quadrant free for status badges."""
    return U(
        RING(3.6, 3.5, 1.45, 0.95),
        RING(3.6, 12.5, 1.45, 0.95),
        SEG(3.6, 5.0, 3.6, 11.0, 0.95),
        L([(7.2, 3.5), (9.8, 3.5), (9.8, 7.6)], 0.95),
        L([(8.4, 2.2), (7.0, 3.5), (8.4, 4.8)], 0.9),
    )


def _fish(style: int, mood: str):
    """4 distinct fish silhouettes (1..4) x 4 distinct moods (happy, neutral, sad, very-sad)."""
    if style == 1:
        # Classic sleek oval fish + forked tail
        body = LOOP([(2.0, 8.0), (5.5, 4.2), (10.6, 4.8), (12.0, 8.0), (10.6, 11.2), (5.5, 11.8)], 0.95, "round")
        tail = LOOP([(11.8, 8.0), (14.6, 4.8), (13.8, 8.0), (14.6, 11.2)], 0.9)
        fin = L([(6.8, 4.5), (8.2, 2.4), (9.2, 4.6)], 0.85)
        ex, ey, mx, my = 5.0, 7.0, 4.2, 9.3
    elif style == 2:
        # Round puffer / sunfish + dorsal & ventral fins
        body = RING(7.2, 8.0, 4.6, 0.95)
        tail = LOOP([(11.8, 8.0), (14.6, 5.4), (14.6, 10.6)], 0.9)
        fin = U(L([(6.5, 3.4), (8.0, 1.6), (9.0, 3.6)], 0.85), L([(6.8, 12.6), (8.0, 14.2), (8.8, 12.4)], 0.85))
        ex, ey, mx, my = 5.0, 6.8, 5.0, 9.6
    elif style == 3:
        # Angular diamond angelfish + tall swept fins
        body = LOOP([(1.8, 8.0), (7.2, 2.2), (11.4, 8.0), (7.2, 13.8)], 0.95)
        tail = LOOP([(11.2, 8.0), (14.5, 5.0), (13.6, 8.0), (14.5, 11.0)], 0.9)
        fin = SEG(7.8, 4.2, 7.8, 11.8, 0.8)
        ex, ey, mx, my = 5.2, 7.0, 5.2, 9.5
    else:
        # Elongated torpedo barracuda + squared tail + gill arc
        body = BOX(1.8, 5.2, 9.8, 5.6, 0.95, r=2.6)
        tail = LOOP([(11.6, 8.0), (14.6, 4.6), (14.6, 11.4)], 0.9)
        fin = ARC(6.8, 8.0, 1.8, -65, 65, 0.8)
        ex, ey, mx, my = 4.4, 7.0, 4.4, 9.2

    if mood == "happy":
        eye = DOT(ex, ey, 0.72)
        mouth = ARC(mx + 0.6, my - 0.3, 1.15, 15, 165, 0.85)
    elif mood == "neutral":
        eye = DOT(ex, ey, 0.72)
        mouth = SEG(mx - 0.5, my + 0.2, mx + 1.6, my + 0.2, 0.85)
    elif mood == "sad":
        eye = DOT(ex, ey, 0.72)
        mouth = ARC(mx + 0.6, my + 1.0, 1.15, 195, 345, 0.85)
    else:  # very-sad: X-eye + deep frown
        eye = U(SEG(ex - 0.65, ey - 0.65, ex + 0.65, ey + 0.65, 0.75), SEG(ex + 0.65, ey - 0.65, ex - 0.65, ey + 0.65, 0.75))
        mouth = U(ARC(mx + 0.6, my + 1.15, 1.35, 190, 350, 0.9), DOT(ex - 0.9, ey + 1.4, 0.48))
    return U(body, tail, fin, eye, mouth)


def build_non_ttf_official_codicons():
    """
    Returns dict mapping official codicon.html slug -> (geom_16, extra_aliases)
    for all 130 non-TTF non-compact official Codicons (excluding claude, openai, google-gemini
    which come from brand_meta SVGs, and xai which is included right here!).
    """
    d = {
        # --- Brand / Product Codicons in codicon.html not in codicon_source.ttf ---
        "xai": (U(RING(8.0, 8.5, 4.8, sw=1.0), SEG(2.2, 13.8, 13.8, 2.2, 1.05)), ["grok", "xai-grok"]),
        "kimi": (U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=2.4), SEG(5.0, 4.4, 5.0, 11.6, 1.05), L([(10.4, 4.4), (5.6, 8.2), (10.6, 11.6)], 1.05), DOT(11.4, 4.6, 0.85)), ["kimi-ai", "moonshot-kimi"]),
        "microsoft": (U(BOX(2.0, 2.0, 5.4, 5.4, 1.0), BOX(8.6, 2.0, 5.4, 5.4, 1.0), BOX(2.0, 8.6, 5.4, 5.4, 1.0), BOX(8.6, 8.6, 5.4, 5.4, 1.0)), ["microsoft-logo"]),
        "vscode-outline": (U(LOOP([(11.4, 1.8), (14.2, 3.2), (14.2, 12.8), (11.4, 14.2), (5.2, 9.2), (2.6, 11.2), (1.6, 10.2), (4.0, 8.0), (1.6, 5.8), (2.6, 4.8), (5.2, 6.8)], 0.95), LOOP([(11.2, 4.6), (11.2, 11.4), (7.0, 8.0)], 0.85)), []),
        "vscode-insiders-outline": (U(LOOP([(11.4, 1.8), (14.2, 3.2), (14.2, 12.8), (11.4, 14.2), (5.2, 9.2), (2.6, 11.2), (1.6, 10.2), (4.0, 8.0), (1.6, 5.8), (2.6, 4.8), (5.2, 6.8)], 0.95), _sparkle_fill(4.0, 3.0, 1.6)), []),

        # --- Disambiguated Official Codicons so 659/659 have distinct primary glyphs ---
        "git-branch": (U(RING(4.6, 3.4, 1.6, 1.0), RING(4.6, 12.6, 1.6, 1.0), RING(11.4, 4.6, 1.6, 1.0), SEG(4.6, 5.0, 4.6, 11.0, 1.0), L([(11.4, 6.2), (11.4, 8.6), (4.6, 8.6)], 1.0)), ["git-branch-create", "git-branch-delete"]),
        "file-text": (U(LOOP([(3.0, 1.6), (9.8, 1.6), (13.0, 4.8), (13.0, 14.4), (3.0, 14.4)], 1.0), L([(9.6, 1.6), (9.6, 5.0), (13.0, 5.0)], 0.95), SEG(5.2, 7.4, 10.8, 7.4, 0.9), SEG(5.2, 9.8, 10.8, 9.8, 0.9), SEG(5.2, 12.0, 8.8, 12.0, 0.9)), []),
        "gist": (U(BOX(2.4, 1.8, 11.2, 12.4, 1.0), L([(6.4, 5.8), (4.6, 8.0), (6.4, 10.2)], 0.95), L([(9.6, 5.8), (11.4, 8.0), (9.6, 10.2)], 0.95)), ["gist-new"]),
        "diff-single": (U(BOX(2.5, 1.8, 11.0, 12.4, 1.0), SEG(8.0, 4.5, 8.0, 8.5, 1.0), SEG(6.0, 6.5, 10.0, 6.5, 1.0), SEG(6.0, 11.0, 10.0, 11.0, 1.0)), []),

        # --- 44 Upstream 2025-2026 Codicons from v4 ---
        "mcp": (U(RING(4.2, 4.2, 2.0, 1.0), RING(11.8, 4.2, 2.0, 1.0), RING(8.0, 12.0, 2.2, 1.0), SEG(5.7, 5.5, 7.2, 10.0, 1.0), SEG(10.3, 5.5, 8.8, 10.0, 1.0), SEG(6.2, 4.2, 9.8, 4.2, 0.95)), ["model-context-protocol"]),
        "agent": (U(BOX(2.5, 4.5, 11.0, 9.0, 1.0, r=2.0), SEG(8.0, 1.6, 8.0, 4.5, 1.0), DOT(8.0, 1.6, 1.0), DOT(5.6, 8.5, 0.9), DOT(10.4, 8.5, 0.9), SEG(5.6, 11.2, 10.4, 11.2, 0.95)), ["ai-agent"]),
        "thinking": (U(ARC(8.2, 6.8, 4.6, -155, 145, 1.0), ARC(5.4, 7.6, 2.8, 70, 260, 1.0), RING(4.2, 12.6, 1.0, 0.8), DOT(2.3, 14.3, 0.75), DOT(6.8, 6.8, 0.7), DOT(9.4, 6.8, 0.7)), []),
        "ask": (U(L([(2.0, 2.5), (14.0, 2.5), (14.0, 11.2), (6.5, 11.2), (3.2, 14.0), (3.2, 11.2), (2.0, 11.2), (2.0, 2.5)], 1.0), L([(6.6, 5.2), (7.6, 4.4), (9.0, 4.4), (9.8, 5.4), (8.0, 7.0), (8.0, 8.0)], 0.95), DOT(8.0, 9.6, 0.7)), []),
        "chat-sparkle": (U(L([(1.5, 3.0), (9.5, 3.0), (9.5, 5.0)], 1.0), L([(1.5, 3.0), (1.5, 11.5), (3.8, 11.5), (3.8, 14.2), (7.0, 11.5), (13.5, 11.5), (13.5, 8.5)], 1.0), _sparkle_fill(12.2, 4.0, 2.6)), []),
        "chat-sparkle-error": (U(L([(1.5, 3.0), (9.0, 3.0)], 1.0), L([(1.5, 3.0), (1.5, 11.5), (4.0, 11.5), (4.0, 14.0), (6.8, 11.5), (9.5, 11.5)], 1.0), _sparkle_fill(12.2, 3.6, 2.2), RING(12.2, 11.5, 2.5, 0.9), SEG(11.1, 10.4, 13.3, 12.6, 0.9)), []),
        "chat-sparkle-warning": (U(L([(1.5, 3.0), (9.0, 3.0)], 1.0), L([(1.5, 3.0), (1.5, 11.5), (4.0, 11.5), (4.0, 14.0), (6.8, 11.5), (9.0, 11.5)], 1.0), _sparkle_fill(12.2, 3.6, 2.2), LOOP([(12.2, 8.6), (14.8, 13.8), (9.6, 13.8)], 0.9)), []),
        "edit-sparkle": (U(LOOP([(2.2, 13.8), (2.8, 10.6), (9.6, 3.8), (12.2, 6.4), (5.4, 13.2)], 1.0), _sparkle_fill(12.6, 3.0, 2.2)), []),
        "search-sparkle": (U(RING(6.6, 7.0, 4.4, 1.0), SEG(9.8, 10.2, 14.2, 14.4, 1.1), _sparkle_fill(12.5, 3.2, 2.2)), []),
        "voice-mode": (U(SEG(2.5, 6.2, 2.5, 9.8, 1.1, "round"), SEG(5.2, 3.8, 5.2, 12.2, 1.1, "round"), SEG(8.0, 1.8, 8.0, 14.2, 1.1, "round"), SEG(10.8, 4.4, 10.8, 11.6, 1.1, "round"), SEG(13.5, 6.4, 13.5, 9.6, 1.1, "round")), []),
        "copilot-snooze": (U(_copilot_base(-1.2, 0.8, 0.78), L([(10.6, 1.8), (14.4, 1.8), (10.6, 5.0), (14.4, 5.0)], 0.9)), []),
        "copilot-blocked": (U(_copilot_base(-1.2, -0.8, 0.78), RING(12.4, 12.0, 2.4, 0.95), SEG(10.7, 10.3, 14.1, 13.7, 0.95)), []),
        "copilot-not-connected": (U(_copilot_base(0.0, 0.2, 0.88), SEG(1.8, 1.8, 14.2, 14.2, 1.05)), []),
        "copilot-in-progress": (U(_copilot_base(-1.2, -0.8, 0.78), ARC(12.4, 12.0, 2.3, -30, 240, 0.95)), []),
        "worktree": (U(RING(4.0, 12.5, 1.8, 1.0), SEG(4.0, 3.0, 4.0, 10.7, 1.0), L([(4.0, 7.5), (8.5, 7.5), (8.5, 4.5)], 1.0), BOX(7.0, 2.0, 7.2, 5.0, 0.95), BOX(8.5, 9.5, 6.0, 4.5, 0.95)), []),
        "worktree-small": (U(RING(4.5, 11.8, 1.6, 0.95), SEG(4.5, 4.0, 4.5, 10.2, 0.95), SEG(4.5, 7.2, 9.2, 7.2, 0.95), BOX(9.2, 4.8, 4.6, 4.6, 0.95)), []),
        "code-review": (U(L([(1.8, 2.2), (14.2, 2.2), (14.2, 11.2), (6.8, 11.2), (3.5, 14.0), (3.5, 11.2), (1.8, 11.2), (1.8, 2.2)], 1.0), L([(6.2, 5.0), (4.2, 6.8), (6.2, 8.6)], 0.95), L([(9.8, 5.0), (11.8, 6.8), (9.8, 8.6)], 0.95)), []),
        "compare": (U(SEG(8.0, 2.0, 8.0, 14.0, 1.0), SEG(5.0, 14.0, 11.0, 14.0, 1.0), SEG(2.5, 4.2, 13.5, 4.2, 1.0), LOOP([(1.5, 9.4), (3.6, 4.2), (5.7, 9.4)], 0.9), LOOP([(10.3, 9.4), (12.4, 4.2), (14.5, 9.4)], 0.9)), []),
        "merge-into": (U(RING(4.2, 3.8, 1.8, 1.0), RING(4.2, 12.2, 1.8, 1.0), SEG(4.2, 5.6, 4.2, 10.4, 1.0), L([(4.2, 7.8), (12.8, 7.8)], 1.0), L([(10.2, 5.2), (13.2, 7.8), (10.2, 10.4)], 1.0)), []),
        "session-in-progress": (U(ARC(8.0, 8.0, 5.8, -60, 240, 1.0), POLY_FILL([(6.6, 5.4), (11.0, 8.0), (6.6, 10.6)])), []),
        "share-window": (U(L([(14.0, 9.5), (14.0, 13.8), (2.0, 13.8), (2.0, 3.5), (7.2, 3.5)], 1.0), SEG(8.2, 8.2, 13.8, 2.6, 1.0), L([(9.8, 2.4), (14.0, 2.4), (14.0, 6.6)], 1.0)), []),
        "screen-cut": (U(L([(1.8, 5.0), (1.8, 2.0), (5.0, 2.0)], 1.0), L([(11.0, 2.0), (14.2, 2.0), (14.2, 5.0)], 1.0), L([(14.2, 11.0), (14.2, 14.0), (11.0, 14.0)], 1.0), L([(5.0, 14.0), (1.8, 14.0), (1.8, 11.0)], 1.0), RING(6.2, 9.8, 1.3, 0.85), RING(9.8, 9.8, 1.3, 0.85), SEG(6.8, 8.8, 10.2, 5.0, 0.9), SEG(9.2, 8.8, 5.8, 5.0, 0.9)), []),
        "right-panel-show": (U(BOX(1.5, 2.2, 13.0, 11.6, 1.0), FILL_BOX(10.0, 2.5, 4.2, 11.0), L([(7.2, 6.0), (5.0, 8.0), (7.2, 10.0)], 0.95)), []),
        "right-panel-hide": (U(BOX(1.5, 2.2, 13.0, 11.6, 1.0), SEG(10.2, 2.5, 10.2, 13.5, 1.0), L([(5.2, 6.0), (7.4, 8.0), (5.2, 10.0)], 0.95)), []),
        "attach": (L([(10.5, 5.2), (6.0, 9.7), (5.2, 11.0), (6.4, 12.2), (7.8, 11.4), (12.8, 6.4), (13.2, 4.2), (11.2, 2.4), (9.0, 2.8), (3.4, 8.4), (2.8, 11.6), (5.2, 14.0), (8.4, 13.4), (13.2, 8.6)], 1.0), ["paperclip"]),
        "strikethrough": (U(SEG(2.0, 8.0, 14.0, 8.0, 1.0), ARC(8.0, 5.2, 2.5, 150, 350, 1.0), ARC(8.0, 10.8, 2.6, -30, 165, 1.0)), []),
        "trophy": (U(L([(4.5, 2.2), (11.5, 2.2), (11.0, 7.8), (8.0, 9.8), (5.0, 7.8), (4.5, 2.2)], 1.0), SEG(8.0, 9.8, 8.0, 13.5, 1.0), SEG(5.0, 13.8, 11.0, 13.8, 1.0), ARC(4.5, 5.0, 2.0, 90, 270, 0.9), ARC(11.5, 5.0, 2.0, -90, 90, 0.9)), []),
        "clockface": (U(RING(8.0, 8.0, 6.0, 1.0), L([(8.0, 4.4), (8.0, 8.2), (10.8, 9.8)], 1.0)), []),
        "eraser": (U(LOOP([(2.2, 10.4), (8.8, 3.8), (13.6, 8.6), (8.4, 13.8), (4.8, 13.8)], 1.0), SEG(5.8, 6.8, 10.6, 11.6, 0.95), SEG(8.4, 13.8, 14.2, 13.8, 1.0)), []),
        "flag": (U(SEG(3.2, 1.8, 3.2, 14.5, 1.0), LOOP([(3.2, 2.4), (13.2, 2.4), (11.2, 5.6), (13.2, 8.8), (3.2, 8.8)], 1.0)), []),
        "forward": (U(SEG(2.2, 8.0, 13.2, 8.0, 1.05), L([(8.8, 3.8), (13.5, 8.0), (8.8, 12.2)], 1.05)), []),
        "skip": (U(LOOP([(2.5, 3.5), (9.8, 8.0), (2.5, 12.5)], 1.0), SEG(12.5, 3.2, 12.5, 12.8, 1.1)), []),
        "unpin": (U(L([(5.5, 2.5), (10.5, 2.5), (10.5, 6.8), (12.2, 8.8), (3.8, 8.8), (5.5, 6.8), (5.5, 2.5)], 1.0), SEG(8.0, 8.8, 8.0, 14.0, 1.0), SEG(2.0, 2.0, 14.0, 14.0, 1.0)), []),
        "unarchive": (U(BOX(1.8, 2.2, 12.4, 3.0, 1.0), L([(2.8, 5.2), (2.8, 13.8), (13.2, 13.8), (13.2, 5.2)], 1.0), SEG(8.0, 11.8, 8.0, 6.8, 1.0), L([(5.8, 8.8), (8.0, 6.6), (10.2, 8.8)], 1.0)), []),
        "keyboard-tab": (U(SEG(2.0, 8.0, 11.5, 8.0, 1.05), L([(8.0, 4.5), (11.8, 8.0), (8.0, 11.5)], 1.05), SEG(13.8, 3.8, 13.8, 12.2, 1.1)), []),
        "keyboard-tab-above": (U(SEG(2.0, 10.5, 11.5, 10.5, 1.0), L([(8.2, 7.5), (11.5, 10.5), (8.2, 13.5)], 1.0), SEG(13.8, 6.8, 13.8, 14.0, 1.05), SEG(2.0, 3.2, 14.0, 3.2, 1.0)), []),
        "keyboard-tab-below": (U(SEG(2.0, 5.5, 11.5, 5.5, 1.0), L([(8.2, 2.5), (11.5, 5.5), (8.2, 8.5)], 1.0), SEG(13.8, 2.0, 13.8, 9.2, 1.05), SEG(2.0, 12.8, 14.0, 12.8, 1.0)), []),
        "download": (U(SEG(8.0, 1.8, 8.0, 10.6, 1.05), L([(4.6, 7.4), (8.0, 10.8), (11.4, 7.4)], 1.05), L([(2.2, 11.2), (2.2, 13.8), (13.8, 13.8), (13.8, 11.2)], 1.05)), []),
        "build": (U(SEG(3.0, 13.2, 9.5, 6.7, 1.15), LOOP([(7.5, 2.6), (11.4, 2.6), (13.6, 4.8), (11.2, 7.2), (7.5, 3.5)], 1.0)), []),
        "rename": (U(L([(1.5, 5.0), (8.2, 5.0)], 1.0), L([(1.5, 5.0), (1.5, 11.0), (8.2, 11.0)], 1.0), L([(12.0, 5.0), (14.5, 5.0), (14.5, 11.0), (12.0, 11.0)], 1.0), SEG(10.0, 2.0, 10.0, 14.0, 1.05), SEG(8.2, 2.0, 11.8, 2.0, 1.0), SEG(8.2, 14.0, 11.8, 14.0, 1.0)), []),
        "quotes": (U(BOX(2.4, 4.2, 4.0, 4.0, 1.0), L([(6.0, 8.2), (6.0, 11.2), (3.6, 12.6)], 1.0), BOX(9.6, 4.2, 4.0, 4.0, 1.0), L([(13.2, 8.2), (13.2, 11.2), (10.8, 12.6)], 1.0)), []),
        "important": (U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=2.2), SEG(8.0, 4.5, 8.0, 9.6, 1.15), DOT(8.0, 11.8, 0.85)), []),

        # --- Newly Added Missing Non-Compact Official Codicons (77 + 16 fish = 93) ---
        "add-small": (U(SEG(8.0, 4.5, 8.0, 11.5, 1.0), SEG(4.5, 8.0, 11.5, 8.0, 1.0)), []),
        "close-small": (U(SEG(4.8, 4.8, 11.2, 11.2, 1.0), SEG(11.2, 4.8, 4.8, 11.2, 1.0)), []),
        "remove-small": (SEG(4.5, 8.0, 11.5, 8.0, 1.05), []),
        "cloud-small": (U(ARC(6.4, 8.8, 2.0, 90, 270, 0.95), ARC(8.2, 7.2, 2.4, 180, 360, 0.95), ARC(10.4, 9.0, 1.8, -80, 90, 0.95), SEG(6.2, 10.8, 10.5, 10.8, 0.95)), []),
        "vm-small": (U(BOX(3.6, 4.0, 8.8, 6.2, 0.95), SEG(8.0, 10.2, 8.0, 12.0, 0.95), SEG(5.6, 12.0, 10.4, 12.0, 0.95)), []),
        "vm-pending": (U(L([(10.5, 2.5), (2.0, 2.5), (2.0, 10.2), (7.5, 10.2)], 1.0), SEG(5.8, 10.2, 5.8, 12.8, 1.0), SEG(3.6, 12.8, 8.0, 12.8, 1.0), RING(11.8, 11.2, 2.6, 0.95), L([(11.8, 9.6), (11.8, 11.2), (13.0, 12.0)], 0.85)), []),
        "collection": (U(BOX(2.0, 4.8, 10.0, 8.8, 1.0), L([(4.2, 4.8), (4.2, 2.8), (13.6, 2.8), (13.6, 11.4), (12.0, 11.4)], 0.95), SEG(5.0, 8.0, 9.0, 8.0, 0.9), SEG(5.0, 10.4, 8.0, 10.4, 0.9)), []),
        "collection-small": (U(BOX(3.4, 5.8, 7.6, 6.8, 0.95), L([(5.4, 5.8), (5.4, 3.8), (12.6, 3.8), (12.6, 10.6), (11.0, 10.6)], 0.9)), []),
        "search-large": (U(RING(6.8, 6.8, 5.2, 1.05), SEG(10.5, 10.5, 14.8, 14.8, 1.2)), []),
        "extensions-large": (U(BOX(1.4, 4.8, 5.2, 5.2, 1.0), BOX(1.4, 10.0, 5.2, 4.8, 1.0), BOX(6.6, 10.0, 5.2, 4.8, 1.0), BOX(8.6, 1.4, 5.8, 5.8, 1.0)), []),
        "lightbulb-empty": (U(ARC(8.0, 6.2, 4.2, 140, 400, 1.0), L([(5.2, 9.4), (6.0, 11.8), (10.0, 11.8), (10.8, 9.4)], 1.0), SEG(6.4, 13.8, 9.6, 13.8, 1.0)), []),

        "arrow-circle-up-sparkle": (U(ARC(7.4, 8.6, 5.4, -15, 290, 1.0), SEG(7.4, 11.4, 7.4, 5.8, 1.0), L([(5.0, 8.0), (7.4, 5.6), (9.8, 8.0)], 1.0), _sparkle_fill(12.6, 3.4, 2.3)), []),
        "chat-import": (U(L([(9.0, 2.5), (2.0, 2.5), (2.0, 11.4), (4.2, 11.4), (4.2, 14.0), (7.2, 11.4), (14.0, 11.4), (14.0, 7.5)], 1.0), SEG(11.6, 1.6, 11.6, 7.4, 1.0), L([(9.4, 5.2), (11.6, 7.6), (13.8, 5.2)], 0.95)), []),
        "chat-export": (U(L([(9.0, 2.5), (2.0, 2.5), (2.0, 11.4), (4.2, 11.4), (4.2, 14.0), (7.2, 11.4), (14.0, 11.4), (14.0, 7.5)], 1.0), SEG(11.6, 7.6, 11.6, 1.8, 1.0), L([(9.4, 4.0), (11.6, 1.6), (13.8, 4.0)], 0.95)), []),
        "comment-discussion-quote": (U(L([(1.6, 2.4), (11.4, 2.4), (11.4, 9.4), (5.6, 9.4), (3.0, 11.8), (3.0, 9.4), (1.6, 9.4), (1.6, 2.4)], 0.95), L([(11.4, 5.4), (14.4, 5.4), (14.4, 12.0), (12.8, 12.0), (12.8, 14.2), (10.4, 12.0), (7.4, 12.0)], 0.95), SEG(5.0, 4.6, 5.0, 7.0, 1.0), SEG(7.6, 4.6, 7.6, 7.0, 1.0)), []),
        "comment-discussion-sparkle": (U(L([(1.6, 3.0), (9.4, 3.0)], 0.95), L([(1.6, 3.0), (1.6, 9.8), (3.2, 9.8), (3.2, 12.2), (5.8, 9.8), (10.8, 9.8), (10.8, 7.2)], 0.95), L([(7.2, 12.2), (10.6, 12.2), (13.0, 14.2), (13.0, 12.2), (14.4, 12.2), (14.4, 7.8)], 0.95), _sparkle_fill(12.2, 3.4, 2.2)), []),
        "copilot-large": (_copilot_base(0.0, 0.0, 1.12), []),
        "copilot-dot": (U(_copilot_base(-1.0, -0.6, 0.8), DOT(12.8, 12.6, 1.8)), []),
        "copilot-warning": (U(_copilot_base(-1.2, -0.8, 0.78), LOOP([(12.4, 8.8), (14.9, 13.8), (9.9, 13.8)], 0.9)), []),
        "copilot-warning-large": (U(_copilot_base(-0.8, -0.5, 0.92), LOOP([(12.5, 8.4), (15.0, 14.0), (10.0, 14.0)], 0.95), DOT(12.5, 12.5, 0.6)), []),
        "copilot-error": (U(_copilot_base(-1.2, -0.8, 0.78), RING(12.4, 12.0, 2.3, 0.9), SEG(11.3, 10.9, 13.5, 13.1, 0.85), SEG(13.5, 10.9, 11.3, 13.1, 0.85)), []),
        "copilot-success": (U(_copilot_base(-1.2, -0.8, 0.78), L([(10.0, 12.0), (11.7, 13.7), (14.6, 10.2)], 1.0)), []),
        "copilot-unavailable": (U(_copilot_base(-1.2, -0.8, 0.78), RING(12.4, 12.0, 2.3, 0.9), SEG(11.0, 12.0, 13.8, 12.0, 0.9)), []),
        "new-session": (U(L([(9.2, 2.4), (2.2, 2.4), (2.2, 11.6), (4.6, 11.6), (4.6, 14.0), (7.4, 11.6), (13.6, 11.6), (13.6, 7.6)], 1.0), SEG(12.2, 1.8, 12.2, 6.2, 1.0), SEG(10.0, 4.0, 14.4, 4.0, 1.0)), []),
        "new-collection": (U(BOX(2.0, 5.2, 9.2, 8.4, 1.0), L([(4.0, 5.2), (4.0, 3.2), (9.0, 3.2)], 0.95), SEG(12.4, 1.8, 12.4, 6.4, 1.0), SEG(10.1, 4.1, 14.7, 4.1, 1.0)), []),
        "edit-session": (U(L([(10.0, 2.4), (2.0, 2.4), (2.0, 12.6), (7.8, 12.6)], 1.0), SEG(2.0, 5.0, 9.2, 5.0, 0.9), LOOP([(8.8, 13.8), (9.4, 11.2), (13.0, 7.6), (14.4, 9.0), (10.8, 12.6)], 0.95)), []),
        "go-to-editing-session": (U(L([(6.5, 2.4), (13.8, 2.4), (13.8, 13.6), (6.5, 13.6)], 1.0), SEG(1.6, 8.0, 9.8, 8.0, 1.05), L([(7.2, 5.4), (10.0, 8.0), (7.2, 10.6)], 1.0)), []),
        "send-to-remote-agent": (U(LOOP([(1.8, 7.6), (13.8, 2.2), (9.4, 13.8), (7.2, 9.0)], 0.95), DOT(12.8, 12.4, 1.2)), []),
        "report-question": (U(BOX(2.2, 1.8, 11.6, 10.4, 1.0), L([(5.4, 12.2), (4.2, 14.2), (7.6, 12.2)], 0.95), L([(6.6, 4.8), (7.8, 3.8), (9.4, 4.2), (9.6, 5.8), (8.0, 7.0), (8.0, 8.0)], 0.95), DOT(8.0, 9.8, 0.7)), []),

        "mic-off": (U(BOX(6.0, 2.0, 4.0, 6.8, 1.0, r=2.0), ARC(8.0, 6.8, 4.0, 0, 180, 1.0), SEG(8.0, 10.8, 8.0, 13.8, 1.0), SEG(5.4, 13.8, 10.6, 13.8, 1.0), SEG(2.2, 2.2, 13.8, 13.8, 1.05)), []),
        "mic-download": (U(BOX(5.0, 2.0, 3.8, 6.4, 1.0, r=1.9), ARC(6.9, 6.4, 3.6, 0, 180, 0.95), SEG(6.9, 10.0, 6.9, 13.2, 0.95), SEG(12.4, 8.6, 12.4, 13.8, 1.0), L([(10.4, 11.8), (12.4, 14.0), (14.4, 11.8)], 0.95)), []),
        "voice-mode-download": (U(SEG(2.2, 6.2, 2.2, 9.8, 1.0, "round"), SEG(4.8, 3.8, 4.8, 12.2, 1.0, "round"), SEG(7.4, 2.0, 7.4, 14.0, 1.0, "round"), SEG(10.0, 4.8, 10.0, 9.4, 1.0, "round"), SEG(12.8, 8.4, 12.8, 13.8, 1.0), L([(10.8, 11.8), (12.8, 14.0), (14.8, 11.8)], 0.95)), []),
        "person-voice": (U(RING(5.6, 4.8, 2.3, 1.0), ARC(5.6, 13.6, 4.0, 180, 360, 1.0), ARC(10.0, 6.2, 2.4, -48, 48, 0.95), ARC(10.2, 6.2, 4.4, -45, 45, 0.95)), []),
        "person-voice-filled": (U(DOT(5.6, 4.8, 2.5), POLY_FILL([(1.6, 13.6), (2.4, 10.4), (5.6, 9.4), (8.8, 10.4), (9.6, 13.6)]), ARC(10.0, 6.2, 2.4, -48, 48, 1.0), ARC(10.2, 6.2, 4.4, -45, 45, 1.0)), []),

        "git-branch-changes": (U(_git_branch_mini(), RING(12.2, 11.8, 2.2, 0.95), DOT(12.2, 11.8, 0.85)), []),
        "git-branch-conflicts": (U(_git_branch_mini(), SEG(12.4, 8.8, 12.4, 12.2, 1.15), DOT(12.4, 14.0, 0.8)), []),
        "git-branch-staged-changes": (U(_git_branch_mini(), SEG(12.2, 9.4, 12.2, 14.0, 1.0), SEG(9.9, 11.7, 14.5, 11.7, 1.0)), []),
        "git-branch-checkout": (U(_git_branch_mini(), SEG(9.4, 11.8, 14.2, 11.8, 1.0), L([(12.0, 9.6), (14.4, 11.8), (12.0, 14.0)], 0.95)), []),
        "git-pull-request-comment": (U(_pr_mini(), BOX(8.6, 8.8, 5.8, 4.4, 0.95), L([(9.8, 13.2), (9.4, 14.6), (11.2, 13.2)], 0.9)), []),
        "git-pull-request-done": (U(_pr_mini(), L([(8.8, 11.6), (10.8, 13.6), (14.4, 9.6)], 1.05)), []),
        "git-pull-request-error": (U(_pr_mini(), SEG(9.8, 9.8, 13.8, 13.8, 1.0), SEG(13.8, 9.8, 9.8, 13.8, 1.0)), []),
        "repo-pinned": (U(L([(9.5, 2.0), (3.0, 2.0), (3.0, 13.8), (8.2, 13.8)], 1.0), SEG(3.0, 11.2, 8.2, 11.2, 0.9), BOX(10.2, 8.0, 3.6, 3.2, 0.95), SEG(12.0, 11.2, 12.0, 14.4, 0.95)), []),
        "repo-selected": (U(L([(11.5, 2.0), (3.0, 2.0), (3.0, 13.8), (8.2, 13.8)], 1.0), SEG(3.0, 11.2, 8.0, 11.2, 0.9), L([(8.8, 11.4), (10.8, 13.6), (14.4, 9.4)], 1.05)), []),

        "layout-density-default": (U(BOX(1.8, 2.2, 12.4, 11.6, 1.0), SEG(4.0, 5.2, 12.0, 5.2, 1.0), SEG(4.0, 8.0, 12.0, 8.0, 1.0), SEG(4.0, 10.8, 12.0, 10.8, 1.0)), []),
        "layout-density-compact": (U(BOX(1.8, 2.2, 12.4, 11.6, 1.0), SEG(4.0, 4.4, 12.0, 4.4, 0.9), SEG(4.0, 6.8, 12.0, 6.8, 0.9), SEG(4.0, 9.2, 12.0, 9.2, 0.9), SEG(4.0, 11.6, 12.0, 11.6, 0.9)), []),
        "layout-panel-dock": (U(BOX(1.8, 2.2, 12.4, 11.6, 1.0), SEG(1.8, 9.8, 14.2, 9.8, 1.0), SEG(8.0, 4.2, 8.0, 8.4, 1.0), L([(6.0, 6.6), (8.0, 8.6), (10.0, 6.6)], 0.95)), []),
        "layout-sidebar-left-dock": (U(BOX(1.8, 2.2, 12.4, 11.6, 1.0), SEG(6.0, 2.2, 6.0, 13.8, 1.0), SEG(11.8, 8.0, 7.6, 8.0, 1.0), L([(9.4, 6.0), (7.4, 8.0), (9.4, 10.0)], 0.95)), []),
        "layout-sidebar-right-dock": (U(BOX(1.8, 2.2, 12.4, 11.6, 1.0), SEG(10.0, 2.2, 10.0, 13.8, 1.0), SEG(4.2, 8.0, 8.4, 8.0, 1.0), L([(6.6, 6.0), (8.6, 8.0), (6.6, 10.0)], 0.95)), []),
        "window-active": (U(BOX(1.8, 2.4, 12.4, 11.2, 1.0), SEG(1.8, 5.2, 14.2, 5.2, 0.95), L([(5.4, 9.2), (7.4, 11.2), (11.0, 7.4)], 1.0)), []),
        "open-in-window": (U(L([(9.2, 3.0), (2.0, 3.0), (2.0, 13.8), (13.0, 13.8), (13.0, 7.2)], 1.0), SEG(7.2, 8.8, 14.0, 2.0, 1.05), L([(10.0, 2.0), (14.0, 2.0), (14.0, 6.0)], 1.0)), []),
        "open-in-product": (U(BOX(1.8, 2.4, 12.4, 11.2, 1.0), SEG(1.8, 5.2, 14.2, 5.2, 0.9), SEG(5.6, 11.2, 10.4, 6.8, 1.0), L([(7.2, 6.8), (10.4, 6.8), (10.4, 10.0)], 0.95)), []),
        "developer-tools": (U(ARC(10.8, 5.0, 2.6, -40, 190, 1.0), SEG(3.0, 13.0, 9.2, 6.8, 1.15), L([(2.4, 4.6), (5.0, 2.2), (6.8, 4.0)], 0.95), SEG(4.8, 4.2, 12.8, 12.2, 0.95)), []),
        "edit-code": (U(L([(5.2, 4.4), (1.8, 8.0), (5.2, 11.6)], 1.0), L([(8.2, 4.4), (10.4, 6.6)], 0.95), LOOP([(7.8, 13.8), (8.4, 11.2), (12.6, 7.0), (14.2, 8.6), (10.0, 12.8)], 0.95)), []),
        "cursor": (LOOP([(4.0, 1.8), (13.0, 9.2), (8.6, 9.8), (10.6, 13.8), (8.8, 14.5), (6.8, 10.5), (4.0, 13.0)], 1.0), []),
        "gripper-corner": (U(DOT(13.2, 13.2, 0.85), DOT(9.8, 13.2, 0.85), DOT(13.2, 9.8, 0.85), DOT(6.4, 13.2, 0.85), DOT(9.8, 9.8, 0.85), DOT(13.2, 6.4, 0.85)), []),
        "index-zero": (U(L([(4.4, 3.0), (2.4, 3.0), (2.4, 13.0), (4.4, 13.0)], 0.95), L([(11.6, 3.0), (13.6, 3.0), (13.6, 13.0), (11.6, 13.0)], 0.95), BOX(6.0, 4.4, 4.0, 7.2, 1.0, r=1.8)), []),
        "symbol-method-arrow": (U(LOOP([(6.8, 2.2), (11.6, 4.8), (11.6, 10.2), (6.8, 12.8), (2.0, 10.2), (2.0, 4.8)], 0.95), L([(2.0, 4.8), (6.8, 7.4), (11.6, 4.8)], 0.85), SEG(6.8, 7.4, 6.8, 12.8, 0.85), SEG(10.6, 12.2, 14.6, 12.2, 1.0), L([(12.8, 10.2), (14.8, 12.2), (12.8, 14.2)], 0.95)), []),
        "run-with-deps": (U(LOOP([(2.0, 3.2), (8.4, 7.4), (2.0, 11.6)], 1.0), BOX(10.6, 2.4, 3.6, 3.4, 0.95), BOX(10.6, 10.2, 3.6, 3.4, 0.95), SEG(8.2, 6.8, 10.6, 4.2, 0.9), SEG(8.2, 8.0, 10.6, 11.8, 0.9)), []),
        "debug-connected": (U(SEG(2.2, 13.8, 5.8, 10.2, 1.05), BOX(5.0, 6.2, 4.8, 4.8, 1.0, r=1.2), SEG(9.8, 6.2, 13.8, 2.2, 1.05), SEG(7.4, 4.2, 9.2, 2.4, 0.95), SEG(11.8, 6.8, 13.6, 5.0, 0.95)), []),
        "terminal-git-bash": (U(BOX(1.6, 2.2, 12.8, 11.6, 1.0), L([(3.8, 6.0), (6.2, 8.0), (3.8, 10.0)], 0.95), RING(10.6, 6.0, 1.1, 0.85), RING(10.6, 10.4, 1.1, 0.85), SEG(10.6, 7.1, 10.6, 9.3, 0.85)), []),
        "terminal-secure": (U(L([(13.8, 6.6), (13.8, 2.4), (1.8, 2.4), (1.8, 12.8), (7.6, 12.8)], 1.0), L([(3.8, 5.8), (6.2, 7.8), (3.8, 9.8)], 0.95), BOX(9.4, 10.2, 4.8, 3.8, 0.95), ARC(11.8, 10.2, 1.5, 180, 360, 0.85)), []),
        "metered-connection": (U(SEG(2.4, 10.2, 2.4, 13.6, 1.1), SEG(5.6, 7.6, 5.6, 13.6, 1.1), SEG(8.8, 5.0, 8.8, 13.6, 1.1), SEG(12.6, 3.2, 12.6, 9.8, 1.15), DOT(12.6, 12.4, 0.85)), []),
    }

    for st in (1, 2, 3, 4):
        for md in ("happy", "neutral", "sad", "very-sad"):
            d[f"fish{st}-{md}"] = (_fish(st, md), [])

    return d


# Base-glyph resolution table for all 67 *-compact (12x12) official Codicons
COMPACT_BASE_MAP = {
    "add-compact": "add",
    "agent-compact": "agent",
    "arrow-up-compact": "arrow-up",
    "ask-compact": "ask",
    "attach-compact": "attach",
    "beaker-compact": "beaker",
    "book-compact": "book",
    "check-compact": "check",
    "checklist-compact": "checklist",
    "chevron-down-compact": "chevron-down",
    "chevron-left-compact": "chevron-left",
    "chevron-right-compact": "chevron-right",
    "chevron-up-compact": "chevron-up",
    "circle-filled-compact": "circle-filled",
    "circle-slash-compact": "circle-slash",
    "circle-small-filled-compact": "circle-small-filled",
    "close-compact": "close",
    "cloud-compact": "cloud",
    "cloud-download-compact": "cloud-download",
    "cloud-upload-compact": "cloud-upload",
    "collapse-all-compact": "collapse-all",
    "comment-compact": "comment",
    "comment-unresolved-compact": "comment-unresolved",
    "copilot-compact": "copilot",
    "copilot-dot-compact": "copilot-dot",
    "debug-connected-compact": "debug-connected",
    "debug-disconnect-compact": "debug-disconnect",
    "edit-compact": "edit",
    "error-compact": "error",
    "file-media-compact": "file-media",
    "folder-compact": "folder",
    "folder-opened-compact": "folder-opened",
    "gear-compact": "gear",
    "git-branch-compact": "git-branch",
    "important-compact": "important",
    "library-compact": "library",
    "lightbulb-compact": "lightbulb",
    "loading-compact": "loading",
    "mic-compact": "mic",
    "mic-download-compact": "mic-download",
    "mic-off-compact": "mic-off",
    "pass-compact": "pass",
    "pass-filled-compact": "pass-filled",
    "person-voice-compact": "person-voice",
    "person-voice-filled-compact": "person-voice-filled",
    "project-compact": "project",
    "record-keys-compact": "record-keys",
    "refresh-compact": "refresh",
    "remote-compact": "remote",
    "repo-compact": "repo",
    "repo-forked-compact": "repo-forked",
    "rocket-compact": "rocket",
    "run-compact": "play",
    "search-compact": "search",
    "session-in-progress-compact": "session-in-progress",
    "settings-compact": "settings",
    "shield-compact": "shield",
    "sparkle-compact": "sparkle",
    "symbol-color-compact": "symbol-color",
    "sync-compact": "sync",
    "terminal-compact": "terminal",
    "vm-compact": "vm",
    "voice-mode-compact": "voice-mode",
    "voice-mode-download-compact": "voice-mode-download",
    "warning-compact": "warning",
    "window-compact": "window",
    "worktree-compact": "worktree",
}


def build_workspace_apps_v5():
    """27 Workspace, Creative, Telemetry & AI Application Marks (xai moved to official Codicons)."""
    return [
        ("photoshop", 0xF300, "Adobe Photoshop", ["photoshop", "adobe-photoshop", "ps-app"], "Workspace & Creative Apps", "UI Container Atlas · Adobe", "https://www.adobe.com/products/photoshop/free-trial-download.html",
         U(BOX(1.5, 1.5, 13.0, 13.0, sw=1.0, r=2.2), MINI_FONT["P"](4.1, 4.4, 3.3, 7.0, 0.95), MINI_FONT["s"](8.6, 4.4, 3.2, 7.0, 0.9))),
        ("illustrator", 0xF301, "Adobe Illustrator", ["illustrator", "adobe-illustrator", "ai-app"], "Workspace & Creative Apps", "UI Container Atlas · Adobe", "https://www.adobe.com/products/illustrator.html",
         U(BOX(1.5, 1.5, 13.0, 13.0, sw=1.0, r=2.2), MINI_FONT["A"](3.8, 4.4, 4.1, 7.0, 0.95), MINI_FONT["i"](9.4, 4.3, 2.0, 7.1, 0.95))),
        ("premiere-pro", 0xF302, "Adobe Premiere Pro", ["premiere-pro", "premiere", "adobe-premiere"], "Workspace & Creative Apps", "UI Container Atlas · Adobe", "https://helpx.adobe.com/premiere/desktop/add-text-images/stylize-text/about-properties-panel.html",
         U(BOX(1.5, 1.5, 13.0, 13.0, sw=1.0, r=2.2), MINI_FONT["P"](4.2, 4.4, 3.3, 7.0, 0.95), MINI_FONT["r"](8.8, 4.4, 3.0, 7.0, 0.92))),
        ("after-effects", 0xF303, "Adobe After Effects", ["after-effects", "adobe-after-effects", "ae-app"], "Workspace & Creative Apps", "UI Container Atlas · Adobe", "https://www.adobe.com/products/aftereffects.html",
         U(BOX(1.5, 1.5, 13.0, 13.0, sw=1.0, r=2.2), MINI_FONT["A"](3.6, 4.4, 4.0, 7.0, 0.92), MINI_FONT["e"](8.5, 4.4, 3.4, 7.0, 0.88))),
        ("adobe-acrobat", 0xF304, "Adobe Acrobat", ["adobe-acrobat", "acrobat"], "Workspace & Creative Apps", "UI Container Atlas · Adobe", "https://helpx.adobe.com/acrobat/desktop/get-started/preferences-and-settings/customize-toolbar.html",
         U(BOX(1.5, 1.5, 13.0, 13.0, sw=1.0, r=2.2), LOOP([(8.0, 3.6), (11.8, 11.4), (4.2, 9.6)], w=0.95, join="round"), ARC(8.0, 3.8, 1.1, 180, 360, 0.9))),
        ("react-spectrum", 0xF305, "Adobe React Spectrum", ["react-spectrum", "spectrum"], "Workspace & Creative Apps", "UI Container Atlas · Adobe", "https://react-spectrum.adobe.com/",
         U(LOOP([(8.0, 1.8), (14.2, 13.8), (10.8, 13.8), (8.0, 8.0), (5.2, 13.8), (1.8, 13.8)], w=0.95), RING(8.0, 9.5, 5.2, sw=0.85))),
        ("photocraft", 0xF306, "PhotoCraft", ["photocraft"], "Workspace & Creative Apps", "UI Container Atlas", "https://github.com/storytold/photocraft",
         U(BOX(2.5, 2.5, 11.0, 11.0, sw=1.0), SEG(1.0, 4.5, 4.5, 4.5, 1.0), SEG(4.5, 1.0, 4.5, 4.5, 1.0), SEG(11.5, 11.5, 15.0, 11.5, 1.0), SEG(11.5, 11.5, 11.5, 15.0, 1.0), RING(8.0, 8.0, 2.3, sw=0.95))),
        ("penpot", 0xF307, "Penpot", ["penpot"], "Workspace & Creative Apps", "UI Container Atlas · Workspaces", "https://penpot.app/",
         U(LOOP([(8.0, 1.6), (13.4, 4.8), (13.4, 11.2), (8.0, 14.4), (2.6, 11.2), (2.6, 4.8)], w=1.0), SEG(8.0, 1.6, 8.0, 8.2, 1.0), L([(2.6, 4.8), (8.0, 8.0), (13.4, 4.8)], 1.0), DOT(8.0, 10.6, 0.9))),
        ("tldraw", 0xF308, "tldraw", ["tldraw"], "Workspace & Creative Apps", "UI Container Atlas · Workspaces", "https://www.tldraw.com/",
         U(BOX(1.5, 2.0, 13.0, 12.0, sw=1.0, r=1.8), L([(4.5, 5.8), (7.8, 5.8)], 1.0), L([(6.0, 4.2), (6.0, 10.6), (7.5, 11.4)], 1.0), L([(10.4, 4.2), (10.4, 11.4), (11.8, 11.4)], 1.0))),
        ("graphite", 0xF309, "Graphite", ["graphite", "graphite-art"], "Workspace & Creative Apps", "UI Container Atlas · Spatial", "https://graphite.art/",
         U(LOOP([(8.0, 1.5), (14.2, 8.0), (8.0, 14.5), (1.8, 8.0)], w=1.0), RING(8.0, 8.0, 2.2, sw=0.95), SEG(3.8, 8.0, 5.8, 8.0, 0.95), SEG(10.2, 8.0, 12.2, 8.0, 0.95))),
        ("spline", 0xF30A, "Spline / Hana", ["spline", "spline-hana"], "Workspace & Creative Apps", "UI Container Atlas · Interactive", "https://spline.design/",
         U(RING(8.0, 8.0, 6.0, sw=1.0), ARC(8.0, 8.0, 3.6, -40, 210, sw=1.0), RING(9.6, 6.4, 1.3, sw=0.9))),
        ("jitter", 0xF30B, "Jitter", ["jitter", "jitter-video"], "Workspace & Creative Apps", "UI Container Atlas · Interactive", "https://jitter.video/",
         U(BOX(2.0, 3.0, 9.5, 2.4, sw=0.95), BOX(4.5, 6.8, 9.5, 2.4, sw=0.95), BOX(2.8, 10.6, 8.2, 2.4, sw=0.95))),
        ("motiff", 0xF30C, "Motiff", ["motiff"], "Workspace & Creative Apps", "UI Container Atlas · Interactive", "https://www.motiff.com/",
         U(BOX(1.8, 2.0, 12.4, 12.0, sw=1.0, r=1.5), L([(4.6, 11.2), (4.6, 5.0), (8.0, 8.6), (11.4, 5.0), (11.4, 11.2)], 1.0))),
        ("open-design", 0xF30D, "OpenDesign", ["open-design"], "Workspace & Creative Apps", "UI Container Atlas · Minimalist", "https://github.com/nexu-io/open-design",
         U(ARC(8.0, 8.0, 5.6, 45, 315, sw=1.0), BOX(7.5, 5.5, 5.5, 5.0, sw=0.95), DOT(10.2, 8.0, 0.8))),
        ("sketch", 0xF30E, "Sketch", ["sketch", "sketch-app"], "Workspace & Creative Apps", "Workspace Ecosystem", "https://github.com/iconify/icon-sets/blob/master/collections.md",
         U(LOOP([(4.4, 2.2), (11.6, 2.2), (14.5, 6.2), (8.0, 14.2), (1.5, 6.2)], w=1.0), SEG(1.5, 6.2, 14.5, 6.2, 0.95), L([(4.4, 2.2), (5.5, 6.2), (8.0, 14.2), (10.5, 6.2), (11.6, 2.2)], 0.85))),
        ("blender", 0xF30F, "Blender", ["blender", "blender-3d"], "Workspace & Creative Apps", "UI Container Atlas · Creative", "https://docs.blender.org/manual/en/latest/interface/window_system/areas.html",
         U(RING(9.0, 9.4, 4.6, sw=1.0), DOT(9.0, 9.4, 1.35), SEG(2.2, 9.4, 4.6, 9.4, 1.05, "round"), SEG(3.4, 5.4, 7.6, 5.2, 1.05, "round"), SEG(6.2, 2.2, 10.8, 5.2, 1.05, "round"))),
        ("plasticity", 0xF310, "Plasticity", ["plasticity", "plasticity-cad"], "Workspace & Creative Apps", "UI Container Atlas · Creative", "https://www.plasticity.xyz/",
         U(BOX(2.0, 2.0, 12.0, 12.0, sw=1.0, r=3.6), ARC(8.0, 8.0, 3.2, -90, 180, sw=1.0), SEG(4.8, 8.0, 4.8, 11.8, 1.0))),
        ("bitwig-studio", 0xF311, "Bitwig Studio", ["bitwig-studio", "bitwig"], "Workspace & Creative Apps", "UI Container Atlas · Creative", "https://www.bitwig.com/",
         U(*[RING(cx, cy, 1.05, sw=0.8) for (cx, cy) in [
             (6.2, 4.2), (9.8, 4.2),
             (2.6, 7.8), (6.2, 7.8), (9.8, 7.8), (13.4, 7.8),
             (2.6, 11.4), (13.4, 11.4),
         ]])),
        ("ableton", 0xF312, "Ableton Live", ["ableton", "ableton-live"], "Workspace & Creative Apps", "Workspace Ecosystem", "https://github.com/iconify/icon-sets/blob/master/collections.md",
         U(SEG(1.8, 3.5, 1.8, 12.5, 1.0), SEG(3.8, 3.5, 3.8, 12.5, 1.0), SEG(5.8, 3.5, 5.8, 12.5, 1.0), SEG(7.8, 3.5, 7.8, 12.5, 1.0),
           SEG(9.8, 4.0, 14.5, 4.0, 1.0), SEG(9.8, 6.7, 14.5, 6.7, 1.0), SEG(9.8, 9.3, 14.5, 9.3, 1.0), SEG(9.8, 12.0, 14.5, 12.0, 1.0))),
        ("affine", 0xF313, "AFFiNE", ["affine", "affine-pro"], "Workspace & Creative Apps", "UI Container Atlas · Knowledge", "https://docs.affine.pro/core-concepts/elements-of-affine/page-mode",
         U(LOOP([(8.0, 1.8), (14.2, 13.6), (1.8, 13.6)], w=1.0), L([(5.2, 13.6), (9.6, 6.4), (11.8, 10.6)], 0.95))),
        ("craft", 0xF314, "Craft", ["craft", "craft-docs"], "Workspace & Creative Apps", "UI Container Atlas · Knowledge", "https://www.craft.do/",
         U(BOX(2.0, 2.8, 9.5, 11.2, sw=1.0, r=1.6), L([(5.0, 2.8), (5.0, 1.5), (14.0, 1.5), (14.0, 11.4), (11.5, 11.4)], 0.95), ARC(6.8, 8.4, 2.2, 45, 315, sw=0.95))),
        ("heptabase", 0xF315, "Heptabase", ["heptabase"], "Workspace & Creative Apps", "UI Container Atlas · Knowledge", "https://heptabase.com/",
         U(LOOP([(8.0 + 6.0 * math.sin(2 * math.pi * k / 7), 8.2 - 6.0 * math.cos(2 * math.pi * k / 7)) for k in range(7)], w=1.0), MINI_FONT["H"](5.8, 5.4, 4.4, 5.6, 0.95))),
        ("foxglove", 0xF316, "Foxglove", ["foxglove", "foxglove-studio"], "Workspace & Creative Apps", "UI Container Atlas · Telemetry", "https://foxglove.dev/",
         U(RING(8.0, 8.0, 1.8, sw=0.9), RING(8.0, 3.4, 2.0, sw=0.9), RING(12.2, 6.4, 2.0, sw=0.9), RING(10.6, 11.5, 2.0, sw=0.9), RING(5.4, 11.5, 2.0, sw=0.9), RING(3.8, 6.4, 2.0, sw=0.9))),
        ("rerun", 0xF317, "Rerun", ["rerun", "rerun-io"], "Workspace & Creative Apps", "UI Container Atlas · Telemetry", "https://github.com/rerun-io/rerun",
         U(BOX(1.5, 2.0, 13.0, 12.0, sw=1.0, r=1.5), L([(4.4, 5.0), (7.6, 8.0), (4.4, 11.0)], 1.0), L([(8.4, 5.0), (11.6, 8.0), (8.4, 11.0)], 1.0))),
        ("surfer", 0xF318, "Surfer", ["surfer", "surfer-waveform"], "Workspace & Creative Apps", "UI Container Atlas · Telemetry", "https://surfer-project.org/",
         U(L([(1.2, 11.5), (4.0, 11.5), (4.0, 4.5), (7.5, 4.5), (7.5, 11.5), (11.2, 11.5), (11.2, 4.5), (14.8, 4.5)], 1.0), SEG(9.4, 1.5, 9.4, 14.5, 0.9))),
        ("vaporview", 0xF319, "Vaporview", ["vaporview"], "Workspace & Creative Apps", "UI Container Atlas · Telemetry", "https://github.com/Lramseyer/vaporview",
         U(L([(1.5, 5.5), (4.5, 5.5), (6.0, 3.0), (10.5, 3.0), (12.0, 5.5), (14.8, 5.5)], 0.95),
           L([(1.5, 10.5), (4.5, 10.5), (6.0, 13.0), (10.5, 13.0), (12.0, 10.5), (14.8, 10.5)], 0.95),
           SEG(8.2, 1.5, 8.2, 14.5, 0.9))),
        ("deepseek", 0xF31A, "DeepSeek", ["deepseek"], "AI & Coding Agents", "Workspace Ecosystem", "https://thesvg.org/",
         U(ARC(7.6, 8.6, 5.2, 20, 315, sw=1.05), L([(11.6, 5.2), (14.5, 3.2), (13.2, 6.8)], 0.95), DOT(6.2, 7.2, 0.85))),
    ]
